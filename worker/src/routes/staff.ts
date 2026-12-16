import { AREAS, DAY, type Area, type Env, type SignedInUser } from "../env";
import { HttpError, clientIp, json, readJson } from "../http";
import { isStaffEmail, normaliseEmail } from "../auth";
import { newId } from "../crypto";
import { logAction } from "../log";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function audit(req: Request, env: Env, staff: SignedInUser, action: string, target: string, detail?: unknown) {
  await logAction(env, { userId: staff.id, orgId: staff.orgId, action, target, detail, ip: clientIp(req) });
}

/** GET /api/staff/organisations */
export async function listOrganisations(env: Env): Promise<Response> {
  const rows = await env.DB.prepare("SELECT id, name, kind, tracker_name, created_at FROM organisations ORDER BY name").all();
  return json({ organisations: rows.results });
}

/** POST /api/staff/organisations  { name, kind, trackerName } */
export async function createOrganisation(req: Request, env: Env, staff: SignedInUser): Promise<Response> {
  const body = await readJson<{ name?: string; kind?: string; trackerName?: string }>(req);
  const name = (body.name ?? "").trim();
  const kind = body.kind ?? "client";
  if (!name || name.length > 200) throw new HttpError(400, "Please give the organisation a name");
  if (kind !== "client" && kind !== "test") throw new HttpError(400, "Kind must be client or test");
  const id = newId();
  await env.DB.prepare("INSERT INTO organisations (id, name, kind, tracker_name, created_at) VALUES (?, ?, ?, ?, ?)")
    .bind(id, name, kind, body.trackerName?.trim() || null, Date.now())
    .run();
  await audit(req, env, staff, "organisation_created", id, { name, kind });
  return json({ id }, 201);
}

/** GET /api/staff/users */
export async function listUsers(env: Env): Promise<Response> {
  const users = await env.DB.prepare(
    `SELECT u.id, u.email, u.name, u.role, u.active, u.last_sign_in_at, u.org_id, o.name AS org_name
     FROM users u JOIN organisations o ON o.id = u.org_id ORDER BY o.name, u.name`,
  ).all<{ id: string }>();
  const perms = await env.DB.prepare("SELECT user_id, area, enabled FROM user_permissions").all<{ user_id: string; area: string; enabled: number }>();
  const byUser = new Map<string, Record<string, boolean>>();
  for (const p of perms.results) {
    const m = byUser.get(p.user_id) ?? {};
    m[p.area] = p.enabled === 1;
    byUser.set(p.user_id, m);
  }
  return json({
    areas: AREAS,
    users: users.results.map((u) => ({ ...u, areas: Object.fromEntries(AREAS.map((a) => [a, byUser.get(u.id)?.[a] ?? false])) })),
  });
}

/** POST /api/staff/users  { orgId, email, name, role } — every area starts switched on. */
export async function createUser(req: Request, env: Env, staff: SignedInUser): Promise<Response> {
  const body = await readJson<{ orgId?: string; email?: string; name?: string; role?: string }>(req);
  const email = normaliseEmail(body.email);
  const name = (body.name ?? "").trim();
  const role = body.role ?? "client";
  if (!EMAIL_RE.test(email) || email.length > 254) throw new HttpError(400, "Please enter a valid email address");
  if (!name || name.length > 200) throw new HttpError(400, "Please enter the person's name");
  if (role !== "client" && role !== "staff") throw new HttpError(400, "Role must be client or staff");

  const org = await env.DB.prepare("SELECT id, kind FROM organisations WHERE id = ?").bind(body.orgId ?? "").first<{ id: string; kind: string }>();
  if (!org) throw new HttpError(400, "Unknown organisation");
  if (role === "staff" && (org.kind !== "staff" || !isStaffEmail(env, email))) {
    throw new HttpError(400, `Staff accounts must use an @${env.STAFF_EMAIL_DOMAIN} address`);
  }
  if (role === "client" && org.kind === "staff") throw new HttpError(400, "Client accounts cannot belong to the staff organisation");

  const exists = await env.DB.prepare("SELECT 1 FROM users WHERE email = ?").bind(email).first();
  if (exists) throw new HttpError(409, "Someone with this email address already has an account");

  const id = newId();
  await env.DB.batch([
    env.DB.prepare("INSERT INTO users (id, org_id, email, name, role, active, created_at) VALUES (?, ?, ?, ?, ?, 1, ?)")
      .bind(id, org.id, email, name, role, Date.now()),
    ...AREAS.map((a) => env.DB.prepare("INSERT INTO user_permissions (user_id, area, enabled) VALUES (?, ?, 1)").bind(id, a)),
  ]);
  await audit(req, env, staff, "user_created", id, { email, role, orgId: org.id });
  return json({ id }, 201);
}

/** PATCH /api/staff/users/:id/areas  { quotes: true, invoices: false, ... } */
export async function setAreas(req: Request, env: Env, staff: SignedInUser, userId: string): Promise<Response> {
  const body = await readJson<Record<string, unknown>>(req);
  const user = await env.DB.prepare("SELECT id FROM users WHERE id = ?").bind(userId).first();
  if (!user) throw new HttpError(404, "Person not found");
  const changes: Partial<Record<Area, boolean>> = {};
  for (const [area, value] of Object.entries(body)) {
    if (!(AREAS as readonly string[]).includes(area) || typeof value !== "boolean") throw new HttpError(400, `Unknown area: ${area}`);
    changes[area as Area] = value;
  }
  const stmts = Object.entries(changes).map(([area, on]) =>
    env.DB.prepare(
      "INSERT INTO user_permissions (user_id, area, enabled) VALUES (?, ?, ?) ON CONFLICT (user_id, area) DO UPDATE SET enabled = excluded.enabled",
    ).bind(userId, area, on ? 1 : 0),
  );
  if (stmts.length) await env.DB.batch(stmts);
  await audit(req, env, staff, "user_areas_changed", userId, changes);
  return json({ ok: true });
}

/** POST /api/staff/users/:id/remove — switches the account off and signs the person out everywhere. */
export async function removeUser(req: Request, env: Env, staff: SignedInUser, userId: string): Promise<Response> {
  if (userId === staff.id) throw new HttpError(400, "You cannot remove your own account");
  const now = Date.now();
  const res = await env.DB.prepare("UPDATE users SET active = 0 WHERE id = ?").bind(userId).run();
  if (!res.meta.changes) throw new HttpError(404, "Person not found");
  await env.DB.prepare("UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL").bind(now, userId).run();
  await audit(req, env, staff, "user_removed", userId);
  return json({ ok: true });
}

/** POST /api/staff/users/:id/sign-out-everywhere */
export async function revokeSessions(req: Request, env: Env, staff: SignedInUser, userId: string): Promise<Response> {
  const res = await env.DB.prepare("UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL")
    .bind(Date.now(), userId)
    .run();
  await audit(req, env, staff, "user_sessions_revoked", userId, { sessions: res.meta.changes });
  return json({ ok: true, sessionsEnded: res.meta.changes });
}

/** GET /api/staff/logs?type=actions|emails */
export async function logs(req: Request, env: Env): Promise<Response> {
  const type = new URL(req.url).searchParams.get("type") ?? "actions";
  if (type === "emails") {
    const rows = await env.DB.prepare("SELECT at, to_address, kind, status, error FROM email_log ORDER BY at DESC LIMIT 500").all();
    const weekly = await env.DB.prepare(
      "SELECT COUNT(*) AS n FROM email_log WHERE kind = 'sign_in_link' AND at > ?",
    ).bind(Date.now() - 7 * DAY).first<{ n: number }>();
    return json({ emails: rows.results, signInEmailsLast7Days: weekly?.n ?? 0 });
  }
  const rows = await env.DB.prepare(
    `SELECT l.at, l.action, l.target, l.detail, u.name AS person, u.email
     FROM action_log l LEFT JOIN users u ON u.id = l.user_id ORDER BY l.at DESC LIMIT 500`,
  ).all();
  return json({ actions: rows.results });
}
