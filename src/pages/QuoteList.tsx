import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { generateQuoteExcel } from "@/lib/excelExport";
import { Plus, Download, Trash2, LogOut, ArrowLeft, Eye, LayoutDashboard } from "lucide-react";

interface Quote {
  id: string;
  quote_number: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  client_address: string;
  notes: string;
  status: string;
  created_at: string;
}

const QuoteList = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchQuotes = async () => {
    const { data, error } = await supabase
      .from("quotes")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      setQuotes(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchQuotes();
  }, []);

  const handleDownload = async (quote: Quote) => {
    const { data: items, error } = await supabase
      .from("quote_items")
      .select("*")
      .eq("quote_id", quote.id)
      .order("sort_order");

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }

    generateQuoteExcel({
      quote_number: quote.quote_number,
      client_name: quote.client_name,
      client_email: quote.client_email,
      client_phone: quote.client_phone,
      client_address: quote.client_address,
      notes: quote.notes,
      created_at: quote.created_at,
      items: items || [],
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this quote? This cannot be undone.")) return;

    const { error } = await supabase.from("quotes").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      setQuotes((prev) => prev.filter((q) => q.id !== id));
      toast({ title: "Deleted", description: "Quote deleted." });
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Quotes Dashboard — Capricorn Drapery Staff</title>
        <meta name="description" content="Internal staff dashboard listing all Capricorn Drapery client quotations. Authorised personnel only." />
        <meta name="robots" content="noindex, nofollow" />
        <link rel="canonical" href="https://capricorndrapery.com/quotes" />
        <meta property="og:title" content="Quotes Dashboard — Capricorn Drapery Staff" />
        <meta property="og:description" content="Internal staff dashboard for Capricorn Drapery quotations." />
        <meta property="og:url" content="https://capricorndrapery.com/quotes" />
        <meta property="og:type" content="website" />
      </Helmet>
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" aria-label="Back to home" onClick={() => navigate("/")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-2xl font-display text-foreground">Quotes</h1>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate("/dashboard")}>
              <LayoutDashboard className="h-4 w-4 mr-2" /> Dashboard
            </Button>
            <Button onClick={() => navigate("/quotes/new")}>
              <Plus className="h-4 w-4 mr-2" /> New Quote
            </Button>
            <Button variant="ghost" size="icon" aria-label="Sign out" onClick={handleSignOut} title="Sign out">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="text-center text-muted-foreground py-20">Loading quotes...</div>
        ) : quotes.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground mb-4">No quotes yet. Create your first one!</p>
            <Button onClick={() => navigate("/quotes/new")}>
              <Plus className="h-4 w-4 mr-2" /> New Quote
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {quotes.map((quote) => (
              <div
                key={quote.id}
                className="bg-card border border-border rounded-lg p-4 flex items-center justify-between hover:border-primary/30 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-mono text-primary">{quote.quote_number}</span>
                    <span className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full capitalize">
                      {quote.status}
                    </span>
                  </div>
                  <p className="text-foreground font-medium mt-1 truncate">{quote.client_name}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(quote.created_at).toLocaleDateString()}
                    {quote.client_phone && ` • ${quote.client_phone}`}
                  </p>
                </div>
                <div className="flex items-center gap-1 ml-4">
                  <Button variant="ghost" size="icon" aria-label="View quote" onClick={() => navigate(`/quotes/${quote.id}`)} title="View">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" aria-label="Download Excel" onClick={() => handleDownload(quote)} title="Download Excel">
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" aria-label="Delete quote" onClick={() => handleDelete(quote.id)} title="Delete" className="text-destructive">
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

export default QuoteList;
