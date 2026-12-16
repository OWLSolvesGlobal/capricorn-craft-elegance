import type { Area, Env, SignedInUser } from "../env";
import { HttpError, clientIp, json } from "../http";
import { requireArea } from "../auth";
import { logAction } from "../log";

// The only document fields a client's browser ever receives.
const CLIENT_FIELDS = "id, kind, number, version, status, issued_on, valid_until, total_cents, currency, synced_at";

const KIND_AREA: Record<string, Area> = { quote: "quotes", invoice: "invoices", statement: "statement" };

function areaFor(kind: string): Area {
  const area = KIND_AREA[kind];
  if (!area) throw new HttpError(400, "Unknown document type");
  return area;
}

async function lastSync(env: Env) {
  const row = await env.DB.prepare("SELECT last_ok_at, last_error_at FROM sync_state WHERE name = 'tracker'")
    .first<{ last_ok_at: number | null; last_error_at: number | null }>();
  return {
    updatedAt: row?.last_ok_at ?? null,
    // True when the most recent sync failed: the page must say the data may be out of date.
    stale: !row?.last_ok_at || (row.last_error_at ?? 0) > row.last_ok_at,
  };
}

/** GET /api/me */
export function me(user: SignedInUser): Response {
  return json({
    name: user.name,
    email: user.email,
    role: user.role,
    areas: [...user.permissions].sort(),
  });
}

/** GET /api/client/documents?kind=quote|invoice|statement */
export async function listDocuments(req: Request, env: Env, user: SignedInUser): Promise<Response> {
  const kind = new URL(req.url).searchParams.get("kind") ?? "";
  requireArea(user, areaFor(kind));
  // The organisation always comes from the session, never from the request.
  const rows = await env.DB.prepare(
    `SELECT ${CLIENT_FIELDS} FROM documents WHERE org_id = ? AND kind = ? ORDER BY issued_on DESC, number DESC`,
  )
    .bind(user.orgId, kind)
    .all();
  return json({ documents: rows.results, sync: await lastSync(env) });
}

async function findOwnDocument(env: Env, user: SignedInUser, id: string) {
  const doc = await env.DB.prepare(`SELECT ${CLIENT_FIELDS}, pdf_key FROM documents WHERE id = ? AND org_id = ?`)
    .bind(id, user.orgId)
    .first<Record<string, unknown> & { kind: string; pdf_key: string | null }>();
  // Someone else's document looks exactly like one that does not exist.
  if (!doc) throw new HttpError(404, "Document not found");
  requireArea(user, areaFor(doc.kind));
  return doc;
}

/** GET /api/client/documents/:id */
export async function getDocument(env: Env, user: SignedInUser, id: string): Promise<Response> {
  const { pdf_key, ...doc } = await findOwnDocument(env, user, id);
  return json({ document: { ...doc, hasPdf: !!pdf_key }, sync: await lastSync(env) });
}

/** GET /api/client/documents/:id/pdf */
export async function getDocumentPdf(req: Request, env: Env, user: SignedInUser, id: string): Promise<Response> {
  const doc = await findOwnDocument(env, user, id);
  if (!doc.pdf_key) throw new HttpError(404, "No PDF for this document yet");
  const obj = await env.DOCS.get(doc.pdf_key);
  if (!obj) throw new HttpError(404, "No PDF for this document yet");
  await logAction(env, { userId: user.id, orgId: user.orgId, action: "pdf_downloaded", target: String(doc.number), ip: clientIp(req) });
  const safeName = String(doc.number).replace(/[^A-Za-z0-9._-]/g, "_");
  return new Response(obj.body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${safeName}.pdf"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
