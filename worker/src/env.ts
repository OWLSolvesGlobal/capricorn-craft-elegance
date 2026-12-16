export interface Env {
  DB: D1Database;
  DOCS: R2Bucket;
  APP_ENV: string;
  MAIL_MODE: string;
  ALLOWED_ORIGINS: string;
  PORTAL_URL: string;
  STAFF_EMAIL_DOMAIN: string;
}

/** The parts of the portal that can be switched on or off per person. */
export const AREAS = [
  "quotes",
  "invoices",
  "statement",
  "approve_quote",
  "request_invoice",
  "report_payment",
  "jobs",
] as const;
export type Area = (typeof AREAS)[number];

export interface SignedInUser {
  id: string;
  orgId: string;
  email: string;
  name: string;
  role: "client" | "staff";
  permissions: Set<Area>;
  sessionHash: string;
}

export const MINUTE = 60_000;
export const DAY = 24 * 60 * MINUTE;
export const LOGIN_LINK_LIFETIME = 15 * MINUTE;
export const SESSION_LIFETIME = 30 * DAY;
