import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { generateReceiptExcel } from "@/lib/docExport";
import { Download, Trash2 } from "lucide-react";

const ReceiptList = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const { data, error } = await supabase
      .from("receipts")
      .select("*, invoices(invoice_number)")
      .order("created_at", { ascending: false });
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else setRows(data || []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this receipt?")) return;
    const { error } = await supabase.from("receipts").delete().eq("id", id);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else { setRows((p) => p.filter((r) => r.id !== id)); toast({ title: "Deleted" }); }
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet><title>Receipts — Capricorn Drapery Staff</title><meta name="robots" content="noindex, nofollow" /></Helmet>
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <h1 className="text-2xl font-display text-foreground mb-8">Receipts</h1>
        {loading ? <div className="text-center text-muted-foreground py-20">Loading…</div>
          : rows.length === 0 ? <div className="text-center py-20 text-muted-foreground">No receipts yet. Record one from an invoice.</div>
          : (
            <div className="space-y-3">
              {rows.map((r) => (
                <div key={r.id} className="bg-card border border-border rounded-lg p-4 flex items-center justify-between hover:border-primary/30 transition-colors">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-mono text-primary">{r.receipt_number}</span>
                      <span className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full capitalize">{r.method}</span>
                      {!r.sheet_synced_at && <span className="text-xs text-amber-500">⚠ unsynced</span>}
                    </div>
                    <p className="text-foreground font-medium mt-1 truncate">{r.client_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(r.date).toLocaleDateString()} • ${Number(r.amount_received).toFixed(2)}
                      {r.invoices?.invoice_number && ` • for ${r.invoices.invoice_number}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 ml-4">
                    <Button variant="ghost" size="icon" aria-label="Download" onClick={() => generateReceiptExcel({
                      receipt_number: r.receipt_number, client_name: r.client_name,
                      invoice_number: r.invoices?.invoice_number, date: r.date,
                      amount_received: Number(r.amount_received), method: r.method, notes: r.notes,
                    })}>
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" aria-label="Delete" className="text-destructive" onClick={() => handleDelete(r.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
      </div>
    </div>
  );
};

export default ReceiptList;