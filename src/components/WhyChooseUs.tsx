import { Award, Sparkles, TrendingUp } from "lucide-react";

const features = [
  {
    icon: Award,
    title: "Master Craftsmanship",
    description: "Over 35 years of perfecting the art of luxury soft furnishings with meticulous attention to every detail.",
  },
  {
    icon: Sparkles,
    title: "Uncompromising Luxury",
    description: "Premium materials and bespoke designs that transform spaces into statements of elegance and sophistication.",
  },
  {
    icon: TrendingUp,
    title: "Innovation & Precision",
    description: "Blending traditional techniques with cutting-edge automation for unmatched quality and efficiency.",
  },
];

const WhyChooseUs = () => {
  return (
    <section className="py-28 bg-background relative overflow-hidden">
      {/* Subtle background texture */}
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, hsl(40 55% 50%) 1px, transparent 0)`,
          backgroundSize: "40px 40px",
        }}
        aria-hidden="true"
      />

      <div className="container mx-auto px-6 lg:px-8 relative z-10">
        {/* Section header */}
        <div className="text-center mb-20">
          <p className="text-xs tracking-[0.4em] uppercase text-primary/60 mb-6 animate-fade-up">
            Why Capricorn
          </p>
          <div className="gold-line w-12 mx-auto mb-8 animate-fade-up" style={{ animationDelay: "0.1s" }} />
          <h2
            className="font-display text-3xl md:text-5xl font-bold text-foreground animate-fade-up"
            style={{ animationDelay: "0.15s" }}
          >
            Why Choose
            <br />
            <span className="font-light italic text-foreground/70">Capricorn Drapery</span>
          </h2>
        </div>

        {/* Feature cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-px max-w-5xl mx-auto bg-border/30">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="bg-background p-10 md:p-12 text-center group animate-fade-up hover:bg-muted/30 transition-colors duration-500"
                style={{ animationDelay: `${0.2 + index * 0.1}s` }}
              >
                <div className="inline-flex items-center justify-center w-14 h-14 mb-8">
                  <Icon
                    className="w-7 h-7 text-primary/60 group-hover:text-primary transition-colors duration-500"
                    strokeWidth={1.5}
                  />
                </div>
                <h3 className="font-display text-lg font-semibold mb-4 tracking-wide">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
