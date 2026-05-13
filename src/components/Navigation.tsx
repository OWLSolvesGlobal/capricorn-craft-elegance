import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/new_logo.png";

const Navigation = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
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
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? "bg-background/95 backdrop-blur-md shadow-sm" : "bg-transparent"
      }`}
    >
      <div className="container mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <button
            onClick={() => scrollToSection("hero")}
            className="flex items-center space-x-3 transition-transform hover:scale-105"
          >
            <img src={logo} alt="Capricorn Drapery" className="h-28 w-28 rounded-lg bg-white/90 p-1" />
          </button>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <button
              onClick={() => scrollToSection("about")}
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              About
            </button>
            <button
              onClick={() => scrollToSection("craftsmanship")}
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              Craftsmanship
            </button>
            <button
              onClick={() => scrollToSection("testimonials")}
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              Testimonials
            </button>
            <button
              onClick={() => scrollToSection("gallery")}
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              Gallery
            </button>
            <Button
              onClick={() => scrollToSection("contact")}
              variant="default"
              className="bg-primary hover:bg-primary/90"
            >
              Contact Us
            </Button>
            <Button
              onClick={() => window.location.href = "/login"}
              variant="outline"
            >
              Login
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 animate-fade-in">
            <div className="flex flex-col space-y-4">
              <button
                onClick={() => scrollToSection("about")}
                className="text-sm font-medium text-left py-2 hover:text-primary transition-colors"
              >
                About
              </button>
              <button
                onClick={() => scrollToSection("craftsmanship")}
                className="text-sm font-medium text-left py-2 hover:text-primary transition-colors"
              >
                Craftsmanship
              </button>
              <button
                onClick={() => scrollToSection("testimonials")}
                className="text-sm font-medium text-left py-2 hover:text-primary transition-colors"
              >
                Testimonials
              </button>
              <button
                onClick={() => scrollToSection("gallery")}
                className="text-sm font-medium text-left py-2 hover:text-primary transition-colors"
              >
                Gallery
              </button>
              <Button
                onClick={() => scrollToSection("contact")}
                variant="default"
                className="bg-primary hover:bg-primary/90 w-full"
              >
                Contact Us
              </Button>
              <Button
                onClick={() => window.location.href = "/login"}
                variant="outline"
                className="w-full"
              >
                Login
              </Button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
