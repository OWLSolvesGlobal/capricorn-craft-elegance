import { useRef, useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Trash2, ImagePlus, X, Loader2 } from "lucide-react";
import { SERVICE_TYPES, FABRIC_OPTIONS, SERVICE_SUB_OPTIONS } from "@/lib/constants";
import { PRICE_LIST, HARDWARE_PRICES, getFilteredPrices, deduplicatePrices } from "@/lib/priceList";
import { supabase } from "@/integrations/supabase/client";

export interface LineItem {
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
  sub_options: Record<string, string>;
  image_url: string;
}

export const emptyItem = (): LineItem => ({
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
  sub_options: {},
  image_url: "",
});

interface LineItemCardProps {
  item: LineItem;
  index: number;
  canRemove: boolean;
  onUpdate: (id: string, field: keyof LineItem, value: any) => void;
  onRemove: (id: string) => void;
}

const getLineTotal = (item: LineItem) => item.quantity * item.unit_price + item.labour_cost;

const NEEDS_DIMENSIONS = [
  "Curtains & Drapery",
  "Blinds & Shades",
  "Upholstery - Headboards",
  "Bed Skirts",
  "Lounger Pads",
  "Commercial Projects",
];

const needsDimensions = (serviceType: string) =>
  NEEDS_DIMENSIONS.includes(serviceType) || serviceType === "";

export default function LineItemCard({ item, index, canRemove, onUpdate, onRemove }: LineItemCardProps) {
  const subOptions = SERVICE_SUB_OPTIONS[item.service_type] || [];
  const itemSubOptions = item.sub_options ?? {};
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  // Context-aware price filtering
  const allServicePrices = PRICE_LIST[item.service_type] || [];
  const showHardware = ["Curtains & Drapery", "Blinds & Shades"].includes(item.service_type);
  
  const filteredServicePrices = deduplicatePrices(getFilteredPrices(allServicePrices, itemSubOptions));
  const filteredHardware = showHardware
    ? deduplicatePrices(getFilteredPrices(HARDWARE_PRICES, itemSubOptions))
    : [];

  const updateSubOption = (key: string, value: string) => {
    onUpdate(item.id, "sub_options", { ...itemSubOptions, [key]: value });
  };

  const handleServiceChange = (value: string) => {
    onUpdate(item.id, "service_type", value);
    onUpdate(item.id, "sub_options", {});
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const filePath = `${item.id}-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("quote-images")
        .upload(filePath, file, { upsert: true });
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage
        .from("quote-images")
        .getPublicUrl(filePath);
      onUpdate(item.id, "image_url", publicUrl);
    } catch (err: any) {
      console.error("Upload failed:", err.message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const removeImage = () => onUpdate(item.id, "image_url", "");

  const hasQuickPrices = filteredServicePrices.length > 0 || filteredHardware.length > 0;

  return (
    <div className="border border-border rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-muted-foreground">Item {index + 1}</span>
        {canRemove && (
          <Button variant="ghost" size="icon" aria-label={`Remove item ${index + 1}`} onClick={() => onRemove(item.id)} className="h-8 w-8 text-destructive">
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Row 1: Service, Description, Location */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label>Service Type *</Label>
          <Select value={item.service_type} onValueChange={handleServiceChange}>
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
          <Input value={item.description} onChange={(e) => onUpdate(item.id, "description", e.target.value)} placeholder="e.g. Double pleat curtain" />
        </div>
        <div className="space-y-2">
          <Label>Location</Label>
          <Input value={item.location} onChange={(e) => onUpdate(item.id, "location", e.target.value)} placeholder="e.g. Master bedroom window" />
        </div>
      </div>

      {/* Row 2: Dynamic sub-options */}
      {subOptions.length > 0 && (
        <div className={`grid grid-cols-1 md:grid-cols-${Math.min(subOptions.length, 4)} gap-4 mt-4`}>
          {subOptions.map((opt) => (
            <div key={opt.key} className="space-y-2">
              <Label>{opt.label}</Label>
              <Select
                value={itemSubOptions[opt.key] || ""}
                onValueChange={(v) => updateSubOption(opt.key, v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={`Select ${opt.label.toLowerCase()}`} />
                </SelectTrigger>
                <SelectContent>
                  {opt.options.map((o) => (
                    <SelectItem key={o} value={o}>{o}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>
      )}

      {/* Row 3: Measurements + Fabric + Qty */}
      <div className={`grid grid-cols-2 ${needsDimensions(item.service_type) ? "md:grid-cols-6" : "md:grid-cols-4"} gap-4 mt-4`}>
        {needsDimensions(item.service_type) && (
          <>
            <div className="space-y-2">
              <Label>Width</Label>
              <Input type="number" min={0} step={0.1} value={item.width || ""} onChange={(e) => onUpdate(item.id, "width", parseFloat(e.target.value) || 0)} />
            </div>
            <div className="space-y-2">
              <Label>Height</Label>
              <Input type="number" min={0} step={0.1} value={item.height || ""} onChange={(e) => onUpdate(item.id, "height", parseFloat(e.target.value) || 0)} />
            </div>
          </>
        )}
        <div className="space-y-2">
          <Label>Fabric</Label>
          <Select value={item.fabric} onValueChange={(v) => onUpdate(item.id, "fabric", v)}>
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
          <Input type="number" min={1} value={item.quantity} onChange={(e) => onUpdate(item.id, "quantity", parseInt(e.target.value) || 1)} />
        </div>
      </div>

      {/* Row 4: Quick Price + Pricing + Image */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mt-4">
        {hasQuickPrices && (
          <div className="space-y-2">
            <Label>Quick Price</Label>
            <Select
              value=""
              onValueChange={(v) => {
                const allEntries = [...filteredServicePrices, ...filteredHardware];
                const entry = allEntries.find((p) => p.label === v);
                if (entry) {
                  onUpdate(item.id, "unit_price", entry.price);
                  if (!item.description) {
                    onUpdate(item.id, "description", entry.label);
                  }
                  if (entry.fabricEstimate && !item.notes) {
                    onUpdate(item.id, "notes", `Est. fabric: ${entry.fabricEstimate}`);
                  }
                }
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select item…" />
              </SelectTrigger>
              <SelectContent>
                {filteredServicePrices.map((p) => (
                  <SelectItem key={`svc-${p.label}`} value={p.label}>
                    {p.label} — ${p.price.toFixed(2)} / {p.unit}
                  </SelectItem>
                ))}
                {filteredHardware.length > 0 && (
                  <>
                    <SelectItem value="__divider" disabled>── Hardware & Materials ──</SelectItem>
                    {filteredHardware.map((p) => (
                      <SelectItem key={`hw-${p.label}`} value={p.label}>
                        {p.label} — ${p.price.toFixed(2)} / {p.unit}
                      </SelectItem>
                    ))}
                  </>
                )}
              </SelectContent>
            </Select>
          </div>
        )}
        <div className="space-y-2">
          <Label>Unit Price ($)</Label>
          <Input type="number" min={0} step={0.01} value={item.unit_price || ""} onChange={(e) => onUpdate(item.id, "unit_price", parseFloat(e.target.value) || 0)} />
        </div>
        <div className="space-y-2">
          <Label>Labour Cost ($)</Label>
          <Input type="number" min={0} step={0.01} value={item.labour_cost || ""} onChange={(e) => onUpdate(item.id, "labour_cost", parseFloat(e.target.value) || 0)} />
        </div>
        <div className="space-y-2">
          <Label>Item Notes</Label>
          <Input value={item.notes} onChange={(e) => onUpdate(item.id, "notes", e.target.value)} placeholder="Special instructions..." />
        </div>
        <div className="space-y-2">
          <Label>Image</Label>
          <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" ref={fileInputRef} className="hidden" onChange={handleImageUpload} />
          {item.image_url ? (
            <div className="relative h-10 flex items-center gap-2">
              <img src={item.image_url} alt={`Preview of quotation item ${index + 1}`} className="h-10 w-10 rounded object-cover border border-border" />
              <Button variant="ghost" size="icon" aria-label="Remove image" className="h-8 w-8 text-destructive" onClick={removeImage}>
                <X className="h-3 w-3" />
              </Button>
            </div>
          ) : (
            <Button
              variant="outline"
              size="sm"
              className="w-full h-10"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
            >
              {uploading ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <ImagePlus className="h-4 w-4 mr-1" />}
              {uploading ? "Uploading..." : "Add Photo"}
            </Button>
          )}
        </div>
        <div className="space-y-2">
          <Label>Line Total</Label>
          <div className="h-10 flex items-center text-sm font-bold text-foreground">
            ${getLineTotal(item).toFixed(2)}
          </div>
        </div>
      </div>
    </div>
  );
}
