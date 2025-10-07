import logo from "@/assets/transparent_logo.png";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <footer className="bg-primary/5 border-t">
      <div className="container mx-auto px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Logo and Tagline */}
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <img src={logo} alt="Capricorn Drapery" className="h-16 w-16" />
              <span className="font-display text-xl font-semibold text-primary">
                Capricorn Drapery
              </span>
            </div>
            <p className="text-sm text-muted-foreground italic mb-2">Excellence, Perfected.</p>
            <p className="text-xs text-muted-foreground">
              Master craftsmanship in luxury soft furnishings since 1988
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => scrollToSection("hero")}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection("about")}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  About
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection("craftsmanship")}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  Craftsmanship
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection("contact")}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>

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
