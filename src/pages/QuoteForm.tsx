import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { SERVICE_TYPES, FABRIC_OPTIONS, VAT_RATE } from "@/lib/constants";
import { generateQuoteExcel } from "@/lib/excelExport";
import { Plus, Trash2, ArrowLeft, Download, Save } from "lucide-react";

interface LineItem {
  id: string;
  service_type: string;
  description: string;
  location: string;
  width: number;
  height: number;
  return_thickness: number;
  fabric: string;
  quantity: number;
  unit_price: number;
  labour_cost: number;
  notes: string;
}

const emptyItem = (): LineItem => ({
  id: crypto.randomUUID(),
  service_type: "",
  description: "",
  location: "",
  width: 0,
  height: 0,
  return_thickness: 0,
  fabric: "TBD - To Be Confirmed",
  quantity: 1,
  unit_price: 0,
  labour_cost: 0,
  notes: "",
});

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

  const updateItem = (id: string, field: keyof LineItem, value: string | number) => {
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
      // Generate quote number via DB function
      const { data: qnData, error: qnError } = await supabase.rpc("generate_quote_number");
      if (qnError) throw qnError;
      const quoteNumber = qnData as string;

      // Insert quote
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

      // Insert items
      const itemsToInsert = items.map((item, index) => ({
        quote_id: quoteData.id,
        service_type: item.service_type,
        description: item.description,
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
      }));

      const { error: itemsError } = await supabase.from("quote_items").insert(itemsToInsert);
      if (itemsError) throw itemsError;

      toast({ title: "Saved", description: `Quote ${quoteNumber} saved successfully.` });

      if (download) {
        generateQuoteExcel({
          quote_number: quoteNumber,
          client_name: clientName,
          client_email: clientEmail,
          client_phone: clientPhone,
          client_address: clientAddress,
          notes,
          created_at: quoteData.created_at,
          items,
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
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/quotes")}>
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
              <Label>Client Name *</Label>
              <Input value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Full name" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} placeholder="email@example.com" />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} placeholder="(246) 555-0000" />
            </div>
            <div className="space-y-2">
              <Label>Address</Label>
              <Input value={clientAddress} onChange={(e) => setClientAddress(e.target.value)} placeholder="Street address" />
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <Label>Notes</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="General notes about this quote..." rows={2} />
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
              <div key={item.id} className="border border-border rounded-lg p-4 relative">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-muted-foreground">Item {index + 1}</span>
                  {items.length > 1 && (
                    <Button variant="ghost" size="icon" onClick={() => removeItem(item.id)} className="h-8 w-8 text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Service Type *</Label>
                    <Select value={item.service_type} onValueChange={(v) => updateItem(item.id, "service_type", v)}>
                      <SelectTrigger><SelectValue placeholder="Select service" /></SelectTrigger>
                      <SelectContent>
                        {SERVICE_TYPES.map((s) => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Input value={item.description} onChange={(e) => updateItem(item.id, "description", e.target.value)} placeholder="e.g. Double pleat curtain" />
                  </div>
                  <div className="space-y-2">
                    <Label>Location</Label>
                    <Input value={item.location} onChange={(e) => updateItem(item.id, "location", e.target.value)} placeholder="e.g. Master bedroom window" />
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mt-4">
                  <div className="space-y-2">
                    <Label>Width</Label>
                    <Input type="number" min={0} step={0.1} value={item.width || ""} onChange={(e) => updateItem(item.id, "width", parseFloat(e.target.value) || 0)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Height</Label>
                    <Input type="number" min={0} step={0.1} value={item.height || ""} onChange={(e) => updateItem(item.id, "height", parseFloat(e.target.value) || 0)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Return / T</Label>
                    <Input type="number" min={0} step={0.1} value={item.return_thickness || ""} onChange={(e) => updateItem(item.id, "return_thickness", parseFloat(e.target.value) || 0)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Fabric</Label>
                    <Select value={item.fabric} onValueChange={(v) => updateItem(item.id, "fabric", v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {FABRIC_OPTIONS.map((f) => (
                          <SelectItem key={f} value={f}>{f}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Qty</Label>
                    <Input type="number" min={1} value={item.quantity} onChange={(e) => updateItem(item.id, "quantity", parseInt(e.target.value) || 1)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Line Total</Label>
                    <div className="h-10 flex items-center text-sm font-medium text-foreground">
                      ${getLineTotal(item).toFixed(2)}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  <div className="space-y-2">
                    <Label>Unit Price ($)</Label>
                    <Input type="number" min={0} step={0.01} value={item.unit_price || ""} onChange={(e) => updateItem(item.id, "unit_price", parseFloat(e.target.value) || 0)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Labour Cost ($)</Label>
                    <Input type="number" min={0} step={0.01} value={item.labour_cost || ""} onChange={(e) => updateItem(item.id, "labour_cost", parseFloat(e.target.value) || 0)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Item Notes</Label>
                    <Input value={item.notes} onChange={(e) => updateItem(item.id, "notes", e.target.value)} placeholder="Special instructions..." />
                  </div>
                </div>
              </div>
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
