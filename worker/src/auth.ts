import {
  AREAS,
  LOGIN_LINK_LIFETIME,
  MINUTE,
  SESSION_LIFETIME,
  type Area,
  type Env,
  type SignedInUser,
} from "./env";
import { HttpError, clientIp, getCookie, json, readJson } from "./http";
import { newId, randomToken, sha256 } from "./crypto";
import { allow } from "./ratelimit";
import { sendEmail } from "./mailer";
import { logAction } from "./log";

export const SESSION_COOKIE = "__Host-cd_session";

/** The same answer for every request, known address or not. */
const CHECK_EMAIL = {
  ok: true,
  message: "If this email address has a portal account, a sign-in link is on its way. It works once and expires in 15 minutes.",
};

export function normaliseEmail(raw: unknown): string {
  return typeof raw === "string" ? raw.trim().toLowerCase() : "";
}

export function isStaffEmail(env: Env, email: string): boolean {
  return email.endsWith("@" + env.STAFF_EMAIL_DOMAIN.toLowerCase());
}

/** Creates a single-use sign-in token for a user. Returns the raw token. */
export async function issueLoginToken(env: Env, userId: string): Promise<string> {
  const token = randomToken();
  const now = Date.now();
  await env.DB.prepare(
    "INSERT INTO login_tokens (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)",
  )
    .bind(await sha256(token), userId, now, now + LOGIN_LINK_LIFETIME)
    .run();
  return token;
}

/** POST /api/auth/request-link  { email } */
export async function requestLink(req: Request, env: Env): Promise<Response> {
  const body = await readJson<{ email?: unknown }>(req);
  const email = normaliseEmail(body.email);
  const ip = clientIp(req);

  // Both limits count every request, so guessing addresses is slow too.
  const ipOk = await allow(env, "signin-ip:" + ip, 10, 15 * MINUTE);
  const emailOk = email ? await allow(env, "signin-email:" + (await sha256(email)), 3, 15 * MINUTE) : false;
  if (!ipOk || !emailOk || email.length > 254) return json(CHECK_EMAIL);

  const user = await env.DB.prepare(
    "SELECT id, org_id, name, role FROM users WHERE email = ? AND active = 1",
  )
    .bind(email)
    .first<{ id: string; org_id: string; name: string; role: string }>();
  if (!user) return json(CHECK_EMAIL);
  if (user.role === "staff" && !isStaffEmail(env, email)) return json(CHECK_EMAIL);

  const token = await issueLoginToken(env, user.id);
  const link = `${env.PORTAL_URL}/portal/sign-in#token=${token}`;
  await sendEmail(env, {
    to: email,
    kind: "sign_in_link",
    userId: user.id,
    subject: "Your Capricorn Drapery sign-in link",
    text: `Hello ${user.name},\n\nUse this link to sign in to the Capricorn Drapery portal:\n${link}\n\nIt works once and expires in 15 minutes. If you did not ask for it, you can ignore this email.`,
  });
  await logAction(env, { userId: user.id, orgId: user.org_id, action: "sign_in_link_requested", ip });
  return json(CHECK_EMAIL);
}

/** POST /api/auth/verify  { token }  -> sets the session cookie */
export async function verifyLink(req: Request, env: Env): Promise<Response> {
  const body = await readJson<{ token?: unknown }>(req);
  const token = typeof body.token === "string" ? body.token : "";
  const ip = clientIp(req);
  if (!(await allow(env, "verify-ip:" + ip, 20, 15 * MINUTE))) {
    throw new HttpError(429, "Too many attempts. Please wait a few minutes.");
  }
  const invalid = new HttpError(400, "This sign-in link has expired or has already been used. Please ask for a new one.");
  if (!token || token.length > 200) throw invalid;

  const now = Date.now();
  const hash = await sha256(token);
  // Mark the link used in the same statement that checks it, so it can only work once.
  const used = await env.DB.prepare(
    `UPDATE login_tokens SET used_at = ?
     WHERE token_hash = ? AND used_at IS NULL AND expires_at > ?
     RETURNING user_id`,
  )
    .bind(now, hash, now)
    .first<{ user_id: string }>();
  if (!used) throw invalid;

  const user = await env.DB.prepare("SELECT id, org_id FROM users WHERE id = ? AND active = 1")
    .bind(used.user_id)
    .first<{ id: string; org_id: string }>();
  if (!user) throw invalid;

  const sessionId = randomToken();
  await env.DB.batch([
    env.DB.prepare(
      "INSERT INTO sessions (id_hash, user_id, created_at, expires_at, last_seen_at) VALUES (?, ?, ?, ?, ?)",
    ).bind(await sha256(sessionId), user.id, now, now + SESSION_LIFETIME, now),
    env.DB.prepare("UPDATE users SET last_sign_in_at = ? WHERE id = ?").bind(now, user.id),
  ]);
  await logAction(env, { userId: user.id, orgId: user.org_id, action: "signed_in", ip });

  return json({ ok: true }, 200, {
    "Set-Cookie": `${SESSION_COOKIE}=${sessionId}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_LIFETIME / 1000}`,
  });
}

/** Finds the signed-in person from the session cookie, or null. */
export async function currentUser(req: Request, env: Env): Promise<SignedInUser | null> {
  const sessionId = getCookie(req, SESSION_COOKIE);
  if (!sessionId || sessionId.length > 200) return null;
  const hash = await sha256(sessionId);
  const now = Date.now();
  const row = await env.DB.prepare(
    `SELECT u.id, u.org_id, u.email, u.name, u.role, s.last_seen_at
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.id_hash = ? AND s.revoked_at IS NULL AND s.expires_at > ? AND u.active = 1`,
  )
    .bind(hash, now)
    .first<{ id: string; org_id: string; email: string; name: string; role: "client" | "staff"; last_seen_at: number }>();
  if (!row) return null;

  const perms = await env.DB.prepare("SELECT area FROM user_permissions WHERE user_id = ? AND enabled = 1")
    .bind(row.id)
    .all<{ area: string }>();
  if (now - (row.last_seen_at ?? 0) > 10 * MINUTE) {
    await env.DB.prepare("UPDATE sessions SET last_seen_at = ? WHERE id_hash = ?").bind(now, hash).run();
  }
  return {
    id: row.id,
    orgId: row.org_id,
    email: row.email,
    name: row.name,
    role: row.role,
    permissions: new Set(perms.results.map((p) => p.area).filter((a): a is Area => (AREAS as readonly string[]).includes(a))),
    sessionHash: hash,
  };
}

/** POST /api/auth/sign-out */
export async function signOut(req: Request, env: Env, user: SignedInUser | null): Promise<Response> {
  if (user) {
    await env.DB.prepare("UPDATE sessions SET revoked_at = ? WHERE id_hash = ?").bind(Date.now(), user.sessionHash).run();
    await logAction(env, { userId: user.id, orgId: user.orgId, action: "signed_out", ip: clientIp(req) });
  }
  return json({ ok: true }, 200, {
    "Set-Cookie": `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`,
  });
}

export function requireUser(user: SignedInUser | null): SignedInUser {
  if (!user) throw new HttpError(401, "Please sign in.");
  return user;
}

export function requireRole(user: SignedInUser | null, role: "client" | "staff"): SignedInUser {
  const u = requireUser(user);
  if (u.role !== role) throw new HttpError(403, "You do not have access to this.");
  return u;
}

export function requireArea(user: SignedInUser, area: Area): void {
  if (!user.permissions.has(area)) throw new HttpError(403, "This part of the portal is switched off for your account.");
}
