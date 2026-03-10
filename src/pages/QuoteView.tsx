import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { generateQuoteExcel } from "@/lib/excelExport";
import { VAT_RATE } from "@/lib/constants";
import { ArrowLeft, Download } from "lucide-react";

const QuoteView = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [quote, setQuote] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data: q, error: qErr } = await supabase
        .from("quotes")
        .select("*")
        .eq("id", id!)
        .single();

      const { data: i, error: iErr } = await supabase
        .from("quote_items")
        .select("*")
        .eq("quote_id", id!)
        .order("sort_order");

      if (qErr || iErr) {
        toast({ title: "Error", description: (qErr || iErr)?.message, variant: "destructive" });
        navigate("/quotes");
        return;
      }

      setQuote(q);
      setItems(i || []);
      setLoading(false);
    };
    fetch();
  }, [id]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-background text-muted-foreground">Loading...</div>;
  }

  const materialsSubtotal = items.reduce((s, i) => s + i.quantity * i.unit_price, 0);
  const labourTotal = items.reduce((s, i) => s + i.labour_cost, 0);
  const subtotal = materialsSubtotal + labourTotal;
  const vat = subtotal * VAT_RATE;
  const grandTotal = subtotal + vat;

  const handleDownload = () => {
    generateQuoteExcel({ ...quote, items });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/quotes")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-display text-foreground">{quote.quote_number}</h1>
              <p className="text-sm text-muted-foreground">{new Date(quote.created_at).toLocaleDateString()}</p>
            </div>
          </div>
          <Button onClick={handleDownload}>
            <Download className="h-4 w-4 mr-2" /> Download Excel
          </Button>
        </div>

        {/* Client Details */}
        <div className="bg-card border border-border rounded-lg p-6 mb-6">
          <h2 className="text-lg font-display text-foreground mb-3">Client Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
            <div><span className="text-muted-foreground">Name:</span> <span className="text-foreground">{quote.client_name}</span></div>
            <div><span className="text-muted-foreground">Email:</span> <span className="text-foreground">{quote.client_email}</span></div>
            <div><span className="text-muted-foreground">Phone:</span> <span className="text-foreground">{quote.client_phone}</span></div>
            <div><span className="text-muted-foreground">Address:</span> <span className="text-foreground">{quote.client_address}</span></div>
          </div>
          {quote.notes && (
            <div className="mt-3 text-sm"><span className="text-muted-foreground">Notes:</span> <span className="text-foreground">{quote.notes}</span></div>
          )}
        </div>

        {/* Items Table */}
        <div className="bg-card border border-border rounded-lg p-6 mb-6 overflow-x-auto">
          <h2 className="text-lg font-display text-foreground mb-3">Items</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="pb-2 pr-3">Service</th>
                <th className="pb-2 pr-3">Description</th>
                <th className="pb-2 pr-3">Location</th>
                <th className="pb-2 pr-3">W×H×R</th>
                <th className="pb-2 pr-3">Fabric</th>
                <th className="pb-2 pr-3 text-right">Qty</th>
                <th className="pb-2 pr-3 text-right">Unit $</th>
                <th className="pb-2 pr-3 text-right">Labour $</th>
                <th className="pb-2 text-right">Total $</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-border/50">
                  <td className="py-2 pr-3 text-foreground">{item.service_type}</td>
                  <td className="py-2 pr-3 text-foreground">{item.description}</td>
                  <td className="py-2 pr-3 text-foreground">{item.location}</td>
                  <td className="py-2 pr-3 text-foreground">{item.width}×{item.height}×{item.return_thickness}</td>
                  <td className="py-2 pr-3 text-foreground">{item.fabric}</td>
                  <td className="py-2 pr-3 text-right text-foreground">{item.quantity}</td>
                  <td className="py-2 pr-3 text-right text-foreground">{item.unit_price.toFixed(2)}</td>
                  <td className="py-2 pr-3 text-right text-foreground">{item.labour_cost.toFixed(2)}</td>
                  <td className="py-2 text-right font-medium text-foreground">{(item.quantity * item.unit_price + item.labour_cost).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="space-y-2 max-w-xs ml-auto text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Materials:</span><span>${materialsSubtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Labour:</span><span>${labourTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground border-t border-border pt-2">
              <span>Subtotal:</span><span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>VAT (17.5%):</span><span>${vat.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-foreground font-bold text-lg border-t border-border pt-2">
              <span>Grand Total:</span><span>${grandTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuoteView;
