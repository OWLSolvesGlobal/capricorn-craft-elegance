import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { generateQuoteExcel } from "@/lib/excelExport";
import { VAT_RATE, COMPANY_INFO } from "@/lib/constants";
import { ArrowLeft, Download, Printer, FileOutput } from "lucide-react";

function getSectionLabel(serviceType: string): string {
  if (serviceType.includes("Curtains")) return "MAKING UP";
  if (serviceType.includes("Blinds")) return "BLINDS & SHADES";
  if (serviceType.includes("Upholstery")) return "REUPHOLSTERING";
  if (serviceType.includes("Bed Skirts")) return "BED SKIRTS";
  if (serviceType.includes("Lounger")) return "LOUNGER PADS";
  if (serviceType.includes("Foam")) return "FOAM REPLACEMENT";
  if (serviceType.includes("Repairs")) return "REPAIRS & ALTERATIONS";
  if (serviceType.includes("Commercial")) return "COMMERCIAL";
  return "";
}

function getCostLabel(serviceType: string): string {
  if (serviceType.includes("Upholstery")) return "REUPHOLSTERY COST";
  if (serviceType.includes("Curtains")) return "MAKING UP COST";
  if (serviceType.includes("Blinds")) return "INSTALLATION COST";
  return "LABOUR COST";
}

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

  const subtotal = items.reduce((s, i) => s + i.quantity * i.unit_price + i.labour_cost, 0);
  const vat = subtotal * VAT_RATE;
  const grandTotal = subtotal + vat;

  const handleDownload = () => {
    generateQuoteExcel({ ...quote, items });
  };

  const handlePrint = () => {
    window.print();
  };

  // Group items and track section headers
  let lastServiceType = "";

  return (
    <div className="min-h-screen bg-muted/30">
      <Helmet>
        <title>{quote?.quote_number ? `Quotation ${quote.quote_number} — Capricorn Drapery` : "Quotation — Capricorn Drapery"}</title>
        <meta name="description" content={quote?.client_name ? `Itemised Capricorn Drapery quotation for ${quote.client_name}. Staff view only.` : "Itemised Capricorn Drapery client quotation. Staff view only."} />
        <meta name="robots" content="noindex, nofollow" />
        <link rel="canonical" href={`https://capricorndrapery.com/quotes/${id ?? ""}`} />
        <meta property="og:title" content={quote?.quote_number ? `Quotation ${quote.quote_number} — Capricorn Drapery` : "Quotation — Capricorn Drapery"} />
        <meta property="og:description" content="Internal Capricorn Drapery quotation detail." />
        <meta property="og:url" content={`https://capricorndrapery.com/quotes/${id ?? ""}`} />
        <meta property="og:type" content="website" />
      </Helmet>
      {/* Action bar - hidden on print */}
      <div className="print:hidden bg-background border-b border-border sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3 max-w-4xl flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => navigate("/quotes")}>
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Quotes
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="h-4 w-4 mr-2" /> Print
            </Button>
            <Button size="sm" onClick={handleDownload}>
              <Download className="h-4 w-4 mr-2" /> Download Excel
            </Button>
            <Button size="sm" variant="default" onClick={() => navigate(`/invoices/new?fromQuote=${id}`)}>
              <FileOutput className="h-4 w-4 mr-2" /> Convert to Invoice
            </Button>
          </div>
        </div>
      </div>

      {/* Quotation Document */}
      <div className="container mx-auto px-4 py-8 max-w-4xl print:max-w-none print:p-0">
        <div className="bg-card border border-border rounded-lg shadow-sm print:border-none print:shadow-none print:rounded-none">
          {/* Company Header */}
          <div className="p-8 pb-4 border-b border-border">
            <div className="flex justify-between items-start">
              <div className="text-sm text-muted-foreground italic space-y-0.5">
                <p>{COMPANY_INFO.address}</p>
                <p>Tel:{COMPANY_INFO.phone} Fax:{COMPANY_INFO.fax}</p>
                <p>E-mail:{COMPANY_INFO.email}</p>
                <p>VAT Registration:{COMPANY_INFO.vatRegistration}</p>
                <p>Website: {COMPANY_INFO.website}</p>
              </div>
              <div className="text-right space-y-2">
                <p className="text-sm font-semibold text-foreground">Quotation No. {quote.quote_number}</p>
                <h1 className="text-2xl font-bold text-foreground tracking-wide">QUOTATION</h1>
              </div>
            </div>
          </div>

          {/* Customer / Misc Section */}
          <div className="p-8 py-5 border-b border-border">
            <div className="grid grid-cols-[1fr_auto] gap-x-8">
              <div>
                <h2 className="text-sm font-bold text-foreground mb-3 border-b border-foreground/20 pb-1">Customer</h2>
                <div className="space-y-1 text-sm">
                  <div className="flex">
                    <span className="text-muted-foreground w-20 shrink-0">Name</span>
                    <span className="font-medium text-foreground uppercase">{quote.client_name}</span>
                  </div>
                  <div className="flex">
                    <span className="text-muted-foreground w-20 shrink-0">Address</span>
                    <span className="text-foreground uppercase">{quote.client_address || ""}</span>
                  </div>
                  <div className="flex">
                    <span className="text-muted-foreground w-20 shrink-0">Phone</span>
                    <span className="text-foreground">{quote.client_phone || ""}</span>
                  </div>
                </div>
              </div>
              <div className="w-52">
                <h2 className="text-sm font-bold text-foreground mb-3 border-b border-foreground/20 pb-1">Misc</h2>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Date</span>
                    <span className="text-foreground">
                      {new Date(quote.created_at).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Po No.</span>
                    <span className="text-foreground"></span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Re</span>
                    <span className="text-foreground uppercase">{quote.notes || ""}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="p-8 py-5">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-foreground/30">
                  <th className="text-left pb-2 pr-4 font-bold text-foreground w-20">Qty</th>
                  <th className="text-left pb-2 pr-4 font-bold text-foreground">Description</th>
                  <th className="text-right pb-2 pr-4 font-bold text-foreground w-28">Unit Price</th>
                  <th className="text-right pb-2 font-bold text-foreground w-28">TOTAL</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const lineTotal = item.quantity * item.unit_price + item.labour_cost;
                  const sectionLabel = getSectionLabel(item.service_type);
                  const showSection = item.service_type !== lastServiceType && sectionLabel;
                  if (showSection) lastServiceType = item.service_type;

                  // Build main description
                  let mainDesc = item.description || item.service_type;
                  if (item.location) {
                    mainDesc = `${item.location} — ${mainDesc}`;
                  }
                  // Add sub-options
                  const subOpts = item.sub_options
                    ? Object.values(item.sub_options as Record<string, string>).filter(Boolean)
                    : [];
                  if (subOpts.length > 0) {
                    mainDesc += ` (${subOpts.join(", ")})`;
                  }
                  // Add dimensions
                  const dims = [item.width, item.height, item.return_thickness].filter((v: number | null) => v && v > 0);
                  if (dims.length > 0) {
                    mainDesc += ` — ${dims.join(" × ")}`;
                  }

                  const fabricLine = item.fabric && item.fabric !== "TBD - To Be Confirmed" ? item.fabric : null;

                  return (
                    <tr key={item.id} className="align-top">
                      <td colSpan={4} className="py-0">
                        <table className="w-full">
                          <tbody>
                            {/* Section header row */}
                            {showSection && (
                              <tr>
                                <td className="w-20 pr-4 pt-4"></td>
                                <td className="pt-4 font-bold text-foreground underline underline-offset-2">
                                  {sectionLabel}:
                                </td>
                                <td className="w-28 pr-4"></td>
                                <td className="w-28"></td>
                              </tr>
                            )}
                            {/* Item name row */}
                            <tr>
                              <td className="w-20 pr-4 pt-2 text-foreground font-semibold">
                                {item.quantity > 0 ? item.quantity : ""}
                              </td>
                              <td className="pt-2 text-foreground font-bold uppercase underline underline-offset-2">
                                {mainDesc}
                              </td>
                              <td className="w-28 pr-4"></td>
                              <td className="w-28"></td>
                            </tr>
                            {/* Fabric line */}
                            {fabricLine && (
                              <tr>
                                <td className="w-20 pr-4 text-foreground"></td>
                                <td className="text-foreground uppercase">
                                  YDS FABRIC - {fabricLine}
                                </td>
                                <td className="w-28 pr-4"></td>
                                <td className="w-28"></td>
                              </tr>
                            )}
                            {/* Cost / price line */}
                            <tr>
                              <td className="w-20 pr-4"></td>
                              <td className="text-foreground uppercase">
                                {getCostLabel(item.service_type)}
                              </td>
                              <td className="w-28 pr-4 text-right text-foreground">
                                {item.unit_price > 0 ? `$ ${item.unit_price.toFixed(2)}` : ""}
                              </td>
                              <td className="w-28 text-right text-foreground font-medium">
                                $ {lineTotal.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </td>
                            </tr>
                            {/* Image row */}
                            {item.image_url && (
                              <tr>
                                <td className="w-20 pr-4"></td>
                                <td colSpan={3} className="py-2">
                                  <img
                                    src={item.image_url}
                                    alt={mainDesc}
                                    className="max-w-[280px] max-h-[180px] rounded border border-border object-contain print:max-w-[200px] print:max-h-[140px]"
                                  />
                                </td>
                              </tr>
                            )}
                            {/* Notes */}
                            {item.notes && (
                              <tr>
                                <td className="w-20 pr-4"></td>
                                <td colSpan={3} className="text-muted-foreground italic text-xs pb-1">
                                  {item.notes}
                                </td>
                              </tr>
                            )}
                            {/* Spacer */}
                            <tr><td colSpan={4} className="h-3"></td></tr>
                          </tbody>
                        </table>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Payment Terms - centered */}
          <div className="px-8 py-4 text-center">
            <p className="text-xs font-bold text-foreground">{COMPANY_INFO.depositTerms}</p>
            <div className="text-xs text-foreground mt-1 space-y-0">
              <p>{COMPANY_INFO.bankDetails.bank}</p>
              <p>{COMPANY_INFO.bankDetails.branch}. ACCOUNT NO: {COMPANY_INFO.bankDetails.accountNo}</p>
              <p>IN NAME OF: {COMPANY_INFO.bankDetails.accountName}. TRANSIT NO {COMPANY_INFO.bankDetails.transitNo}</p>
              <p>SWIFT CODE: {COMPANY_INFO.bankDetails.swiftCode} (FOR INTERNATIONAL BANK TRANSFERS)</p>
            </div>
          </div>

          {/* Totals */}
          <div className="px-8 py-4 border-t border-border">
            <table className="w-full text-sm">
              <tbody>
                {/* Subtotal row */}
                <tr>
                  <td></td>
                  <td></td>
                  <td className="w-28 pr-4"></td>
                  <td className="w-28 text-right text-foreground font-medium border-t border-foreground/20 pt-2">
                    $ {subtotal.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                </tr>
                {/* VAT row with "WE LOOK FORWARD" */}
                <tr>
                  <td className="w-20"></td>
                  <td className="py-2">
                    <span className="font-bold text-foreground text-base">WE LOOK FORWARD TO SERVING YOU!</span>
                  </td>
                  <td className="w-28 pr-4 text-right text-muted-foreground">17.5% VAT</td>
                  <td className="w-28 text-right text-foreground font-medium">
                    $ {vat.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                </tr>
                {/* Grand Total */}
                <tr>
                  <td></td>
                  <td></td>
                  <td className="w-28 pr-4 text-right font-bold text-foreground pt-2">TOTAL</td>
                  <td className="w-28 text-right font-bold text-foreground text-base border-t-2 border-foreground/30 pt-2">
                    $ {grandTotal.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Tagline */}
          <div className="px-8 py-6 border-t border-border text-center">
            <p className="text-sm text-foreground italic font-medium">{COMPANY_INFO.tagline}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuoteView;