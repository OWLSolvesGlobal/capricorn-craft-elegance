import logo from "@/assets/new_logo.png";
import { COMPANY_INFO } from "@/lib/constants";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <footer className="bg-muted/30 border-t border-border/30" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">Site footer</h2>

      {/* Gold accent line */}
      <div className="gold-line" />

      <div className="container mx-auto px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Logo and Tagline */}
          <div className="md:col-span-2">
            <div className="flex items-center mb-6">
              <img src={logo} alt="Capricorn Drapery" className="h-20 w-20 rounded-lg bg-white/90 p-1" />
            </div>
            <p className="font-display text-sm italic text-foreground/60 mb-3">
              {COMPANY_INFO.tagline}
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed max-w-sm">
              Bldg. 12 Wildey Industrial Park, Wildey, St. Michael, Barbados
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              Tel: +1-246-426-1558
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              info@capricorndrapery.com
            </p>
          </div>

          {/* Quick Links */}
          <nav aria-label="Footer">
            <h3 className="text-xs tracking-[0.2em] uppercase text-primary/60 font-medium mb-6">
              Navigate
            </h3>
            <ul className="space-y-3">
              {["hero", "about", "craftsmanship", "gallery", "contact"].map((section) => (
                <li key={section}>
                  <button
                    onClick={() => scrollToSection(section)}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors duration-300 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background capitalize"
                  >
                    {section === "hero" ? "Home" : section}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Services */}
          <div>
            <h3 className="text-xs tracking-[0.2em] uppercase text-primary/60 font-medium mb-6">
              Services
            </h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>Custom Curtains</li>
              <li>Luxury Blinds</li>
              <li>Upholstered Headboards</li>
              <li>Bed Skirts &amp; Cushions</li>
              <li>Lounger Pads</li>
              <li>Bespoke Upholstery</li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="gold-line mt-12 mb-8" />
        <div className="flex flex-col md:flex-row justify-between items-center text-xs text-muted-foreground">
          <p>&copy; {currentYear} Capricorn Drapery. All rights reserved.</p>
          <p className="mt-2 md:mt-0 text-muted-foreground/50">
            Master craftsmanship in luxury soft furnishings since 1988
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
