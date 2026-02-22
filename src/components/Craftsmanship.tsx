import { Card } from "@/components/ui/card";
import curtainsImg from "@/assets/curtains.jpg";
import blindsImg from "@/assets/blinds.jpg";
import headboardsImg from "@/assets/headboards.jpg";
import bedskirtsImg from "@/assets/bedskirts.jpg";
import loungersImg from "@/assets/loungers.jpg";
import upholsteryImg from "@/assets/upholstery.jpg";

const products = [
  {
    title: "Luxury Curtains",
    description: "Custom floor-to-ceiling curtains with precision tailoring for hotels and residences in Barbados",
    image: curtainsImg,
    alt: "Custom luxury curtains by Capricorn Drapery Barbados",
  },
  {
    title: "Custom Blinds",
    description: "Bespoke window blinds and treatments for light control and privacy in Caribbean homes",
    image: blindsImg,
    alt: "Custom window blinds and treatments by Capricorn Drapery",
  },
  {
    title: "Upholstered Headboards",
    description: "Handcrafted bespoke headboards upholstered in premium fabrics for luxury bedrooms",
    image: headboardsImg,
    alt: "Bespoke upholstered headboards crafted in Barbados",
  },
  {
    title: "Bed Skirts",
    description: "Impeccably tailored bed skirts and valances for a polished hotel-quality finish",
    image: bedskirtsImg,
    alt: "Tailored luxury bed skirts by Capricorn Drapery",
  },
  {
    title: "Lounger Pads",
    description: "Resort-quality outdoor lounger pads and cushions built for Caribbean durability",
    image: loungersImg,
    alt: "Resort lounger pads and outdoor cushions for Caribbean hotels",
  },
  {
    title: "Bespoke Upholstery",
    description: "Custom furniture upholstery crafted to perfection with premium materials",
    image: upholsteryImg,
    alt: "Custom bespoke upholstery services in Barbados",
  },
];

const Craftsmanship = () => {
  return (
    <section id="craftsmanship" className="py-24 bg-muted/30">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-4 text-primary">
            Custom Drapery &amp; Soft Furnishing Services
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Luxury curtains, blinds, headboards &amp; upholstery crafted with precision in Barbados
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
                  alt={product.alt}
                  loading="lazy"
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
