import { describe, expect, it } from "vitest";
import { call, makeOrg, makeUser, signIn, testEnv } from "./helpers";
import { issueLoginToken } from "../src/auth";
import { sha256 } from "../src/crypto";

async function emailCount(to?: string): Promise<number> {
  const row = to
    ? await testEnv.DB.prepare("SELECT COUNT(*) AS n FROM email_log WHERE to_address = ?").bind(to).first<{ n: number }>()
    : await testEnv.DB.prepare("SELECT COUNT(*) AS n FROM email_log").first<{ n: number }>();
  return row?.n ?? 0;
}

describe("asking for a sign-in link", () => {
  it("gives the same answer for known and unknown addresses, and emails only the known one", async () => {
    const org = await makeOrg("Test Client");
    await makeUser(org, "known@test-client.example");
    const known = await call("/api/auth/request-link", { method: "POST", body: { email: " Known@Test-Client.example " }, ip: "203.0.113.10" });
    const unknown = await call("/api/auth/request-link", { method: "POST", body: { email: "nobody@test-client.example" }, ip: "203.0.113.11" });
    expect(known.status).toBe(200);
    expect(unknown.status).toBe(200);
    expect(await known.text()).toBe(await unknown.text());
    expect(await emailCount("known@test-client.example")).toBe(1);
    expect(await emailCount("nobody@test-client.example")).toBe(0);
  });

  it("only logs emails while sending is not authorised, and never stores the link", async () => {
    const row = await testEnv.DB.prepare("SELECT * FROM email_log WHERE to_address = 'known@test-client.example'").first<Record<string, unknown>>();
    expect(row?.status).toBe("not_sent_log_mode");
    expect(JSON.stringify(row)).not.toContain("token");
  });

  it("stores only a hash of the link", async () => {
    const org = await makeOrg("Test Client");
    const user = await makeUser(org, "hash@test-client.example");
    const token = await issueLoginToken(testEnv, user);
    const rows = await testEnv.DB.prepare("SELECT token_hash FROM login_tokens WHERE user_id = ?").bind(user).all<{ token_hash: string }>();
    expect(rows.results.map((r) => r.token_hash)).toEqual([await sha256(token)]);
  });

  it("limits requests per address", async () => {
    const org = await makeOrg("Test Client");
    await makeUser(org, "limit@test-client.example");
    for (let i = 0; i < 5; i++) {
      await call("/api/auth/request-link", { method: "POST", body: { email: "limit@test-client.example" }, ip: `198.51.100.${i}` });
    }
    expect(await emailCount("limit@test-client.example")).toBe(3);
  });

  it("limits requests per network address", async () => {
    const org = await makeOrg("Test Client");
    for (let i = 0; i < 12; i++) await makeUser(org, `ip${i}@test-client.example`);
    for (let i = 0; i < 12; i++) {
      await call("/api/auth/request-link", { method: "POST", body: { email: `ip${i}@test-client.example` }, ip: "192.0.2.50" });
    }
    let sent = 0;
    for (let i = 0; i < 12; i++) sent += await emailCount(`ip${i}@test-client.example`);
    expect(sent).toBe(10);
  });

  it("does not send links to staff accounts outside the company domain", async () => {
    const org = await makeOrg("Office", "staff");
    await makeUser(org, "staff@elsewhere.example", "staff");
    await call("/api/auth/request-link", { method: "POST", body: { email: "staff@elsewhere.example" }, ip: "203.0.113.30" });
    expect(await emailCount("staff@elsewhere.example")).toBe(0);
  });
});

describe("using a sign-in link", () => {
  it("works once only", async () => {
    const org = await makeOrg("Test Client");
    const user = await makeUser(org, "once@test-client.example");
    const token = await issueLoginToken(testEnv, user);
    expect((await call("/api/auth/verify", { method: "POST", body: { token } })).status).toBe(200);
    expect((await call("/api/auth/verify", { method: "POST", body: { token } })).status).toBe(400);
  });

  it("expires after 15 minutes", async () => {
    const org = await makeOrg("Test Client");
    const user = await makeUser(org, "expired@test-client.example");
    const token = await issueLoginToken(testEnv, user);
    await testEnv.DB.prepare("UPDATE login_tokens SET expires_at = ? WHERE token_hash = ?").bind(Date.now() - 1, await sha256(token)).run();
    expect((await call("/api/auth/verify", { method: "POST", body: { token } })).status).toBe(400);
  });

  it("sets a secure, http-only, 30-day cookie", async () => {
    const org = await makeOrg("Test Client");
    const user = await makeUser(org, "cookie@test-client.example");
    const token = await issueLoginToken(testEnv, user);
    const res = await call("/api/auth/verify", { method: "POST", body: { token } });
    const cookie = res.headers.get("Set-Cookie") ?? "";
    expect(cookie).toMatch(/^__Host-cd_session=/);
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("Secure");
    expect(cookie).toContain("SameSite=Lax");
    expect(cookie).toContain(`Max-Age=${30 * 24 * 60 * 60}`);
  });

  it("refuses links for removed people", async () => {
    const org = await makeOrg("Test Client");
    const user = await makeUser(org, "removed@test-client.example");
    const token = await issueLoginToken(testEnv, user);
    await testEnv.DB.prepare("UPDATE users SET active = 0 WHERE id = ?").bind(user).run();
    expect((await call("/api/auth/verify", { method: "POST", body: { token } })).status).toBe(400);
  });
});

describe("sessions", () => {
  it("signing out ends the session", async () => {
    const org = await makeOrg("Test Client");
    const cookie = await signIn(await makeUser(org, "signout@test-client.example"));
    expect((await call("/api/me", { cookie })).status).toBe(200);
    await call("/api/auth/sign-out", { method: "POST", cookie });
    expect((await call("/api/me", { cookie })).status).toBe(401);
  });

  it("the office can sign a person out everywhere, and removing a person ends their sessions", async () => {
    const staffOrg = await makeOrg("Office", "staff");
    const staff = await signIn(await makeUser(staffOrg, "manager@capricorndrapery.com", "staff"));
    const org = await makeOrg("Test Client");
    const user = await makeUser(org, "revoke@test-client.example");
    const c1 = await signIn(user);
    const c2 = await signIn(user);
    const r = await call(`/api/staff/users/${user}/sign-out-everywhere`, { method: "POST", cookie: staff, body: {} });
    expect(r.status).toBe(200);
    expect((await call("/api/me", { cookie: c1 })).status).toBe(401);
    expect((await call("/api/me", { cookie: c2 })).status).toBe(401);

    const c3 = await signIn(user);
    await call(`/api/staff/users/${user}/remove`, { method: "POST", cookie: staff, body: {} });
    expect((await call("/api/me", { cookie: c3 })).status).toBe(401);
  });
});

describe("requests from other websites", () => {
  it("refuses changes that do not come from our own pages", async () => {
    const staffOrg = await makeOrg("Office", "staff");
    const staff = await signIn(await makeUser(staffOrg, "origin@capricorndrapery.com", "staff"));
    const evil = await call("/api/staff/organisations", { method: "POST", cookie: staff, body: { name: "x" }, origin: "https://evil.example" });
    const none = await call("/api/staff/organisations", { method: "POST", cookie: staff, body: { name: "x" }, origin: null });
    expect(evil.status).toBe(403);
    expect(none.status).toBe(403);
  });
});
