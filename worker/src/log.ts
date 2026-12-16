import type { Env } from "./env";
import { newId } from "./crypto";

export async function logAction(
  env: Env,
  entry: { userId?: string | null; orgId?: string | null; action: string; target?: string | null; detail?: unknown; ip?: string | null },
): Promise<void> {
  await env.DB.prepare(
    "INSERT INTO action_log (id, at, user_id, org_id, action, target, detail, ip) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
  )
    .bind(
      newId(),
      Date.now(),
      entry.userId ?? null,
      entry.orgId ?? null,
      entry.action,
      entry.target ?? null,
      entry.detail === undefined ? null : JSON.stringify(entry.detail),
      entry.ip ?? null,
    )
    .run();
}
