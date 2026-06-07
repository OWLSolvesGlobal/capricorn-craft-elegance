import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { mirrorToSheet, markSynced } from "@/lib/sheetMirror";
import { receiptSheetRow, invoiceSheetRow } from "@/lib/sheetRows";
import { generateReceiptExcel } from "@/lib/docExport";
import { Save, Download } from "lucide-react";

const METHODS = ["cash", "cheque", "transfer", "card"] as const;

const ReceiptForm = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [params] = useSearchParams();
  const fromInvoiceId = params.get("fromInvoice");

  const [invoice, setInvoice] = useState<any>(null);
  const [invoiceItems, setInvoiceItems] = useState<any[]>([]);
  const [clientName, setClientName] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [amount, setAmount] = useState(0);
  const [method, setMethod] = useState<(typeof METHODS)[number]>("cash");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!fromInvoiceId) return;
    (async () => {
      const { data: inv } = await supabase.from("invoices").select("*").eq("id", fromInvoiceId).maybeSingle();
      const { data: items } = await supabase.from("invoice_items").select("*").eq("invoice_id", fromInvoiceId);
      if (inv) { setInvoice(inv); setClientName(inv.client_name); setInvoiceItems(items || []); }
    })();
  }, [fromInvoiceId]);

  const handleSave = async (download = false) => {
    if (!clientName.trim()) return toast({ title: "Error", description: "Client name required.", variant: "destructive" });
    if (amount <= 0) return toast({ title: "Error", description: "Amount must be greater than 0.", variant: "destructive" });
    setSaving(true);
    try {
      const { data: num, error: nErr } = await supabase.rpc("generate_receipt_number");
      if (nErr) throw nErr;
      const receipt_number = num as string;

      const { data: rec, error: rErr } = await supabase.from("receipts").insert({
        user_id: user!.id, receipt_number, invoice_id: invoice?.id ?? null,
        client_name: clientName.trim(), date, amount_received: amount, method, notes: notes.trim(),
      }).select().single();
      if (rErr) throw rErr;

      // Update parent invoice amount_paid and status
      if (invoice) {
        const newPaid = Number(invoice.amount_paid || 0) + amount;
        const subtotal = invoiceItems.reduce((s, x) => s + x.quantity * x.unit_price + x.labour_cost, 0);
        const total = subtotal * 1.175;
        const newStatus = newPaid + 0.001 >= total ? "paid" : newPaid > 0 ? "partial" : invoice.status;
        await supabase.from("invoices").update({ amount_paid: newPaid, status: newStatus }).eq("id", invoice.id);
        // Mirror updated invoice
        await mirrorToSheet("invoice", "update", invoiceSheetRow({
          invoice_number: invoice.invoice_number, date_issued: invoice.date_issued,
          due_date: invoice.due_date, quote_number: null, client_name: invoice.client_name,
          amount_paid: newPaid, status: newStatus, items: invoiceItems,
        }));
      }

      toast({ title: "Saved", description: `Receipt ${receipt_number} recorded.` });

      const mirror = await mirrorToSheet("receipt", "append", receiptSheetRow({
        receipt_number, date, invoice_number: invoice?.invoice_number ?? null,
        client_name: clientName.trim(), amount_received: amount, method,
      }));
      if (mirror.ok) await markSynced("receipts", rec.id);
      else toast({ title: "Sheet sync failed", description: mirror.error ?? "Saved locally only.", variant: "destructive" });

      if (download) {
        generateReceiptExcel({ receipt_number, client_name: clientName, invoice_number: invoice?.invoice_number, date, amount_received: amount, method, notes });
      }
      navigate("/receipts");
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally { setSaving(false); }
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet><title>New Receipt — Capricorn Drapery Staff</title><meta name="robots" content="noindex, nofollow" /></Helmet>
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-display text-foreground">
            New Receipt {invoice && <span className="text-sm text-muted-foreground ml-2">for {invoice.invoice_number}</span>}
          </h1>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => handleSave(false)} disabled={saving}><Save className="h-4 w-4 mr-2" /> Save</Button>
            <Button onClick={() => handleSave(true)} disabled={saving}><Download className="h-4 w-4 mr-2" /> Save & Download</Button>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-6 space-y-4">
          <div className="space-y-2"><Label>Client Name *</Label><Input value={clientName} onChange={(e) => setClientName(e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Date</Label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
            <div className="space-y-2"><Label>Amount Received ($) *</Label><Input type="number" min={0} step={0.01} value={amount || ""} onChange={(e) => setAmount(parseFloat(e.target.value) || 0)} /></div>
          </div>
          <div className="space-y-2">
            <Label>Method</Label>
            <Select value={method} onValueChange={(v) => setMethod(v as any)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{METHODS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-2"><Label>Notes</Label><Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
        </div>
      </div>
    </div>
  );
};

export default ReceiptForm;