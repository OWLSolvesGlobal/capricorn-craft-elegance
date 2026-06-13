import curtainsImg from "@/assets/curtains.jpg";
import blindsImg from "@/assets/blinds.jpg";
import headboardsImg from "@/assets/headboards.jpg";
import bedskirtsImg from "@/assets/bedskirts.jpg";
import loungersImg from "@/assets/loungers.jpg";
import upholsteryImg from "@/assets/upholstery.jpg";

const products = [
  {
    title: "Luxury Curtains",
    description: "Custom floor-to-ceiling curtains with precision tailoring for hotels and residences",
    image: curtainsImg,
    alt: "Custom luxury curtains by Capricorn Drapery Barbados",
  },
  {
    title: "Custom Blinds",
    description: "Bespoke window blinds and treatments for light control and privacy",
    image: blindsImg,
    alt: "Custom window blinds and treatments by Capricorn Drapery",
  },
  {
    title: "Upholstered Headboards",
    description: "Handcrafted bespoke headboards upholstered in premium fabrics",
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
    <section id="craftsmanship" className="py-28 bg-muted/20">
      <div className="container mx-auto px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-20">
          <p className="text-xs tracking-[0.4em] uppercase text-primary/80 mb-6 animate-fade-up">
            What We Create
          </p>
          <div className="gold-line w-12 mx-auto mb-8 animate-fade-up" style={{ animationDelay: "0.1s" }} />
          <h2
            className="font-display text-3xl md:text-5xl font-bold mb-6 text-foreground animate-fade-up"
            style={{ animationDelay: "0.15s" }}
          >
            Custom Drapery &amp;
            <br />
            <span className="font-light italic text-foreground/80">Soft Furnishing Services</span>
          </h2>
          <p
            className="text-base text-muted-foreground max-w-xl mx-auto animate-fade-up"
            style={{ animationDelay: "0.2s" }}
          >
            Luxury curtains, blinds, headboards &amp; upholstery crafted with precision in Barbados
          </p>
        </div>

        {/* Product grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((product, index) => (
            <div
              key={product.title}
              className="group relative overflow-hidden animate-fade-up cursor-default"
              style={{ animationDelay: `${0.1 + index * 0.08}s` }}
            >
              <div className="relative aspect-[4/5] overflow-hidden">
                <img
                  src={product.image}
                  alt={product.alt}
                  loading="lazy"
                  className="w-full h-full object-cover transition-all duration-[800ms] group-hover:scale-105"
                />
                {/* Default gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent transition-all duration-500" />

                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-500" />

                {/* Gold border accent on hover */}
                <div className="absolute inset-0 border border-primary/0 group-hover:border-primary/30 transition-all duration-500 m-3" />

                {/* Content */}
                <div className="absolute bottom-0 left-0 right-0 p-7">
                  <div className="gold-line w-8 mb-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <h3 className="font-display text-xl font-semibold text-white mb-2 tracking-wide">
                    {product.title}
                  </h3>
                  <p className="text-sm text-white/70 font-light leading-relaxed opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-500">
                    {product.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Craftsmanship;
