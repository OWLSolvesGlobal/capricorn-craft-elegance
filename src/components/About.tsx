const About = () => {
  return (
    <section id="about" className="py-24 bg-background" aria-label="About Capricorn Drapery">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-8 text-primary animate-fade-up">
            Barbados' Premier Drapery Company Since 1988
          </h2>
          <div className="space-y-6 text-lg text-muted-foreground leading-relaxed">
            <p className="animate-fade-up" style={{ animationDelay: "0.1s" }}>
              Since 1988, <span className="font-semibold text-foreground">Capricorn Drapery</span> has been synonymous with excellence in luxury soft furnishings across Barbados. What began as a family vision has evolved into an industry-leading workshop, trusted by the island's most prestigious 5-star hotels and luxury residences.
            </p>
            <p className="animate-fade-up" style={{ animationDelay: "0.2s" }}>
              Our commitment to perfection is reflected in every curtain, blind, headboard, bed skirt, cushion, and lounger pad we craft. We combine time-honored techniques with cutting-edge automation and AI-driven precision, ensuring that each piece meets the highest standards of quality and sophistication.
            </p>
            <p className="animate-fade-up" style={{ animationDelay: "0.3s" }}>
              At Capricorn Drapery, we don't just create soft furnishings — we craft experiences of timeless elegance that transform spaces into sanctuaries of luxury.
            </p>
          </div>
          <div className="mt-12 flex justify-center items-center space-x-8 animate-fade-up" style={{ animationDelay: "0.4s" }}>
            <div className="text-center">
              <div className="text-4xl font-display font-bold text-primary">35+</div>
              <div className="text-sm text-muted-foreground mt-1">Years of Excellence</div>
            </div>
            <div className="h-12 w-px bg-border" />
            <div className="text-center">
              <div className="text-4xl font-display font-bold text-primary">100+</div>
              <div className="text-sm text-muted-foreground mt-1">Luxury Projects</div>
            </div>
            <div className="h-12 w-px bg-border" />
            <div className="text-center">
              <div className="text-4xl font-display font-bold text-primary">5★</div>
              <div className="text-sm text-muted-foreground mt-1">Hotel Standard</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
