import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import logo from "@/assets/new_logo.png";

const navLinks = [
  { label: "About", target: "about" },
  { label: "Craftsmanship", target: "craftsmanship" },
  { label: "Testimonials", target: "testimonials" },
  { label: "Gallery", target: "gallery" },
];

const Navigation = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 80);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <nav
      aria-label="Primary"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled
          ? "bg-background/95 backdrop-blur-md shadow-lg shadow-black/10"
          : "bg-transparent"
      }`}
    >
      {/* Gold accent line at top */}
      <div
        className={`h-[1px] transition-opacity duration-500 ${
          isScrolled ? "opacity-100" : "opacity-0"
        }`}
        style={{
          background: "linear-gradient(90deg, transparent, hsl(40 55% 50% / 0.4), transparent)",
        }}
      />

      <div className="container mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <button
            onClick={() => scrollToSection("hero")}
            aria-label="Capricorn Drapery — back to top"
            className="flex items-center space-x-3 rounded-lg transition-all duration-300 hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <img
              src={logo}
              alt=""
              className={`rounded-lg bg-white/90 p-1 transition-all duration-500 ${
                isScrolled ? "h-14 w-14" : "h-20 w-20"
              }`}
            />
          </button>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => (
              <button
                key={link.target}
                onClick={() => scrollToSection(link.target)}
                className="text-xs tracking-[0.15em] uppercase font-light px-4 py-2 text-foreground/70 hover:text-primary transition-colors duration-300 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {link.label}
              </button>
            ))}

            <div className="h-4 w-px bg-border mx-2" />

            <button
              onClick={() => scrollToSection("contact")}
              className="text-xs tracking-[0.15em] uppercase font-light px-5 py-2 border border-primary/40 text-primary hover:bg-primary/10 transition-all duration-300 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Contact Us
            </button>

            <button
              onClick={() => window.location.href = "/login"}
              className="text-xs tracking-[0.15em] uppercase font-light px-5 py-2 text-foreground/50 hover:text-foreground transition-colors duration-300 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ml-1"
            >
              Login
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-md text-foreground/70 hover:text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
          >
            {isMobileMenuOpen ? (
              <X size={20} strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Menu size={20} strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div
            id="mobile-menu"
            className="md:hidden py-6 border-t border-border/30 animate-fade-in"
          >
            <div className="flex flex-col space-y-1">
              {navLinks.map((link) => (
                <button
                  key={link.target}
                  onClick={() => scrollToSection(link.target)}
                  className="text-xs tracking-[0.15em] uppercase font-light text-left py-3 px-2 text-foreground/70 hover:text-primary transition-colors rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  {link.label}
                </button>
              ))}

              <div className="gold-line my-4" />

              <button
                onClick={() => scrollToSection("contact")}
                className="text-xs tracking-[0.15em] uppercase font-light text-left py-3 px-2 text-primary hover:text-primary/80 transition-colors rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Contact Us
              </button>
              <button
                onClick={() => window.location.href = "/login"}
                className="text-xs tracking-[0.15em] uppercase font-light text-left py-3 px-2 text-foreground/50 hover:text-foreground transition-colors rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Staff Login
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
