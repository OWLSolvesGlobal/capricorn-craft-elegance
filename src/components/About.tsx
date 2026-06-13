import { COMPANY_INFO } from "@/lib/constants";

const About = () => {
  return (
    <section id="about" className="py-28 bg-background" aria-label="About Capricorn Drapery">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Section label */}
          <div className="text-center mb-16">
            <p className="text-xs tracking-[0.4em] uppercase text-primary/80 mb-6 animate-fade-up">
              Our Heritage
            </p>
            <div className="gold-line w-12 mx-auto mb-8 animate-fade-up" style={{ animationDelay: "0.1s" }} />
            <p className="font-display italic text-base md:text-lg text-primary/85 mb-6 animate-fade-up" style={{ animationDelay: "0.15s" }}>
              {COMPANY_INFO.tagline}
            </p>
            <h2
              className="font-display text-3xl md:text-5xl lg:text-6xl font-bold mb-4 animate-fade-up leading-[1.15]"
              style={{ animationDelay: "0.2s" }}
            >
              <span className="text-foreground">Barbados' Premier</span>
              <br />
              <span className="gold-text-gradient">Drapery Company</span>
              <br />
              <span className="text-foreground/75 text-2xl md:text-3xl font-light">Since 1988</span>
            </h2>
          </div>

          {/* Story paragraphs */}
          <div className="space-y-8 text-base md:text-lg text-muted-foreground leading-[1.8] max-w-3xl mx-auto">
            <p className="animate-fade-up" style={{ animationDelay: "0.3s" }}>
              Since 1988, <span className="font-medium text-foreground">Capricorn Drapery</span> has
              defined luxury soft furnishings in Barbados. Founded by husband-and-wife team Marion and
              Hugh Thompson in their home, the company was built on craftsmanship, discipline, and an
              uncompromising commitment to quality.
            </p>
            <p className="animate-fade-up" style={{ animationDelay: "0.4s" }}>
              Migrating from the UK, Marion brought refined dressmaking expertise, while Hugh applied
              strong business leadership to grow the workshop into a trusted name for 5-star hotels,
              luxury villas, and private residences across the island.
            </p>
            <p className="animate-fade-up" style={{ animationDelay: "0.5s" }}>
              Today, we specialize in custom curtains, blinds, headboards, cushions, upholstery, and
              bespoke soft furnishings — combining traditional craftsmanship with modern precision to
              deliver flawless results.
            </p>
          </div>

          {/* Pull quote */}
          <div
            className="my-16 py-10 border-t border-b border-primary/15 text-center animate-fade-up"
            style={{ animationDelay: "0.6s" }}
          >
            <p className="font-display text-xl md:text-2xl italic text-foreground/80 leading-relaxed">
              "Quality isn't an option. It's our standard — every time."
            </p>
          </div>

          {/* Stats */}
          <div
            className="flex justify-center items-center space-x-12 md:space-x-16 animate-fade-up"
            style={{ animationDelay: "0.7s" }}
          >
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-display font-bold gold-text-gradient">35+</div>
              <div className="text-[11px] tracking-[0.2em] uppercase text-muted-foreground/90 mt-2">
                Years of Excellence
              </div>
            </div>
            <div className="h-10 w-px bg-border" />
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-display font-bold gold-text-gradient">100+</div>
              <div className="text-[11px] tracking-[0.2em] uppercase text-muted-foreground/90 mt-2">
                Luxury Projects
              </div>
            </div>
            <div className="h-10 w-px bg-border" />
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-display font-bold gold-text-gradient">5-Star</div>
              <div className="text-[11px] tracking-[0.2em] uppercase text-muted-foreground/90 mt-2">
                Hotel Standard
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
