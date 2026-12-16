// Test data is fake and belongs to "Test Client" organisations only.
import { env, exports } from "cloudflare:workers";
import type { Env } from "../src/env";
import { AREAS } from "../src/env";
import { issueLoginToken } from "../src/auth";

export const testEnv = env as unknown as Env;
export const ORIGIN = "https://portal.test";

export async function call(
  path: string,
  init: { method?: string; body?: unknown; cookie?: string; origin?: string | null; ip?: string } = {},
): Promise<Response> {
  const headers = new Headers();
  if (init.body !== undefined) headers.set("Content-Type", "application/json");
  if (init.cookie) headers.set("Cookie", init.cookie);
  if (init.origin !== null) headers.set("Origin", init.origin ?? ORIGIN);
  headers.set("CF-Connecting-IP", init.ip ?? "203.0.113.1");
  return (exports as unknown as { default: Fetcher }).default.fetch(`https://api.test${path}`, {
    method: init.method ?? "GET",
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
}

let n = 0;
export async function makeOrg(name: string, kind: "client" | "staff" | "test" = "test"): Promise<string> {
  const id = `org-${++n}-${crypto.randomUUID().slice(0, 8)}`;
  await testEnv.DB.prepare("INSERT INTO organisations (id, name, kind, created_at) VALUES (?, ?, ?, ?)")
    .bind(id, name, kind, Date.now())
    .run();
  return id;
}

export async function makeUser(orgId: string, email: string, role: "client" | "staff" = "client", areas: readonly string[] = AREAS): Promise<string> {
  const id = `user-${++n}-${crypto.randomUUID().slice(0, 8)}`;
  await testEnv.DB.prepare("INSERT INTO users (id, org_id, email, name, role, active, created_at) VALUES (?, ?, ?, ?, ?, 1, ?)")
    .bind(id, orgId, email.toLowerCase(), `Test person ${n}`, role, Date.now())
    .run();
  for (const a of areas) {
    await testEnv.DB.prepare("INSERT INTO user_permissions (user_id, area, enabled) VALUES (?, ?, 1)").bind(id, a).run();
  }
  return id;
}

export async function makeDoc(orgId: string, kind: "quote" | "invoice" | "statement", number: string, pdfKey?: string): Promise<string> {
  const id = `doc-${++n}-${crypto.randomUUID().slice(0, 8)}`;
  await testEnv.DB.prepare(
    "INSERT INTO documents (id, org_id, kind, number, status, issued_on, total_cents, pdf_key, synced_at) VALUES (?, ?, ?, ?, 'sent', '2027-01-05', 12345, ?, ?)",
  )
    .bind(id, orgId, kind, number, pdfKey ?? null, Date.now())
    .run();
  return id;
}

/** Signs a user in through the real verify route and returns their cookie. */
export async function signIn(userId: string): Promise<string> {
  const token = await issueLoginToken(testEnv, userId);
  const res = await call("/api/auth/verify", { method: "POST", body: { token }, ip: `10.0.${n % 250}.${++n % 250}` });
  if (res.status !== 200) throw new Error(`sign-in failed: ${res.status}`);
  const setCookie = res.headers.get("Set-Cookie") ?? "";
  return setCookie.split(";")[0];
}
