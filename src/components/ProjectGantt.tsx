import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Briefcase, Clock, TrendingDown, CheckCircle2 } from "lucide-react";

export interface GanttProject {
  id: string;
  client: string;
  description: string;
  quoteRef: string;
  quoteDate: string;
  quoteTotal: number;
  quoteStatus: string;
  invoiceRef: string;
  invoiceDate: string;
  dueDate: string;
  invoiceTotal: number;
  invoiceStatus: string;
  receiptRef: string;
  receiptDate: string;
  receiptAmount: number;
  method: string;
}

export interface GanttMetrics {
  avgQuoteToInvoice: number | null;
  avgInvoiceToReceipt: number | null;
  avgTotalCycle: number | null;
  totalProjects: number;
  inProgress: number;
  completed: number;
}

export interface ProjectsData {
  projects: GanttProject[];
  metrics: GanttMetrics;
}

const COLORS = {
  quote: "hsl(40 70% 45%)",
  invoice: "hsl(200 55% 45%)",
  receipt: "hsl(150 50% 40%)",
};

const LABEL_W = 200;
const ROW_H = 44;
const DAY_MS = 86_400_000;
const MIN_RANGE_DAYS = 60;

const MetricCard = ({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
}) => (
  <div className="bg-card border border-border rounded-lg p-4">
    <div className="flex items-center gap-2 text-muted-foreground mb-1">
      {icon}
      <span className="text-xs">{label}</span>
    </div>
    <div className="text-xl font-display text-foreground">{value}</div>
    {sub && <div className="text-[10px] text-muted-foreground mt-0.5">{sub}</div>}
  </div>
);

const ProjectGantt = ({ data }: { data: ProjectsData }) => {
  const navigate = useNavigate();
  const { projects, metrics } = data;
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const timeline = useMemo(() => {
    const now = Date.now();
    const allTs = projects.flatMap((p) =>
      [p.quoteDate, p.invoiceDate, p.dueDate, p.receiptDate]
        .filter(Boolean)
        .map((d) => new Date(d).getTime())
        .filter((t) => !isNaN(t))
    );
    if (!allTs.length) allTs.push(now);

    const rawMin = Math.min(...allTs);
    const rawMax = Math.max(...allTs, now);
    const pad = Math.max((rawMax - rawMin) * 0.08, 7 * DAY_MS);
    const start = rawMin - pad;
    const end = Math.max(rawMax + pad, rawMin + MIN_RANGE_DAYS * DAY_MS);
    const range = end - start;
    const todayPct = Math.max(0, Math.min(100, ((now - start) / range) * 100));

    const months: { label: string; pct: number }[] = [];
    const cursor = new Date(start);
    cursor.setDate(1);
    cursor.setMonth(cursor.getMonth() + 1);
    while (cursor.getTime() < end) {
      const pct = ((cursor.getTime() - start) / range) * 100;
      if (pct >= 2 && pct <= 98) {
        months.push({
          label: cursor.toLocaleDateString("en-US", { month: "short", year: "2-digit" }),
          pct,
        });
      }
      cursor.setMonth(cursor.getMonth() + 1);
    }

    const toPercent = (dateStr: string): number | null => {
      const ts = new Date(dateStr).getTime();
      if (isNaN(ts)) return null;
      return Math.max(0, Math.min(100, ((ts - start) / range) * 100));
    };

    return { todayPct, months, toPercent };
  }, [projects]);

  if (!projects.length) {
    return (
      <section aria-labelledby="gantt-heading" className="space-y-3">
        <h2 id="gantt-heading" className="text-sm uppercase tracking-wider text-muted-foreground">
          Project Timeline Tracker
        </h2>
        <div className="bg-card border border-border rounded-lg p-8 text-center text-muted-foreground text-sm">
          No projects yet. Create quotes and invoices to track project timelines here.
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="gantt-heading" className="space-y-4">
      <h2 id="gantt-heading" className="text-sm uppercase tracking-wider text-muted-foreground">
        Project Timeline Tracker
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard
          icon={<Briefcase className="h-4 w-4" />}
          label="Total Projects"
          value={String(metrics.totalProjects)}
          sub={`${metrics.inProgress} active · ${metrics.completed} done`}
        />
        <MetricCard
          icon={<Clock className="h-4 w-4" />}
          label="Quote → Invoice"
          value={metrics.avgQuoteToInvoice != null ? `${metrics.avgQuoteToInvoice}d` : "—"}
          sub="Average days"
        />
        <MetricCard
          icon={<TrendingDown className="h-4 w-4" />}
          label="Invoice → Payment"
          value={metrics.avgInvoiceToReceipt != null ? `${metrics.avgInvoiceToReceipt}d` : "—"}
          sub="Average days"
        />
        <MetricCard
          icon={<CheckCircle2 className="h-4 w-4" />}
          label="Full Cycle"
          value={metrics.avgTotalCycle != null ? `${metrics.avgTotalCycle}d` : "—"}
          sub="Quote to payment"
        />
      </div>

      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-2.5 rounded-sm" style={{ background: COLORS.quote }} />
          Quote
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-2.5 rounded-sm" style={{ background: COLORS.invoice }} />
          Invoice
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS.receipt }} />
          Paid
        </span>
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <div style={{ minWidth: 700 }}>
            <div className="flex border-b border-border bg-muted/30">
              <div
                className="shrink-0 px-3 py-2 text-xs font-medium text-muted-foreground"
                style={{ width: LABEL_W }}
              >
                Project
              </div>
              <div className="flex-1 relative h-8">
                {timeline.months.map((m, i) => (
                  <span
                    key={i}
                    className="absolute text-[10px] text-muted-foreground whitespace-nowrap"
                    style={{ left: `${m.pct}%`, top: "50%", transform: "translateY(-50%)" }}
                  >
                    {m.label}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative">
              {timeline.todayPct > 0 && timeline.todayPct < 100 && (
                <div
                  className="absolute z-10 top-0 bottom-0 pointer-events-none"
                  style={{
                    left: `calc(${LABEL_W}px + (100% - ${LABEL_W}px) * ${timeline.todayPct / 100})`,
                  }}
                >
                  <div
                    className="w-px h-full"
                    style={{ borderLeft: "1px dashed hsl(40 70% 45% / 0.35)" }}
                  />
                </div>
              )}

              {projects.map((p) => {
                const qPct = p.quoteDate ? timeline.toPercent(p.quoteDate) : null;
                const iPct = p.invoiceDate ? timeline.toPercent(p.invoiceDate) : null;
                const rPct = p.receiptDate ? timeline.toPercent(p.receiptDate) : null;

                const quoteEnd = iPct ?? timeline.todayPct;
                const quoteW = qPct != null ? Math.max(quoteEnd - qPct, 0.4) : 0;
                const invoiceEnd = rPct ?? timeline.todayPct;
                const invoiceW = iPct != null ? Math.max(invoiceEnd - iPct, 0.4) : 0;
                const quotePending = qPct != null && iPct == null;
                const invoicePending = iPct != null && rPct == null;
                const isComplete = !!p.receiptDate;
                const isHovered = hoveredId === p.id;

                const qTs = p.quoteDate ? new Date(p.quoteDate).getTime() : NaN;
                const iTs = p.invoiceDate ? new Date(p.invoiceDate).getTime() : NaN;
                const rTs = p.receiptDate ? new Date(p.receiptDate).getTime() : NaN;
                const q2i = !isNaN(qTs) && !isNaN(iTs) ? Math.floor((iTs - qTs) / DAY_MS) : null;
                const i2r = !isNaN(iTs) && !isNaN(rTs) ? Math.floor((rTs - iTs) / DAY_MS) : null;
                const total = !isNaN(qTs) && !isNaN(rTs) ? Math.floor((rTs - qTs) / DAY_MS) : null;

                const quoteTitle = p.quoteDate
                  ? `Quote: ${p.quoteDate}${q2i != null ? ` → ${q2i} days to invoice` : ""}`
                  : "";
                const invoiceTitle = p.invoiceDate
                  ? `Invoice: ${p.invoiceDate}${i2r != null ? ` → ${i2r} days to payment` : ""}`
                  : "";

                return (
                  <div
                    key={p.id}
                    className={`flex items-center border-b border-border/50 transition-colors cursor-pointer ${
                      isHovered ? "bg-muted/40" : "hover:bg-muted/20"
                    }`}
                    style={{ height: ROW_H }}
                    onClick={() => navigate(`/clients/${encodeURIComponent(p.client)}`)}
                    onMouseEnter={() => setHoveredId(p.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    title={`${p.client} — ${p.quoteRef || p.invoiceRef}${total != null ? ` — ${total} day cycle` : ""}`}
                  >
                    <div className="shrink-0 px-3 min-w-0" style={{ width: LABEL_W }}>
                      <div className="text-xs text-foreground font-medium truncate">
                        {p.client}
                        {isComplete && <span className="ml-1 text-emerald-500">✓</span>}
                      </div>
                      <div className="text-[10px] text-muted-foreground font-mono truncate">
                        {p.quoteRef || p.invoiceRef}
                        {total != null && (
                          <span className="ml-1 text-muted-foreground/60">{total}d</span>
                        )}
                      </div>
                    </div>

                    <div className="flex-1 relative h-full">
                      {qPct != null && quoteW > 0 && (
                        <div
                          className="absolute h-5 top-1/2 -translate-y-1/2"
                          style={{
                            left: `${qPct}%`,
                            width: `${quoteW}%`,
                            background: quotePending
                              ? `repeating-linear-gradient(90deg, ${COLORS.quote} 0 6px, transparent 6px 10px)`
                              : COLORS.quote,
                            opacity: isHovered ? 1 : 0.8,
                            borderRadius: iPct != null ? "3px 0 0 3px" : "3px",
                            transition: "opacity 0.15s",
                          }}
                          title={quoteTitle}
                        />
                      )}

                      {iPct != null && invoiceW > 0 && (
                        <div
                          className="absolute h-5 top-1/2 -translate-y-1/2"
                          style={{
                            left: `${iPct}%`,
                            width: `${invoiceW}%`,
                            background: invoicePending
                              ? `repeating-linear-gradient(90deg, ${COLORS.invoice} 0 6px, transparent 6px 10px)`
                              : COLORS.invoice,
                            opacity: isHovered ? 1 : 0.8,
                            borderRadius: rPct != null ? "0" : "0 3px 3px 0",
                            transition: "opacity 0.15s",
                          }}
                          title={invoiceTitle}
                        />
                      )}

                      {rPct != null && (
                        <div
                          className="absolute h-5 top-1/2 -translate-y-1/2 rounded-r-sm"
                          style={{
                            left: `${rPct}%`,
                            width: 6,
                            background: COLORS.receipt,
                            opacity: isHovered ? 1 : 0.85,
                            transition: "opacity 0.15s",
                          }}
                          title={`Paid: ${p.receiptDate}`}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProjectGantt;
