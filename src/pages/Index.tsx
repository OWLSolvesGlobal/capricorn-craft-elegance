import Navigation from "@/components/Navigation";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Craftsmanship from "@/components/Craftsmanship";
import WhyChooseUs from "@/components/WhyChooseUs";
import Testimonials from "@/components/Testimonials";
import Gallery from "@/components/Gallery";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen" itemScope itemType="https://schema.org/LocalBusiness">
      <meta itemProp="name" content="Capricorn Drapery" />
      <meta itemProp="telephone" content="+1-246-426-1558" />
      <meta itemProp="email" content="info@capricorndrapery.com" />
      <Navigation />
      <main>
        <Hero />
        <About />
        <Craftsmanship />
        <WhyChooseUs />
        <Testimonials />
        <Gallery />
        <Contact />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
