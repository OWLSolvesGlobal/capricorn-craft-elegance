import { Card, CardContent } from "@/components/ui/card";
import { Quote } from "lucide-react";

const testimonials = [
  {
    quote:
      "Decades of experience crafting bespoke drapery for Barbados' most discerning hotels and homes.",
    client: "5-Star Resort Partner",
    title: "West Coast, Barbados",
  },
  {
    quote:
      "A trusted partner for luxury soft furnishings, from concept through installation.",
    client: "Luxury Furnishings Retailer",
    title: "Barbados",
  },
  {
    quote:
      "Flawless craftsmanship and timeless elegance in every piece we deliver.",
    client: "Hospitality Group",
    title: "Caribbean Region",
  },
];

const Testimonials = () => {
  return (
    <section id="testimonials" className="py-24 bg-muted/30">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-4 text-primary">
            Trusted Across Barbados' Hospitality Sector
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Working with leading hotels, resorts and luxury residences across the island.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <Card
              key={testimonial.client}
              className="border-none shadow-lg hover:shadow-xl transition-shadow duration-300 animate-fade-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <CardContent className="p-8">
                <Quote className="w-10 h-10 text-primary/20 mb-4" />
                <p className="text-lg italic text-foreground mb-6 leading-relaxed">
                  "{testimonial.quote}"
                </p>
                <div className="border-t pt-4">
                  <p className="font-semibold text-foreground">{testimonial.client}</p>
                  <p className="text-sm text-muted-foreground">{testimonial.title}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
