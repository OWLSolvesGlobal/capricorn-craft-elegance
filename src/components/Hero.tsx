import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { COMPANY_INFO } from "@/lib/constants";
import { ChevronDown } from "lucide-react";
import heroImage from "@/assets/hero-image.jpg";

const Hero = () => {
  const [scrollY, setScrollY] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (sectionRef.current) {
        const rect = sectionRef.current.getBoundingClientRect();
        if (rect.bottom > 0) {
          setScrollY(window.scrollY);
        }
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-labelledby="hero-heading"
      className="relative h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Parallax Background */}
      <div
        className="absolute inset-0 bg-cover bg-center parallax-slow"
        style={{
          backgroundImage: `url(${heroImage})`,
          transform: `translateY(${scrollY * 0.3}px) scale(1.1)`,
        }}
        role="presentation"
        aria-hidden="true"
      />

      {/* Layered gradient overlay */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            linear-gradient(180deg,
              hsl(30 15% 6% / 0.7) 0%,
              hsl(30 15% 6% / 0.3) 40%,
              hsl(30 15% 6% / 0.4) 60%,
              hsl(30 15% 6% / 0.85) 100%
            )
          `,
        }}
        aria-hidden="true"
      />

      {/* Subtle vignette */}
      <div
        className="absolute inset-0"
        style={{
          background: "radial-gradient(ellipse at center, transparent 40%, hsl(30 15% 6% / 0.5) 100%)",
        }}
        aria-hidden="true"
      />

      {/* Content */}
      <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
        {/* Decorative gold line */}
        <div
          className="gold-line w-24 mx-auto mb-8 animate-fade-up"
          aria-hidden="true"
        />

        <p
          className="text-sm md:text-lg tracking-[0.3em] uppercase mb-6 animate-fade-up font-medium"
          style={{
            animationDelay: "0.15s",
            color: "hsl(40 55% 55%)",
            letterSpacing: "0.3em",
            textShadow: "0 2px 12px hsl(30 15% 6% / 0.8)",
          }}
        >
          {COMPANY_INFO.tagline}
        </p>

        <h1
          id="hero-heading"
          className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-8 animate-fade-up leading-[1.1]"
          style={{ animationDelay: "0.3s" }}
        >
          Luxury Curtains, Blinds
          <br />
          <span className="font-light italic">&amp; Drapery</span>
          <span className="block text-2xl md:text-3xl lg:text-4xl font-light mt-4 text-white/80">
            across Barbados
          </span>
        </h1>

        {/* Gold accent rule */}
        <div
          className="gold-line-thick w-16 mx-auto mb-8 animate-fade-up"
          style={{ animationDelay: "0.45s" }}
          aria-hidden="true"
        />

        <p
          className="text-lg md:text-xl text-white/85 mb-4 font-light tracking-wide animate-fade-up"
          style={{ animationDelay: "0.5s" }}
        >
          Master Craftsmanship in Custom Soft Furnishings Since 1988
        </p>

        <p
          className="text-sm md:text-base text-white/65 mb-12 tracking-wider uppercase animate-fade-up"
          style={{ animationDelay: "0.6s" }}
        >
          Trusted by 5-Star Hotels &amp; Luxury Residences
        </p>

        <Button
          onClick={() => scrollToSection("craftsmanship")}
          size="lg"
          className="bg-transparent border border-white/30 hover:border-primary hover:bg-primary/10 text-white px-10 py-6 text-sm tracking-[0.2em] uppercase font-light transition-all duration-500 animate-fade-up"
          style={{ animationDelay: "0.7s" }}
        >
          Explore Our Craft
        </Button>
      </div>

      {/* Scroll Indicator */}
      <button
        onClick={() => scrollToSection("about")}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/40 hover:text-primary transition-all duration-500 animate-bounce rounded-full p-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-black/40"
        aria-label="Scroll to next section"
      >
        <ChevronDown size={28} strokeWidth={1} />
      </button>

      {/* Bottom fade into next section */}
      <div
        className="absolute bottom-0 left-0 right-0 h-32"
        style={{
          background: "linear-gradient(to bottom, transparent, hsl(30 15% 6%))",
        }}
        aria-hidden="true"
      />
    </section>
  );
};

export default Hero;
