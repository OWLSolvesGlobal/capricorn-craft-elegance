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
    <section id="testimonials" className="py-28 bg-muted/20">
      <div className="container mx-auto px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-20">
          <p className="text-xs tracking-[0.4em] uppercase text-primary/80 mb-6 animate-fade-up">
            Trusted Partners
          </p>
          <div className="gold-line w-12 mx-auto mb-8 animate-fade-up" style={{ animationDelay: "0.1s" }} />
          <h2
            className="font-display text-3xl md:text-5xl font-bold text-foreground animate-fade-up"
            style={{ animationDelay: "0.15s" }}
          >
            Trusted Across
            <br />
            <span className="font-light italic text-foreground/80">Barbados' Hospitality Sector</span>
          </h2>
        </div>

        {/* Testimonial cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <div
              key={testimonial.client}
              className="relative p-8 md:p-10 animate-fade-up group"
              style={{ animationDelay: `${0.2 + index * 0.1}s` }}
            >
              {/* Decorative quote mark */}
              <div
                className="font-display text-6xl text-primary/10 absolute top-4 left-6 leading-none select-none"
                aria-hidden="true"
              >
                "
              </div>

              <div className="relative">
                <p className="text-base text-foreground/90 italic leading-[1.9] mb-8 font-light">
                  "{testimonial.quote}"
                </p>

                <div className="gold-line w-8 mb-5" />

                <p className="text-sm font-medium text-foreground tracking-wide">
                  {testimonial.client}
                </p>
                <p className="text-xs text-muted-foreground mt-1 tracking-wider uppercase">
                  {testimonial.title}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
