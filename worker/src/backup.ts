import { DAY, type Env } from "./env";

// Sign-in links, sessions and rate-limit counters are short-lived and are not backed up.
const TABLES = ["organisations", "users", "user_permissions", "action_log", "email_log", "documents", "sync_state"];

/** Daily copy of the database into the private R2 store, plus clean-up of expired rows. */
export async function dailyBackup(env: Env, now = Date.now()): Promise<string> {
  const dump: Record<string, unknown[]> = {};
  for (const table of TABLES) {
    dump[table] = (await env.DB.prepare(`SELECT * FROM ${table}`).all()).results;
  }
  const key = `backups/d1/${new Date(now).toISOString().slice(0, 10)}.json`;
  await env.DOCS.put(key, JSON.stringify({ createdAt: new Date(now).toISOString(), tables: dump }), {
    httpMetadata: { contentType: "application/json" },
  });

  await env.DB.batch([
    env.DB.prepare("DELETE FROM login_tokens WHERE expires_at < ?").bind(now - DAY),
    env.DB.prepare("DELETE FROM rate_limits WHERE window_start < ?").bind(now - DAY),
    env.DB.prepare("DELETE FROM sessions WHERE expires_at < ? OR revoked_at < ?").bind(now - DAY, now - 30 * DAY),
  ]);
  return key;
}
