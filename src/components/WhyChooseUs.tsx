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
    description: "Blending traditional techniques with cutting-edge automation and AI for unmatched quality and efficiency.",
  },
];

const WhyChooseUs = () => {
  return (
    <section className="py-24 bg-background">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-4 text-primary">
            Why Choose Capricorn Drapery
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Barbados' most trusted luxury drapery and soft furnishings company
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 max-w-6xl mx-auto">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="text-center animate-fade-up"
                style={{ animationDelay: `${index * 0.15}s` }}
              >
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-6">
                  <Icon className="w-10 h-10 text-primary" />
                </div>
                <h3 className="font-display text-2xl font-semibold mb-4">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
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
