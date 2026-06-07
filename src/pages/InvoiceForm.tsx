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
import { VAT_RATE } from "@/lib/constants";
import { generateInvoiceExcel } from "@/lib/docExport";
import { mirrorToSheet, markSynced } from "@/lib/sheetMirror";
import { invoiceSheetRow } from "@/lib/sheetRows";
import { Plus, Download, Save } from "lucide-react";
import LineItemCard, { LineItem, emptyItem } from "@/components/quote/LineItemCard";

const STATUSES = ["unpaid", "partial", "paid", "overdue"] as const;

const InvoiceForm = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [params] = useSearchParams();
  const fromQuoteId = params.get("fromQuote");

  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<LineItem[]>([emptyItem()]);
  const [dateIssued, setDateIssued] = useState(new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 14 * 86400_000).toISOString().slice(0, 10));
  const [amountPaid, setAmountPaid] = useState(0);
  const [status, setStatus] = useState<(typeof STATUSES)[number]>("unpaid");
  const [quoteId, setQuoteId] = useState<string | null>(null);
  const [quoteNumber, setQuoteNumber] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Pre-fill from quote
  useEffect(() => {
    if (!fromQuoteId) return;
    (async () => {
      const { data: q } = await supabase.from("quotes").select("*").eq("id", fromQuoteId).maybeSingle();
      const { data: qi } = await supabase.from("quote_items").select("*").eq("quote_id", fromQuoteId).order("sort_order");
      if (!q) return;
      setQuoteId(q.id); setQuoteNumber(q.quote_number);
      setClientName(q.client_name); setClientEmail(q.client_email || ""); setClientPhone(q.client_phone || "");
      setClientAddress(q.client_address || ""); setNotes(q.notes || "");
      if (qi && qi.length) {
        setItems(qi.map((r: any) => ({
          id: crypto.randomUUID(),
          service_type: r.service_type, description: r.description || "", location: r.location || "",
          width: r.width || 0, height: r.height || 0, return_thickness: r.return_thickness || 0,
          fabric: r.fabric || "TBD - To Be Confirmed",
          quantity: r.quantity || 1, unit_price: r.unit_price || 0, labour_cost: r.labour_cost || 0,
          notes: r.notes || "", sub_options: {}, image_url: r.image_url || "",
        })));
      }
    })();
  }, [fromQuoteId]);

  const updateItem = (id: string, field: keyof LineItem, value: any) =>
    setItems((p) => p.map((it) => (it.id === id ? { ...it, [field]: value } : it)));
  const addItem = () => setItems((p) => [...p, emptyItem()]);
  const removeItem = (id: string) => { if (items.length > 1) setItems((p) => p.filter((it) => it.id !== id)); };

  const subtotal = items.reduce((s, i) => s + i.quantity * i.unit_price + i.labour_cost, 0);
  const vat = subtotal * VAT_RATE;
  const grandTotal = subtotal + vat;
  const balance = Math.max(0, grandTotal - amountPaid);

  const handleSave = async (download = false) => {
    if (!clientName.trim()) return toast({ title: "Error", description: "Client name is required.", variant: "destructive" });
    if (items.some((i) => !i.service_type)) return toast({ title: "Error", description: "Each line item needs a service type.", variant: "destructive" });
    setSaving(true);
    try {
      const { data: numData, error: nErr } = await supabase.rpc("generate_invoice_number");
      if (nErr) throw nErr;
      const invoice_number = numData as string;

      const { data: inv, error: iErr } = await supabase.from("invoices").insert({
        user_id: user!.id,
        invoice_number,
        quote_id: quoteId,
        client_name: clientName.trim(),
        client_email: clientEmail.trim(),
        client_phone: clientPhone.trim(),
        client_address: clientAddress.trim(),
        date_issued: dateIssued,
        due_date: dueDate || null,
        amount_paid: amountPaid,
        status,
        notes: notes.trim(),
      }).select().single();
      if (iErr) throw iErr;

      const itemsToInsert = items.map((it, idx) => ({
        invoice_id: inv.id, service_type: it.service_type, description: it.description,
        location: it.location, width: it.width, height: it.height, return_thickness: it.return_thickness,
        fabric: it.fabric, quantity: it.quantity, unit_price: it.unit_price, labour_cost: it.labour_cost,
        notes: it.notes, sort_order: idx, image_url: it.image_url || null,
      }));
      const { error: itErr } = await supabase.from("invoice_items").insert(itemsToInsert);
      if (itErr) throw itErr;

      toast({ title: "Saved", description: `Invoice ${invoice_number} saved.` });

      const mirror = await mirrorToSheet("invoice", "append", invoiceSheetRow({
        invoice_number, date_issued: dateIssued, due_date: dueDate,
        quote_number: quoteNumber, client_name: clientName.trim(),
        amount_paid: amountPaid, status, items,
      }));
      if (mirror.ok) await markSynced("invoices", inv.id);
      else toast({ title: "Sheet sync failed", description: mirror.error ?? "Saved locally only.", variant: "destructive" });

      if (download) {
        generateInvoiceExcel({
          invoice_number, client_name: clientName, client_email: clientEmail,
          client_phone: clientPhone, client_address: clientAddress, notes,
          date_issued: dateIssued, due_date: dueDate, amount_paid: amountPaid, items,
        });
      }
      navigate("/invoices");
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally { setSaving(false); }
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>New Invoice — Capricorn Drapery Staff</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-display text-foreground">
            New Invoice {quoteNumber && <span className="text-sm text-muted-foreground ml-2">from {quoteNumber}</span>}
          </h1>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => handleSave(false)} disabled={saving}>
              <Save className="h-4 w-4 mr-2" /> Save
            </Button>
            <Button onClick={() => handleSave(true)} disabled={saving}>
              <Download className="h-4 w-4 mr-2" /> Save & Download
            </Button>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-6 mb-6">
          <h2 className="text-lg font-display text-foreground mb-4">Client</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Name *</Label><Input value={clientName} onChange={(e) => setClientName(e.target.value)} /></div>
            <div className="space-y-2"><Label>Email</Label><Input type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} /></div>
            <div className="space-y-2"><Label>Phone</Label><Input value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} /></div>
            <div className="space-y-2"><Label>Address</Label><Input value={clientAddress} onChange={(e) => setClientAddress(e.target.value)} /></div>
          </div>
          <div className="mt-4 space-y-2"><Label>Notes</Label><Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
        </div>

        <div className="bg-card border border-border rounded-lg p-6 mb-6">
          <h2 className="text-lg font-display text-foreground mb-4">Invoice Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2"><Label>Date Issued</Label><Input type="date" value={dateIssued} onChange={(e) => setDateIssued(e.target.value)} /></div>
            <div className="space-y-2"><Label>Due Date</Label><Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></div>
            <div className="space-y-2"><Label>Amount Paid ($)</Label><Input type="number" min={0} step={0.01} value={amountPaid || ""} onChange={(e) => setAmountPaid(parseFloat(e.target.value) || 0)} /></div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as any)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-display text-foreground">Line Items</h2>
            <Button variant="outline" size="sm" onClick={addItem}><Plus className="h-4 w-4 mr-1" /> Add Item</Button>
          </div>
          <div className="space-y-6">
            {items.map((item, index) => (
              <LineItemCard key={item.id} item={item} index={index} canRemove={items.length > 1} onUpdate={updateItem} onRemove={removeItem} />
            ))}
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-6">
          <h2 className="text-lg font-display text-foreground mb-4">Summary</h2>
          <div className="space-y-2 max-w-xs ml-auto text-sm">
            <div className="flex justify-between text-muted-foreground"><span>Subtotal:</span><span>${subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between text-muted-foreground"><span>VAT (17.5%):</span><span>${vat.toFixed(2)}</span></div>
            <div className="flex justify-between text-foreground font-bold border-t border-border pt-2"><span>Total:</span><span>${grandTotal.toFixed(2)}</span></div>
            <div className="flex justify-between text-muted-foreground"><span>Paid:</span><span>${amountPaid.toFixed(2)}</span></div>
            <div className="flex justify-between text-destructive font-bold border-t border-border pt-2"><span>Balance:</span><span>${balance.toFixed(2)}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceForm;