import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { generateInvoiceExcel } from "@/lib/docExport";
import { VAT_RATE, COMPANY_INFO } from "@/lib/constants";
import { Download, Wallet, Printer } from "lucide-react";

const InvoiceView = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [inv, setInv] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: i, error: iErr } = await supabase.from("invoices").select("*").eq("id", id!).single();
      const { data: items, error: itErr } = await supabase.from("invoice_items").select("*").eq("invoice_id", id!).order("sort_order");
      if (iErr || itErr) { toast({ title: "Error", description: (iErr || itErr)?.message, variant: "destructive" }); navigate("/invoices"); return; }
      setInv(i); setItems(items || []); setLoading(false);
    })();
  }, [id]);

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-background text-muted-foreground">Loading…</div>;

  const subtotal = items.reduce((s, x) => s + x.quantity * x.unit_price + x.labour_cost, 0);
  const vat = subtotal * VAT_RATE;
  const total = subtotal + vat;
  const balance = Math.max(0, total - (inv.amount_paid || 0));

  const handleDownload = () => generateInvoiceExcel({ ...inv, items });

  return (
    <div className="min-h-screen bg-muted/30">
      <Helmet><title>Invoice {inv.invoice_number} — Capricorn Drapery</title><meta name="robots" content="noindex, nofollow" /></Helmet>
      <div className="print:hidden bg-background border-b border-border sticky top-14 z-10">
        <div className="container mx-auto px-4 py-3 max-w-4xl flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => navigate("/invoices")}>← Back to Invoices</Button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => window.print()}><Printer className="h-4 w-4 mr-2" /> Print</Button>
            <Button size="sm" onClick={handleDownload}><Download className="h-4 w-4 mr-2" /> Download Excel</Button>
            <Button size="sm" variant="default" onClick={() => navigate(`/receipts/new?fromInvoice=${id}`)}>
              <Wallet className="h-4 w-4 mr-2" /> Record Receipt
            </Button>
          </div>
        </div>
      </div>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="bg-card border border-border rounded-lg p-8 space-y-6">
          <div className="flex justify-between">
            <div className="text-sm text-muted-foreground italic space-y-0.5">
              <p>{COMPANY_INFO.address}</p>
              <p>Tel: {COMPANY_INFO.phone}</p>
              <p>E-mail: {COMPANY_INFO.email}</p>
              <p>VAT Reg: {COMPANY_INFO.vatRegistration}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold text-foreground">Invoice {inv.invoice_number}</p>
              <h1 className="text-2xl font-bold text-foreground tracking-wide">INVOICE</h1>
              <p className="text-xs text-muted-foreground mt-2">Status: <span className="capitalize">{inv.status}</span></p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 text-sm border-t border-border pt-4">
            <div>
              <h2 className="font-bold mb-2">Bill To</h2>
              <p className="font-medium uppercase">{inv.client_name}</p>
              <p className="uppercase text-muted-foreground">{inv.client_address}</p>
              <p className="text-muted-foreground">{inv.client_phone}</p>
              <p className="text-muted-foreground">{inv.client_email}</p>
            </div>
            <div className="text-right space-y-1">
              <p><span className="text-muted-foreground">Date Issued: </span>{new Date(inv.date_issued).toLocaleDateString("en-GB")}</p>
              {inv.due_date && <p><span className="text-muted-foreground">Due Date: </span>{new Date(inv.due_date).toLocaleDateString("en-GB")}</p>}
              {inv.quote_id && <p className="text-xs text-muted-foreground">From quote</p>}
            </div>
          </div>

          <table className="w-full text-sm border-t border-border pt-4">
            <thead>
              <tr className="border-b-2 border-foreground/30">
                <th className="text-left pb-2 w-16">Qty</th>
                <th className="text-left pb-2">Description</th>
                <th className="text-right pb-2 w-28">Unit Price</th>
                <th className="text-right pb-2 w-28">Total</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => {
                const lt = it.quantity * it.unit_price + it.labour_cost;
                const desc = [it.location, it.description || it.service_type].filter(Boolean).join(" — ");
                return (
                  <tr key={it.id} className="border-b border-border/40 align-top">
                    <td className="py-2 text-foreground">{it.quantity}</td>
                    <td className="py-2 text-foreground uppercase">
                      {desc}
                      {it.notes && <div className="text-xs italic text-muted-foreground normal-case">{it.notes}</div>}
                    </td>
                    <td className="py-2 text-right">${it.unit_price.toFixed(2)}</td>
                    <td className="py-2 text-right font-medium">${lt.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="ml-auto max-w-xs text-sm space-y-1">
            <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between text-muted-foreground"><span>17.5% VAT</span><span>${vat.toFixed(2)}</span></div>
            <div className="flex justify-between font-bold border-t border-border pt-1"><span>TOTAL</span><span>${total.toFixed(2)}</span></div>
            <div className="flex justify-between text-muted-foreground"><span>Paid</span><span>${(inv.amount_paid || 0).toFixed(2)}</span></div>
            <div className="flex justify-between font-bold text-destructive border-t border-border pt-1"><span>Balance Due</span><span>${balance.toFixed(2)}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceView;