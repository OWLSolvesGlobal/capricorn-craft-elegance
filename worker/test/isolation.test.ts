// Proves that one organisation can never see or reach another's documents,
// and that clients cannot reach staff routes.
import { beforeAll, describe, expect, it } from "vitest";
import { call, makeDoc, makeOrg, makeUser, signIn, testEnv } from "./helpers";

let a: { org: string; cookie: string; quote: string; invoice: string };
let b: { org: string; cookie: string; quote: string; invoice: string };
let staffCookie: string;

beforeAll(async () => {
  const orgA = await makeOrg("Test Client A");
  const orgB = await makeOrg("Test Client B");
  a = {
    org: orgA,
    cookie: await signIn(await makeUser(orgA, "a@test-client-a.example")),
    quote: await makeDoc(orgA, "quote", "TEST-Q-A1", "docs/a/q1.pdf"),
    invoice: await makeDoc(orgA, "invoice", "TEST-I-A1"),
  };
  b = {
    org: orgB,
    cookie: await signIn(await makeUser(orgB, "b@test-client-b.example")),
    quote: await makeDoc(orgB, "quote", "TEST-Q-B1", "docs/b/q1.pdf"),
    invoice: await makeDoc(orgB, "invoice", "TEST-I-B1"),
  };
  await testEnv.DOCS.put("docs/a/q1.pdf", "%PDF-1.4 fake test A");
  await testEnv.DOCS.put("docs/b/q1.pdf", "%PDF-1.4 fake test B");
  const staffOrg = await makeOrg("Capricorn office", "staff");
  staffCookie = await signIn(await makeUser(staffOrg, "office@capricorndrapery.com", "staff"));
});

describe("organisation isolation", () => {
  it("lists only the signed-in organisation's quotes", async () => {
    const res = await call("/api/client/documents?kind=quote", { cookie: a.cookie });
    expect(res.status).toBe(200);
    const body = (await res.json()) as { documents: { number: string }[] };
    expect(body.documents.map((d) => d.number)).toEqual(["TEST-Q-A1"]);
  });

  it("ignores an organisation id sent by the browser", async () => {
    const res = await call(`/api/client/documents?kind=invoice&org_id=${b.org}&orgId=${b.org}`, { cookie: a.cookie });
    const body = (await res.json()) as { documents: { number: string }[] };
    expect(body.documents.map((d) => d.number)).toEqual(["TEST-I-A1"]);
  });

  it("treats another organisation's document as not found", async () => {
    for (const id of [b.quote, b.invoice]) {
      expect((await call(`/api/client/documents/${id}`, { cookie: a.cookie })).status).toBe(404);
      expect((await call(`/api/client/documents/${id}/pdf`, { cookie: a.cookie })).status).toBe(404);
    }
  });

  it("serves a client's own PDF, and only theirs", async () => {
    const own = await call(`/api/client/documents/${a.quote}/pdf`, { cookie: a.cookie });
    expect(own.status).toBe(200);
    expect(own.headers.get("Content-Type")).toBe("application/pdf");
    expect(new TextDecoder().decode(await own.arrayBuffer())).toBe("%PDF-1.4 fake test A");
  });

  it("never sends internal fields to the browser", async () => {
    const res = await call(`/api/client/documents/${a.quote}`, { cookie: a.cookie });
    const body = (await res.json()) as { document: Record<string, unknown> };
    expect(Object.keys(body.document).sort()).toEqual(
      ["currency", "hasPdf", "id", "issued_on", "kind", "number", "status", "synced_at", "total_cents", "valid_until", "version"].sort(),
    );
  });
});

describe("roles", () => {
  it("refuses staff routes to clients", async () => {
    for (const [method, path] of [
      ["GET", "/api/staff/users"],
      ["GET", "/api/staff/logs"],
      ["GET", "/api/staff/organisations"],
      ["POST", "/api/staff/users"],
      ["POST", "/api/staff/organisations"],
    ] as const) {
      const res = await call(path, { method, cookie: a.cookie, body: method === "POST" ? {} : undefined });
      expect(res.status, `${method} ${path}`).toBe(403);
    }
  });

  it("refuses client routes to staff", async () => {
    expect((await call("/api/client/documents?kind=quote", { cookie: staffCookie })).status).toBe(403);
  });

  it("refuses everything private to people who are not signed in", async () => {
    for (const path of ["/api/me", "/api/client/documents?kind=quote", `/api/client/documents/${a.quote}`, "/api/staff/users"]) {
      expect((await call(path)).status, path).toBe(401);
    }
  });

  it("refuses a made-up session cookie", async () => {
    expect((await call("/api/me", { cookie: "__Host-cd_session=not-a-real-session" })).status).toBe(401);
  });
});

describe("areas switched off", () => {
  it("blocks an area the office has switched off for that person", async () => {
    const org = await makeOrg("Test Client C");
    const cookie = await signIn(await makeUser(org, "c@test-client-c.example", "client", ["quotes"]));
    expect((await call("/api/client/documents?kind=quote", { cookie })).status).toBe(200);
    expect((await call("/api/client/documents?kind=invoice", { cookie })).status).toBe(403);
  });
});
