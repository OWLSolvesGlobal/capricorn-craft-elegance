import { Card } from "@/components/ui/card";
import curtainsImg from "@/assets/curtains.jpg";
import blindsImg from "@/assets/blinds.jpg";
import headboardsImg from "@/assets/headboards.jpg";
import bedskirtsImg from "@/assets/bedskirts.jpg";
import loungersImg from "@/assets/loungers.jpg";
import upholsteryImg from "@/assets/upholstery.jpg";

const products = [
  {
    title: "Curtains",
    description: "Floor-to-ceiling elegance with precision tailoring",
    image: curtainsImg,
  },
  {
    title: "Blinds",
    description: "Custom solutions for light and privacy",
    image: blindsImg,
  },
  {
    title: "Headboards",
    description: "Bespoke upholstered statements",
    image: headboardsImg,
  },
  {
    title: "Bed Skirts",
    description: "Impeccably tailored finishing touches",
    image: bedskirtsImg,
  },
  {
    title: "Lounger Pads",
    description: "Resort-quality comfort and durability",
    image: loungersImg,
  },
  {
    title: "Upholstery",
    description: "Custom furniture crafted to perfection",
    image: upholsteryImg,
  },
];

const Craftsmanship = () => {
  return (
    <section id="craftsmanship" className="py-24 bg-muted/30">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-4 text-primary">
            Our Craftsmanship
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Every piece is a testament to our dedication to luxury and precision
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((product, index) => (
            <Card
              key={product.title}
              className="group overflow-hidden border-none shadow-lg hover:shadow-2xl transition-all duration-500 animate-fade-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="relative h-80 overflow-hidden">
                <img
                  src={product.image}
                  alt={product.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-80 group-hover:opacity-90 transition-opacity duration-500" />
                <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                  <h3 className="font-display text-2xl font-semibold mb-2">
                    {product.title}
                  </h3>
                  <p className="text-sm text-white/90 font-light">
                    {product.description}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Craftsmanship;
