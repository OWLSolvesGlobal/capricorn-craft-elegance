import { beforeAll, describe, expect, it } from "vitest";
import { createScheduledController, createExecutionContext, waitOnExecutionContext } from "cloudflare:test";
import worker from "../src/index";
import { call, makeOrg, makeUser, signIn, testEnv } from "./helpers";
import { dailyBackup } from "../src/backup";

let staff: string;
let staffOrg: string;

beforeAll(async () => {
  staffOrg = await makeOrg("Capricorn office", "staff");
  staff = await signIn(await makeUser(staffOrg, "admin@capricorndrapery.com", "staff"));
});

describe("users screen", () => {
  it("adds a person with every area switched on, then switches one off", async () => {
    const org = (await (await call("/api/staff/organisations", { method: "POST", cookie: staff, body: { name: "Test Client", kind: "test" } })).json()) as { id: string };
    const created = await call("/api/staff/users", { method: "POST", cookie: staff, body: { orgId: org.id, email: "New@Test-Client.example", name: "New Person" } });
    expect(created.status).toBe(201);
    const { id } = (await created.json()) as { id: string };

    const off = await call(`/api/staff/users/${id}/areas`, { method: "PATCH", cookie: staff, body: { invoices: false } });
    expect(off.status).toBe(200);

    const list = (await (await call("/api/staff/users", { cookie: staff })).json()) as { users: { id: string; email: string; areas: Record<string, boolean> }[] };
    const person = list.users.find((u) => u.id === id)!;
    expect(person.email).toBe("new@test-client.example");
    expect(person.areas.quotes).toBe(true);
    expect(person.areas.invoices).toBe(false);
  });

  it("refuses duplicate addresses and staff accounts outside the company domain", async () => {
    const org = await makeOrg("Test Client");
    await call("/api/staff/users", { method: "POST", cookie: staff, body: { orgId: org, email: "dup@test-client.example", name: "One" } });
    const dup = await call("/api/staff/users", { method: "POST", cookie: staff, body: { orgId: org, email: "DUP@test-client.example", name: "Two" } });
    expect(dup.status).toBe(409);
    const badStaff = await call("/api/staff/users", { method: "POST", cookie: staff, body: { orgId: staffOrg, email: "x@gmail.example", name: "X", role: "staff" } });
    expect(badStaff.status).toBe(400);
  });

  it("logs every staff action with the person and time", async () => {
    const logs = (await (await call("/api/staff/logs", { cookie: staff })).json()) as { actions: { action: string; email: string; at: number }[] };
    const actions = logs.actions.map((a) => a.action);
    expect(actions).toContain("user_created");
    expect(actions).toContain("user_areas_changed");
    expect(logs.actions.every((a) => a.at > 0)).toBe(true);
    expect(logs.actions.find((a) => a.action === "user_created")?.email).toBe("admin@capricorndrapery.com");
  });

  it("counts sign-in emails for the last week", async () => {
    const res = (await (await call("/api/staff/logs?type=emails", { cookie: staff })).json()) as { signInEmailsLast7Days: number };
    expect(typeof res.signInEmailsLast7Days).toBe("number");
  });
});

describe("daily backup", () => {
  it("writes a copy of the database to private storage, without sessions or sign-in links", async () => {
    const key = await dailyBackup(testEnv, Date.UTC(2027, 0, 4));
    expect(key).toBe("backups/d1/2027-01-04.json");
    const obj = await testEnv.DOCS.get(key);
    const dump = JSON.parse(await obj!.text()) as { tables: Record<string, unknown[]> };
    expect(Object.keys(dump.tables)).toContain("users");
    expect(Object.keys(dump.tables)).not.toContain("sessions");
    expect(Object.keys(dump.tables)).not.toContain("login_tokens");
  });

  it("runs from the daily schedule", async () => {
    const ctx = createExecutionContext();
    await worker.scheduled(createScheduledController({ cron: "17 6 * * *", scheduledTime: Date.now() }), testEnv, ctx);
    await waitOnExecutionContext(ctx);
    const today = new Date().toISOString().slice(0, 10);
    expect(await testEnv.DOCS.head(`backups/d1/${today}.json`)).not.toBeNull();
  });
});
