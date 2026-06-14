import { useState } from "react";
import { X } from "lucide-react";
import curtainsImg from "@/assets/curtains.jpg";
import blindsImg from "@/assets/blinds.jpg";
import headboardsImg from "@/assets/headboards.jpg";
import bedskirtsImg from "@/assets/bedskirts.jpg";
import loungersImg from "@/assets/loungers.jpg";
import upholsteryImg from "@/assets/upholstery.jpg";
import caneChairImg from "@/assets/cane-chair-blue.jpg";
import chairsComparisonImg from "@/assets/chairs-comparison.jpg";
import luxuryBathroomImg from "@/assets/luxury-bathroom.jpg";

const galleryImages = [
  { src: caneChairImg, alt: "Luxury marble bathroom with vaulted wood ceiling, dual rain showers, freestanding bathtub, and custom roman blinds by Capricorn Drapery Barbados", label: "Luxury Bathroom" },
  { src: curtainsImg, alt: "Floor-length champagne satin curtains with sheer voile backing in a luxury hotel suite by Capricorn Drapery Barbados", label: "Curtains" },
  { src: luxuryBathroomImg, alt: "Before and after: bergère cane chair reupholstered in teal blue herringbone and cream herringbone fabric by Capricorn Drapery", label: "Cane Chair Reupholstery" },
  { src: chairsComparisonImg, alt: "Hand-upholstered bergère cane chair with dark wood frame and teal blue herringbone fabric on brass casters by Capricorn Drapery", label: "Cane Chair Upholstery" },
  { src: blindsImg, alt: "Woven roman blinds in natural tones fitted to a large window in a modern living room by Capricorn Drapery Barbados", label: "Roman Blinds" },
  { src: headboardsImg, alt: "Diamond-tufted upholstered headboard in golden champagne fabric with decorative cushions in a luxury hotel bedroom by Capricorn Drapery", label: "Headboards" },
  { src: loungersImg, alt: "Custom poolside daybed with fitted cushion pads and scatter pillows at a Caribbean beachfront resort by Capricorn Drapery Barbados", label: "Lounger Pads" },
  { src: bedskirtsImg, alt: "Tailored ivory bed skirt with gathered pleats on a luxury hotel bed with crisp white linen by Capricorn Drapery Barbados", label: "Bed Skirts" },
  { src: upholsteryImg, alt: "Luxury sitting room with bespoke upholstered armchairs and ottoman in champagne fabric, dark wood panelling, and full-length drapes by Capricorn Drapery", label: "Bespoke Upholstery" },
];

const Gallery = () => {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  return (
    <section id="gallery" className="py-28 bg-background">
      <div className="container mx-auto px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-20">
          <p className="text-xs tracking-[0.4em] uppercase text-primary/80 mb-6 animate-fade-up">
            Our Work
          </p>
          <div className="gold-line w-12 mx-auto mb-8 animate-fade-up" style={{ animationDelay: "0.1s" }} />
          <h2
            className="font-display text-3xl md:text-5xl font-bold text-foreground animate-fade-up"
            style={{ animationDelay: "0.15s" }}
          >
            Luxury Drapery
            <br />
            <span className="font-light italic text-foreground/80">Portfolio</span>
          </h2>
        </div>

        {/* Masonry-style grid */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
          {galleryImages.map((image, index) => {
            const isLarge = index === 0 || index === 3 || index === 6;
            return (
              <button
                key={image.alt}
                className={`relative overflow-hidden group animate-fade-up cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isLarge ? "row-span-2 aspect-[3/4]" : "aspect-square"
                }`}
                style={{ animationDelay: `${0.1 + index * 0.06}s` }}
                onClick={() => setLightboxIndex(index)}
                aria-label={`View ${image.label} — ${image.alt}`}
              >
                <img
                  src={image.src}
                  alt={image.alt}
                  loading="lazy"
                  className="w-full h-full object-cover transition-all duration-[800ms] group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-500" />

                {/* Hover label */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500">
                  <span className="text-xs tracking-[0.3em] uppercase text-white font-light border border-white/40 px-5 py-2">
                    {image.label}
                  </span>
                </div>

                {/* Gold corner accent */}
                <div className="absolute top-3 left-3 w-6 h-6 border-t border-l border-primary/0 group-hover:border-primary/50 transition-all duration-500" />
                <div className="absolute bottom-3 right-3 w-6 h-6 border-b border-r border-primary/0 group-hover:border-primary/50 transition-all duration-500" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4 md:p-8 animate-fade-in"
          onClick={() => setLightboxIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Viewing ${galleryImages[lightboxIndex].label}`}
        >
          <button
            onClick={() => setLightboxIndex(null)}
            className="absolute top-6 right-6 text-white/60 hover:text-white transition-colors z-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label="Close lightbox"
          >
            <X size={24} strokeWidth={1} />
          </button>

          <img
            src={galleryImages[lightboxIndex].src}
            alt={galleryImages[lightboxIndex].alt}
            className="max-w-full max-h-[85vh] object-contain"
            onClick={(e) => e.stopPropagation()}
          />

          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-center">
            <p className="text-xs tracking-[0.3em] uppercase text-white/60">
              {galleryImages[lightboxIndex].label}
            </p>
          </div>

          {/* Navigation dots */}
          <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex space-x-3">
            {galleryImages.map((_, idx) => (
              <button
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex(idx);
                }}
                className={`w-2 h-2 rounded-full transition-all duration-300 focus:outline-none ${
                  idx === lightboxIndex ? "bg-primary w-6" : "bg-white/30 hover:bg-white/60"
                }`}
                aria-label={`View ${galleryImages[idx].label}, image ${idx + 1} of ${galleryImages.length}`}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export default Gallery;
