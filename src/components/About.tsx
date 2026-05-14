import { COMPANY_INFO } from "@/lib/constants";

const About = () => {
  return (
    <section id="about" className="py-24 bg-background" aria-label="About Capricorn Drapery">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <p className="font-display italic text-base md:text-lg text-primary/80 mb-4 animate-fade-up">
            {COMPANY_INFO.tagline}
          </p>
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-8 text-primary animate-fade-up">
            Barbados' Premier Drapery Company Since 1988
          </h2>
          <div className="space-y-6 text-lg text-muted-foreground leading-relaxed">
            <p className="animate-fade-up" style={{ animationDelay: "0.1s" }}>
              Since 1988, <span className="font-semibold text-foreground">Capricorn Drapery</span> has defined luxury
              soft furnishings in Barbados. Founded by husband-and-wife team Marion and Hugh Thompson in their home, the
              company was built on craftsmanship, discipline, and an uncompromising commitment to quality.
            </p>
            <p className="animate-fade-up" style={{ animationDelay: "0.2s" }}>
              Migrating from the UK, Marion brought refined dressmaking expertise, while Hugh applied strong business
              leadership to grow the workshop into a trusted name for 5-star hotels, luxury villas, and private
              residences across the island.
            </p>
            <p className="animate-fade-up" style={{ animationDelay: "0.3s" }}>
              Today, we specialize in custom curtains, blinds, headboards, cushions, upholstery, and bespoke soft
              furnishings — combining traditional craftsmanship with modern precision to deliver flawless results.
            </p>
            <p className="animate-fade-up" style={{ animationDelay: "0.3s" }}>
              At Capricorn Drapery, quality isn’t an option. It’s our standard — every time.
            </p>
          </div>
          <div
            className="mt-12 flex justify-center items-center space-x-8 animate-fade-up"
            style={{ animationDelay: "0.4s" }}
          >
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
