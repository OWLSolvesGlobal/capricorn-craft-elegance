import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import heroImage from "@/assets/hero-image.jpg";

const Hero = () => {
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <header id="hero" className="relative h-screen flex items-center justify-center overflow-hidden" role="banner">
      {/* Background Image */}
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${heroImage})` }}>
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-black/60" />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center px-5 max-w-5xl mx-auto">
        <h1 className="font-display text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-6 animate-fade-up">
          Luxury Curtains, Blinds & Drapery across Barbados
        </h1>
        <p
          className="text-xl md:text-2xl text-white/90 mb-4 font-light max-w-3xl mx-auto animate-fade-up"
          style={{ animationDelay: "0.2s" }}
        >
          Master Craftsmanship in Custom Soft Furnishings Since 1988
        </p>
        <p
          className="text-base md:text-lg text-white/80 mb-10 font-light animate-fade-up"
          style={{ animationDelay: "0.3s" }}
        >
          Trusted by 5-Star Hotels &amp; Luxury Residences
        </p>
        <Button
          onClick={() => scrollToSection("craftsmanship")}
          size="lg"
          className="bg-primary hover:bg-primary/90 text-white px-8 py-6 text-lg font-medium animate-fade-up"
          style={{ animationDelay: "0.4s" }}
        >
          Explore Our Craft
        </Button>
      </div>

      {/* Scroll Indicator */}
      <button
        onClick={() => scrollToSection("about")}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/80 hover:text-white transition-colors animate-bounce"
        aria-label="Scroll to next section"
      >
        <ChevronDown size={32} />
      </button>
    </header>
  );
};

export default Hero;
