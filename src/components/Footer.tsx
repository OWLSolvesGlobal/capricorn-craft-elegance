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
    <footer className="bg-primary/5 border-t" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">Site footer</h2>
      <div className="container mx-auto px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Logo and Tagline */}
          <div>
            <div className="flex items-center mb-4">
              <img src={logo} alt="Capricorn Drapery" className="h-28 w-28 rounded-lg bg-white/90 p-1" />
            </div>
            <p className="text-sm text-foreground italic mb-2">{COMPANY_INFO.tagline}</p>
            <p className="text-xs text-muted-foreground">
              Bldg. 12 Wildey Industrial Park, Wildey, St. Michael, Barbados
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Master craftsmanship in luxury soft furnishings since 1988
            </p>
          </div>

          {/* Quick Links */}
          <nav aria-label="Footer">
            <h3 className="font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => scrollToSection("hero")}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection("about")}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  About
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection("craftsmanship")}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  Craftsmanship
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection("contact")}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  Contact
                </button>
              </li>
            </ul>
          </nav>

          {/* Services */}
          <div>
            <h3 className="font-semibold mb-4">Services</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Custom Curtains</li>
              <li>Luxury Blinds</li>
              <li>Upholstered Headboards</li>
              <li>Bed Skirts & Cushions</li>
              <li>Lounger Pads</li>
              <li>Bespoke Upholstery</li>
            </ul>
          </div>
        </div>

        <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {currentYear} Capricorn Drapery. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
