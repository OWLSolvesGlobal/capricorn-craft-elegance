import type { Env } from "./env";
import { newId } from "./crypto";

export interface Email {
  to: string;
  kind: "sign_in_link" | "invoice_ready" | "internal_alert" | "invitation";
  subject: string;
  text: string;
  userId?: string;
}

/**
 * Sends an email and records it in the email log.
 *
 * Until Gmail sending is authorised (MAIL_MODE = "log"), nothing is sent: the
 * attempt is only logged, and the message body (which may hold a sign-in link)
 * is not stored anywhere.
 */
export async function sendEmail(env: Env, email: Email): Promise<void> {
  let status = "not_sent_log_mode";
  let error: string | null = null;
  if (env.MAIL_MODE !== "log") {
    status = "failed";
    error = `Mail mode "${env.MAIL_MODE}" is not available yet`;
  }
  await env.DB.prepare(
    "INSERT INTO email_log (id, at, to_address, kind, status, user_id, error) VALUES (?, ?, ?, ?, ?, ?, ?)",
  )
    .bind(newId(), Date.now(), email.to, email.kind, status, email.userId ?? null, error)
    .run();
}
