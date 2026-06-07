import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Mail, Phone } from "lucide-react";

type Row = Record<string, string>;
interface ClientDetailResponse {
  name: string;
  email: string;
  phone: string;
  quotes: Row[];
  invoices: Row[];
  receipts: Row[];
  totals: { invoiced: number; received: number; outstanding: number };
}

const fmt = (n: number) =>
  new Intl.NumberFormat("en-BB", { style: "currency", currency: "BBD", maximumFractionDigits: 2 }).format(n || 0);

const RowTable = ({ title, rows, columns }: { title: string; rows: Row[]; columns: string[] }) => (
  <section className="bg-card border border-border rounded-lg overflow-hidden">
    <h2 className="px-4 py-3 border-b border-border font-display text-foreground">{title} <span className="text-muted-foreground text-sm">({rows.length})</span></h2>
    {rows.length === 0 ? (
      <p className="p-4 text-sm text-muted-foreground">None.</p>
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/30 text-muted-foreground">
            <tr>{columns.map((c) => <th key={c} className="text-left p-3 font-medium whitespace-nowrap">{c}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-border">
                {columns.map((c) => <td key={c} className="p-3 text-foreground whitespace-nowrap">{r[c] ?? ""}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </section>
);

const pickColumns = (rows: Row[]): string[] => {
  if (rows.length === 0) return [];
  return Object.keys(rows[0]);
};

const ClientDetail = () => {
  const { name } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [data, setData] = useState<ClientDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!name) return;
      setLoading(true);
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/sheets-read?action=client&name=${encodeURIComponent(name)}`;
        const res = await fetch(url, {
          headers: {
            Authorization: `Bearer ${session?.access_token ?? ""}`,
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          },
        });
        if (!res.ok) {
          toast({ title: "Could not load client", description: await res.text(), variant: "destructive" });
          return;
        }
        setData((await res.json()) as ClientDetailResponse);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [name, toast]);

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{name ? `${name} — Client` : "Client"} — Capricorn Drapery Staff</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" aria-label="Back" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-display text-foreground">{decodeURIComponent(name ?? "")}</h1>
        </div>

        {loading ? (
          <div className="text-center text-muted-foreground py-20">Loading…</div>
        ) : !data ? (
          <div className="text-center text-muted-foreground py-20">No data.</div>
        ) : (
          <div className="space-y-6">
            <div className="bg-card border border-border rounded-lg p-5 flex flex-wrap items-center gap-x-6 gap-y-3">
              {data.email && (
                <a href={`mailto:${data.email}`} className="flex items-center gap-2 text-sm text-foreground hover:text-primary">
                  <Mail className="h-4 w-4" /> {data.email}
                </a>
              )}
              {data.phone && (
                <a href={`tel:${data.phone}`} className="flex items-center gap-2 text-sm text-foreground hover:text-primary">
                  <Phone className="h-4 w-4" /> {data.phone}
                </a>
              )}
              <div className="ml-auto flex gap-4 text-sm">
                <div><span className="text-muted-foreground">Invoiced</span> <span className="font-mono ml-1">{fmt(data.totals.invoiced)}</span></div>
                <div><span className="text-muted-foreground">Received</span> <span className="font-mono ml-1">{fmt(data.totals.received)}</span></div>
                <div className={data.totals.outstanding > 0 ? "text-destructive" : ""}>
                  <span className="text-muted-foreground">Outstanding</span> <span className="font-mono ml-1">{fmt(data.totals.outstanding)}</span>
                </div>
              </div>
            </div>

            <RowTable title="Quotes" rows={data.quotes} columns={pickColumns(data.quotes)} />
            <RowTable title="Invoices" rows={data.invoices} columns={pickColumns(data.invoices)} />
            <RowTable title="Receipts" rows={data.receipts} columns={pickColumns(data.receipts)} />
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientDetail;