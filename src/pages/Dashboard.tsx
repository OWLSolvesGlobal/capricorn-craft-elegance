import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, FileText, Receipt, Wallet, Search, RefreshCw } from "lucide-react";
import ProjectGantt, { type ProjectsData } from "@/components/ProjectGantt";

interface SummaryResponse {
  totals: {
    Quotes: { count: number; total: number };
    Invoices: { count: number; total: number };
    Receipts: { count: number; total: number };
  };
  outstanding: { total: number; current: number; b30: number; b60: number; b60plus: number };
  recent: Array<{ type: string; ref: string; client: string; date: string; amount: number }>;
  clients: Array<{ name: string; quotes: number; quoted: number; invoiced: number; received: number; outstanding: number }>;
}

const fmt = (n: number) =>
  new Intl.NumberFormat("en-BB", { style: "currency", currency: "BBD", maximumFractionDigits: 2 }).format(n || 0);

const Dashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [summary, setSummary] = useState<SummaryResponse | null>(null);
  const [projectsData, setProjectsData] = useState<ProjectsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const headers = {
        Authorization: `Bearer ${session?.access_token ?? ""}`,
        apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
      };
      const base = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/sheets-read`;
      const [summaryRes, projectsRes] = await Promise.all([
        fetch(`${base}?action=summary`, { headers }),
        fetch(`${base}?action=projects`, { headers }),
      ]);
      if (!summaryRes.ok) {
        const msg = await summaryRes.text();
        toast({ title: "Could not load sheet", description: msg, variant: "destructive" });
        return;
      }
      setSummary(await summaryRes.json() as SummaryResponse);
      if (projectsRes.ok) {
        setProjectsData(await projectsRes.json() as ProjectsData);
      }
    } catch (e) {
      toast({ title: "Network error", description: e instanceof Error ? e.message : String(e), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filteredClients = useMemo(() => {
    if (!summary) return [];
    const q = query.trim().toLowerCase();
    if (!q) return summary.clients;
    return summary.clients.filter((c) => c.name.toLowerCase().includes(q));
  }, [summary, query]);

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Sheet Dashboard — Capricorn Drapery Staff</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" aria-label="Back" onClick={() => navigate("/quotes")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-2xl font-display text-foreground">Sheet Dashboard</h1>
          </div>
          <Button variant="outline" size="sm" onClick={load} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} /> Refresh
          </Button>
        </div>

        {loading && !summary ? (
          <div className="text-center text-muted-foreground py-20">Loading…</div>
        ) : !summary ? (
          <div className="text-center text-muted-foreground py-20">No data available.</div>
        ) : (
          <div className="space-y-8">
            {/* Totals per tab */}
            <section aria-labelledby="totals-heading">
              <h2 id="totals-heading" className="text-sm uppercase tracking-wider text-muted-foreground mb-3">Totals per tab</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card icon={<FileText className="h-5 w-5" />} label="Quotes" count={summary.totals.Quotes.count} value={fmt(summary.totals.Quotes.total)} />
                <Card icon={<Receipt className="h-5 w-5" />} label="Invoices" count={summary.totals.Invoices.count} value={fmt(summary.totals.Invoices.total)} />
                <Card icon={<Wallet className="h-5 w-5" />} label="Receipts" count={summary.totals.Receipts.count} value={fmt(summary.totals.Receipts.total)} />
              </div>
            </section>

            {/* Outstanding */}
            <section aria-labelledby="outstanding-heading">
              <h2 id="outstanding-heading" className="text-sm uppercase tracking-wider text-muted-foreground mb-3">Outstanding balances</h2>
              <div className="bg-card border border-border rounded-lg p-6">
                <div className="flex items-baseline justify-between mb-4">
                  <span className="text-muted-foreground text-sm">Total outstanding</span>
                  <span className="text-2xl font-display text-foreground">{fmt(summary.outstanding.total)}</span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  <Bucket label="Current" value={summary.outstanding.current} />
                  <Bucket label="1–30 days" value={summary.outstanding.b30} />
                  <Bucket label="31–60 days" value={summary.outstanding.b60} />
                  <Bucket label="60+ days" value={summary.outstanding.b60plus} />
                </div>
              </div>
            </section>

            {/* Project Timeline */}
            {projectsData && <ProjectGantt data={projectsData} />}

            {/* Recent */}
            <section aria-labelledby="recent-heading">
              <h2 id="recent-heading" className="text-sm uppercase tracking-wider text-muted-foreground mb-3">Recent activity</h2>
              <div className="bg-card border border-border rounded-lg divide-y divide-border">
                {summary.recent.length === 0 ? (
                  <div className="p-4 text-sm text-muted-foreground">No recent activity.</div>
                ) : summary.recent.map((a, i) => (
                  <button
                    key={i}
                    onClick={() => a.client && navigate(`/clients/${encodeURIComponent(a.client)}`)}
                    className="w-full text-left p-4 flex items-center justify-between hover:bg-muted/30 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono text-primary">{a.ref || "—"}</span>
                        <span className="px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">{a.type}</span>
                      </div>
                      <p className="text-foreground font-medium mt-1 truncate">{a.client || "Unknown client"}</p>
                      <p className="text-xs text-muted-foreground">{a.date}</p>
                    </div>
                    <span className="text-foreground font-mono ml-4">{fmt(a.amount)}</span>
                  </button>
                ))}
              </div>
            </section>

            {/* Client rollup + search */}
            <section aria-labelledby="clients-heading">
              <div className="flex items-center justify-between mb-3">
                <h2 id="clients-heading" className="text-sm uppercase tracking-wider text-muted-foreground">Clients</h2>
                <div className="relative w-full max-w-xs">
                  <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search client…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="pl-9"
                    aria-label="Search clients"
                  />
                </div>
              </div>
              <div className="bg-card border border-border rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/30 text-muted-foreground">
                      <tr>
                        <th className="text-left p-3 font-medium">Client</th>
                        <th className="text-right p-3 font-medium">Quotes</th>
                        <th className="text-right p-3 font-medium">Quoted</th>
                        <th className="text-right p-3 font-medium">Invoiced</th>
                        <th className="text-right p-3 font-medium">Received</th>
                        <th className="text-right p-3 font-medium">Outstanding</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredClients.length === 0 ? (
                        <tr><td colSpan={6} className="p-6 text-center text-muted-foreground">No clients match.</td></tr>
                      ) : filteredClients.map((c) => (
                        <tr
                          key={c.name}
                          onClick={() => navigate(`/clients/${encodeURIComponent(c.name)}`)}
                          className="border-t border-border cursor-pointer hover:bg-muted/30"
                        >
                          <td className="p-3 text-foreground font-medium">{c.name}</td>
                          <td className="p-3 text-right text-muted-foreground">{c.quotes}</td>
                          <td className="p-3 text-right font-mono">{fmt(c.quoted)}</td>
                          <td className="p-3 text-right font-mono">{fmt(c.invoiced)}</td>
                          <td className="p-3 text-right font-mono">{fmt(c.received)}</td>
                          <td className={`p-3 text-right font-mono ${c.outstanding > 0 ? "text-destructive" : ""}`}>{fmt(c.outstanding)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};

const Card = ({ icon, label, count, value }: { icon: React.ReactNode; label: string; count: number; value: string }) => (
  <div className="bg-card border border-border rounded-lg p-5">
    <div className="flex items-center justify-between text-muted-foreground">
      <span className="text-sm">{label}</span>
      <span aria-hidden>{icon}</span>
    </div>
    <div className="mt-3 flex items-baseline justify-between">
      <span className="text-2xl font-display text-foreground">{value}</span>
      <span className="text-xs text-muted-foreground">{count} rows</span>
    </div>
  </div>
);

const Bucket = ({ label, value }: { label: string; value: number }) => (
  <div className="bg-muted/30 rounded-md p-3">
    <div className="text-xs text-muted-foreground">{label}</div>
    <div className="text-foreground font-mono mt-1">{fmt(value)}</div>
  </div>
);

export default Dashboard;