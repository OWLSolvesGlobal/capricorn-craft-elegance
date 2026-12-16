import type { Env } from "./env";
import { HttpError, checkOrigin, errorResponse, json } from "./http";
import { currentUser, requestLink, requireRole, requireUser, signOut, verifyLink } from "./auth";
import * as client from "./routes/client";
import * as staff from "./routes/staff";
import { dailyBackup } from "./backup";

const ID = "([A-Za-z0-9-]{1,64})";

async function route(req: Request, env: Env): Promise<Response> {
  const url = new URL(req.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const method = req.method;
  let m: RegExpMatchArray | null;

  checkOrigin(req, env);

  // --- Open to everyone ---
  if (method === "GET" && path === "/api/health") return json({ ok: true, env: env.APP_ENV });
  if (method === "POST" && path === "/api/auth/request-link") return requestLink(req, env);
  if (method === "POST" && path === "/api/auth/verify") return verifyLink(req, env);

  const user = await currentUser(req, env);
  if (method === "POST" && path === "/api/auth/sign-out") return signOut(req, env, user);
  if (method === "GET" && path === "/api/me") return client.me(requireUser(user));

  // --- Clients only: everything is limited to their own organisation ---
  if (path.startsWith("/api/client/")) {
    const c = requireRole(user, "client");
    if (method === "GET" && path === "/api/client/documents") return client.listDocuments(req, env, c);
    if (method === "GET" && (m = path.match(new RegExp(`^/api/client/documents/${ID}$`)))) return client.getDocument(env, c, m[1]);
    if (method === "GET" && (m = path.match(new RegExp(`^/api/client/documents/${ID}/pdf$`)))) return client.getDocumentPdf(req, env, c, m[1]);
  }

  // --- Office staff only ---
  if (path.startsWith("/api/staff/")) {
    const s = requireRole(user, "staff");
    if (method === "GET" && path === "/api/staff/organisations") return staff.listOrganisations(env);
    if (method === "POST" && path === "/api/staff/organisations") return staff.createOrganisation(req, env, s);
    if (method === "GET" && path === "/api/staff/users") return staff.listUsers(env);
    if (method === "POST" && path === "/api/staff/users") return staff.createUser(req, env, s);
    if (method === "PATCH" && (m = path.match(new RegExp(`^/api/staff/users/${ID}/areas$`)))) return staff.setAreas(req, env, s, m[1]);
    if (method === "POST" && (m = path.match(new RegExp(`^/api/staff/users/${ID}/remove$`)))) return staff.removeUser(req, env, s, m[1]);
    if (method === "POST" && (m = path.match(new RegExp(`^/api/staff/users/${ID}/sign-out-everywhere$`)))) return staff.revokeSessions(req, env, s, m[1]);
    if (method === "GET" && path === "/api/staff/logs") return staff.logs(req, env);
  }

  throw new HttpError(404, "Not found");
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    try {
      return await route(req, env);
    } catch (err) {
      return errorResponse(err);
    }
  },
  async scheduled(_controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    ctx.waitUntil(dailyBackup(env));
  },
} satisfies ExportedHandler<Env>;
