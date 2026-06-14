import { Helmet } from "react-helmet-async";
import Navigation from "@/components/Navigation";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Craftsmanship from "@/components/Craftsmanship";
import WhyChooseUs from "@/components/WhyChooseUs";
import Testimonials from "@/components/Testimonials";
import Gallery from "@/components/Gallery";
import VideoShowcase from "@/components/VideoShowcase";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen" itemScope itemType="https://schema.org/LocalBusiness">
      <Helmet>
        <title>Capricorn Drapery | Luxury Curtains & Blinds Barbados</title>
        <meta name="description" content="Barbados' leading drapery company since 1988. Custom curtains, blinds, headboards & soft furnishings for 5-star hotels and homes." />
        <link rel="canonical" href="https://capricorndrapery.com/" />
        <meta property="og:title" content="Luxury Curtains, Blinds & Drapery | Capricorn Drapery Barbados" />
        <meta property="og:description" content="Barbados' premier drapery company. Custom luxury curtains, blinds, headboards & soft furnishings for 5-star hotels and residences since 1988." />
        <meta property="og:url" content="https://capricorndrapery.com/" />
        <meta property="og:type" content="website" />
      </Helmet>
      <meta itemProp="name" content="Capricorn Drapery" />
      <meta itemProp="telephone" content="+1-246-426-1558" />
      <meta itemProp="email" content="info@capricorndrapery.com" />
      <Navigation />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground focus:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        Skip to main content
      </a>
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <About />
        <Craftsmanship />
        <WhyChooseUs />
        <Testimonials />
        <Gallery />
        <VideoShowcase />
        <Contact />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
