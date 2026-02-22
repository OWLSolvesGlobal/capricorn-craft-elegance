import curtainsImg from "@/assets/curtains.jpg";
import blindsImg from "@/assets/blinds.jpg";
import headboardsImg from "@/assets/headboards.jpg";
import bedskirtsImg from "@/assets/bedskirts.jpg";
import loungersImg from "@/assets/loungers.jpg";
import upholsteryImg from "@/assets/upholstery.jpg";

const galleryImages = [
  { src: curtainsImg, alt: "Luxury custom curtains installed in Barbados hotel by Capricorn Drapery" },
  { src: blindsImg, alt: "Custom window blinds and treatments by Capricorn Drapery Barbados" },
  { src: headboardsImg, alt: "Bespoke upholstered headboard crafted by Capricorn Drapery" },
  { src: bedskirtsImg, alt: "Elegant tailored bed skirts for luxury Barbados residences" },
  { src: loungersImg, alt: "Resort-quality lounger pads for Caribbean hotels and resorts" },
  { src: upholsteryImg, alt: "Premium bespoke upholstery services by Capricorn Drapery Barbados" },
];

const Gallery = () => {
  return (
    <section id="gallery" className="py-24 bg-background">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-4 text-primary">
            Our Luxury Drapery Portfolio
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            A showcase of custom curtains, blinds &amp; soft furnishings crafted in Barbados
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {galleryImages.map((image, index) => (
            <div
              key={image.alt}
              className="relative h-80 overflow-hidden rounded-lg shadow-lg group animate-fade-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <img
                src={image.src}
                alt={image.alt}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Gallery;
