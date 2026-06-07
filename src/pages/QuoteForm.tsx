import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { VAT_RATE } from "@/lib/constants";
import { generateQuoteExcel } from "@/lib/excelExport";
import { mirrorToSheet, markSynced } from "@/lib/sheetMirror";
import { quoteSheetRow } from "@/lib/sheetRows";
import { Plus, ArrowLeft, Download, Save } from "lucide-react";
import LineItemCard, { LineItem, emptyItem } from "@/components/quote/LineItemCard";

const QuoteForm = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<LineItem[]>([emptyItem()]);
  const [saving, setSaving] = useState(false);

  const updateItem = (id: string, field: keyof LineItem, value: any) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const addItem = () => setItems((prev) => [...prev, emptyItem()]);

  const removeItem = (id: string) => {
    if (items.length === 1) return;
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const getLineTotal = (item: LineItem) => item.quantity * item.unit_price + item.labour_cost;

  const materialsSubtotal = items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);
  const labourTotal = items.reduce((sum, item) => sum + item.labour_cost, 0);
  const subtotal = materialsSubtotal + labourTotal;
  const vat = subtotal * VAT_RATE;
  const grandTotal = subtotal + vat;

  const handleSave = async (download = false) => {
    if (!clientName.trim()) {
      toast({ title: "Error", description: "Client name is required.", variant: "destructive" });
      return;
    }
    if (items.some((i) => !i.service_type)) {
      toast({ title: "Error", description: "Each line item needs a service type.", variant: "destructive" });
      return;
    }

    setSaving(true);

    try {
      const { data: qnData, error: qnError } = await supabase.rpc("generate_quote_number");
      if (qnError) throw qnError;
      const quoteNumber = qnData as string;

      const { data: quoteData, error: quoteError } = await supabase
        .from("quotes")
        .insert({
          user_id: user!.id,
          client_name: clientName.trim(),
          client_email: clientEmail.trim(),
          client_phone: clientPhone.trim(),
          client_address: clientAddress.trim(),
          quote_number: quoteNumber,
          notes: notes.trim(),
          status: "draft",
        })
        .select()
        .single();

      if (quoteError) throw quoteError;

      // Build description with sub-options baked in
      const itemsToInsert = items.map((item, index) => {
        const subOptStr = Object.values(item.sub_options).filter(Boolean).join(" | ");
        const fullDescription = [item.description, subOptStr].filter(Boolean).join(" — ");

        return {
          quote_id: quoteData.id,
          service_type: item.service_type,
          description: fullDescription,
          location: item.location,
          width: item.width,
          height: item.height,
          return_thickness: item.return_thickness,
          fabric: item.fabric,
          quantity: item.quantity,
          unit_price: item.unit_price,
          labour_cost: item.labour_cost,
          notes: item.notes,
          sort_order: index,
          image_url: item.image_url || null,
        };
      });

      const { error: itemsError } = await supabase.from("quote_items").insert(itemsToInsert);
      if (itemsError) throw itemsError;

      toast({ title: "Saved", description: `Quote ${quoteNumber} saved successfully.` });

      // Mirror to Google Sheet (best-effort)
      const mirror = await mirrorToSheet("quote", "append", quoteSheetRow({
        quote_number: quoteNumber,
        created_at: quoteData.created_at,
        client_name: clientName.trim(),
        client_email: clientEmail.trim(),
        client_phone: clientPhone.trim(),
        notes: notes.trim(),
        status: "draft",
        items,
      }));
      if (mirror.ok) await markSynced("quotes", quoteData.id);
      else toast({ title: "Sheet sync failed", description: mirror.error ?? "Saved locally only.", variant: "destructive" });

      if (download) {
        generateQuoteExcel({
          quote_number: quoteNumber,
          client_name: clientName,
          client_email: clientEmail,
          client_phone: clientPhone,
          client_address: clientAddress,
          notes,
          created_at: quoteData.created_at,
          items: itemsToInsert,
        });
      }

      navigate("/quotes");
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>New Quotation — Capricorn Drapery Staff</title>
        <meta name="description" content="Create a new itemised client quotation for Capricorn Drapery's drapery and soft furnishing services. Staff only." />
        <meta name="robots" content="noindex, nofollow" />
        <link rel="canonical" href="https://capricorndrapery.com/quotes/new" />
        <meta property="og:title" content="New Quotation — Capricorn Drapery Staff" />
        <meta property="og:description" content="Create a new client quotation in the Capricorn Drapery staff system." />
        <meta property="og:url" content="https://capricorndrapery.com/quotes/new" />
        <meta property="og:type" content="website" />
      </Helmet>
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" aria-label="Back to quotes" onClick={() => navigate("/quotes")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-2xl font-display text-foreground">New Quote</h1>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => handleSave(false)} disabled={saving}>
              <Save className="h-4 w-4 mr-2" /> Save
            </Button>
            <Button onClick={() => handleSave(true)} disabled={saving}>
              <Download className="h-4 w-4 mr-2" /> Save & Download
            </Button>
          </div>
        </div>

        {/* Client Details */}
        <div className="bg-card border border-border rounded-lg p-6 mb-6">
          <h2 className="text-lg font-display text-foreground mb-4">Client Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="client-name">Client Name *</Label>
              <Input id="client-name" value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Full name" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="client-email">Email</Label>
              <Input id="client-email" type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} placeholder="email@example.com" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="client-phone">Phone</Label>
              <Input id="client-phone" value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} placeholder="(246) 555-0000" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="client-address">Address</Label>
              <Input id="client-address" value={clientAddress} onChange={(e) => setClientAddress(e.target.value)} placeholder="Street address" />
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <Label htmlFor="quote-notes">Notes</Label>
            <Textarea id="quote-notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="General notes about this quote..." rows={2} />
          </div>
        </div>

        {/* Line Items */}
        <div className="bg-card border border-border rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-display text-foreground">Line Items</h2>
            <Button variant="outline" size="sm" onClick={addItem}>
              <Plus className="h-4 w-4 mr-1" /> Add Item
            </Button>
          </div>

          <div className="space-y-6">
            {items.map((item, index) => (
              <LineItemCard
                key={item.id}
                item={item}
                index={index}
                canRemove={items.length > 1}
                onUpdate={updateItem}
                onRemove={removeItem}
              />
            ))}
          </div>
        </div>

        {/* Totals */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h2 className="text-lg font-display text-foreground mb-4">Summary</h2>
          <div className="space-y-2 max-w-xs ml-auto text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Materials Subtotal:</span>
              <span>${materialsSubtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Labour Total:</span>
              <span>${labourTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground border-t border-border pt-2">
              <span>Subtotal:</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>VAT (17.5%):</span>
              <span>${vat.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-foreground font-bold text-lg border-t border-border pt-2">
              <span>Grand Total:</span>
              <span>${grandTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuoteForm;
