import { Card, CardContent } from "@/components/ui/card";
import { Quote } from "lucide-react";

const testimonials = [
  {
    quote: "Capricorn Drapery delivers unmatched luxury and precision every time.",
    client: "Sandy Lane Hotel",
    title: "5-Star Resort",
  },
  {
    quote: "Their attention to detail is extraordinary — a partner in perfection.",
    client: "Dwellings Furniture",
    title: "Luxury Furnishings",
  },
  {
    quote: "Flawless craftsmanship and timeless elegance in every piece.",
    client: "Marriot Group",
    title: "Luxury Hotel Group",
  },
];

const Testimonials = () => {
  return (
    <section id="testimonials" className="py-24 bg-muted/30">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-4 text-primary">
            What 5-Star Hotels Say About Our Drapery
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Trusted by Barbados' most prestigious hotels and luxury establishments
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
