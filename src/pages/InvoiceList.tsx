import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Plus, Eye, Trash2, Wallet } from "lucide-react";

interface Invoice {
  id: string;
  invoice_number: string;
  client_name: string;
  date_issued: string;
  due_date: string | null;
  amount_paid: number;
  status: string;
  created_at: string;
  sheet_synced_at: string | null;
}

const InvoiceList = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchInvoices = async () => {
    const { data, error } = await supabase
      .from("invoices")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else setInvoices((data as Invoice[]) || []);
    setLoading(false);
  };

  useEffect(() => { fetchInvoices(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this invoice? Items and linked receipts will be detached.")) return;
    const { error } = await supabase.from("invoices").delete().eq("id", id);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else { setInvoices((p) => p.filter((q) => q.id !== id)); toast({ title: "Deleted" }); }
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Invoices — Capricorn Drapery Staff</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-display text-foreground">Invoices</h1>
          <Button onClick={() => navigate("/invoices/new")}>
            <Plus className="h-4 w-4 mr-2" /> New Invoice
          </Button>
        </div>

        {loading ? (
          <div className="text-center text-muted-foreground py-20">Loading…</div>
        ) : invoices.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            No invoices yet. Create one from a quote or start fresh.
          </div>
        ) : (
          <div className="space-y-3">
            {invoices.map((inv) => (
              <div key={inv.id} className="bg-card border border-border rounded-lg p-4 flex items-center justify-between hover:border-primary/30 transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-mono text-primary">{inv.invoice_number}</span>
                    <span className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full capitalize">{inv.status}</span>
                    {!inv.sheet_synced_at && (
                      <span className="text-xs text-amber-500" title="Not yet mirrored to the Google Sheet">⚠ unsynced</span>
                    )}
                  </div>
                  <p className="text-foreground font-medium mt-1 truncate">{inv.client_name}</p>
                  <p className="text-xs text-muted-foreground">
                    Issued {new Date(inv.date_issued).toLocaleDateString()}
                    {inv.due_date && ` • Due ${new Date(inv.due_date).toLocaleDateString()}`}
                  </p>
                </div>
                <div className="flex items-center gap-1 ml-4">
                  <Button variant="ghost" size="icon" aria-label="View invoice" onClick={() => navigate(`/invoices/${inv.id}`)}>
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" aria-label="Record receipt" onClick={() => navigate(`/receipts/new?fromInvoice=${inv.id}`)} title="Record receipt">
                    <Wallet className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" aria-label="Delete invoice" className="text-destructive" onClick={() => handleDelete(inv.id)}>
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

export default InvoiceList;