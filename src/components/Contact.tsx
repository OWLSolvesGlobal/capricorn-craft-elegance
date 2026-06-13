import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Mail, Phone, MapPin, Loader2 } from "lucide-react";

const Contact = () => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    projectType: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [botcheck, setBotcheck] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (botcheck) {
      toast({ title: "Message Sent!", description: "We'll get back to you shortly." });
      setFormData({ name: "", email: "", projectType: "", message: "" });
      return;
    }

    if (!formData.name || !formData.email || !formData.message) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const web3Response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: "f2c7fe57-3d23-4957-a2db-10558b3f0e33",
          name: formData.name,
          email: formData.email,
          subject: `New Enquiry from ${formData.name}${formData.projectType ? ` – ${formData.projectType}` : ""}`,
          message: formData.message,
          project_type: formData.projectType,
          from_name: "Capricorn Drapery Website",
          botcheck: botcheck,
        }),
      });

      if (!web3Response.ok) throw new Error("Web3Forms submission failed");

      await supabase.from("contact_submissions").insert({
        name: formData.name,
        email: formData.email,
        message: formData.message,
        project_type: formData.projectType || null,
      });

      toast({
        title: "Message Sent!",
        description: "We'll get back to you shortly.",
      });
      setFormData({ name: "", email: "", projectType: "", message: "" });
    } catch (err) {
      console.error("Contact form error:", err);
      toast({
        title: "Something went wrong",
        description: "Please try again or contact us directly.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-28 bg-muted/20">
      <div className="container mx-auto px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-20">
          <p className="text-xs tracking-[0.4em] uppercase text-primary/80 mb-6 animate-fade-up">
            Get In Touch
          </p>
          <div className="gold-line w-12 mx-auto mb-8 animate-fade-up" style={{ animationDelay: "0.1s" }} />
          <h2
            className="font-display text-3xl md:text-5xl font-bold text-foreground animate-fade-up"
            style={{ animationDelay: "0.15s" }}
          >
            Free Drapery
            <br />
            <span className="font-light italic text-foreground/80">Consultation</span>
          </h2>
          <p
            className="text-base text-muted-foreground max-w-lg mx-auto mt-6 animate-fade-up"
            style={{ animationDelay: "0.2s" }}
          >
            Ready to transform your space with custom curtains, blinds or soft furnishings?
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 max-w-5xl mx-auto">
          {/* Contact Information */}
          <div className="space-y-10 animate-fade-up">
            <div className="space-y-6">
              <div className="flex items-start space-x-5 group">
                <div className="w-10 h-10 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5 text-primary/70 group-hover:text-primary transition-colors" strokeWidth={1.5} />
                </div>
                <div>
                  <p className="text-xs tracking-[0.15em] uppercase text-primary/70 mb-1">Location</p>
                  <a
                    href="https://www.google.com/maps/place/Capricorn+Drapery/@13.0936896,-59.5883481,17z"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-foreground/70 hover:text-primary transition-colors"
                  >
                    Bldg. 12 Wildey Industrial Park,
                    <br />
                    Wildey, St. Michael, Barbados
                  </a>
                </div>
              </div>

              <div className="flex items-start space-x-5 group">
                <div className="w-10 h-10 flex items-center justify-center flex-shrink-0">
                  <Phone className="w-5 h-5 text-primary/70 group-hover:text-primary transition-colors" strokeWidth={1.5} />
                </div>
                <div>
                  <p className="text-xs tracking-[0.15em] uppercase text-primary/70 mb-1">Phone</p>
                  <p className="text-sm text-foreground/70">+1 (246) 426-1558</p>
                </div>
              </div>

              <div className="flex items-start space-x-5 group">
                <div className="w-10 h-10 flex items-center justify-center flex-shrink-0">
                  <Mail className="w-5 h-5 text-primary/70 group-hover:text-primary transition-colors" strokeWidth={1.5} />
                </div>
                <div>
                  <p className="text-xs tracking-[0.15em] uppercase text-primary/70 mb-1">Email</p>
                  <p className="text-sm text-foreground/70">info@capricorndrapery.com</p>
                </div>
              </div>
            </div>

            <div className="gold-line" />

            <div>
              <p className="text-xs tracking-[0.15em] uppercase text-primary/70 mb-4">Business Hours</p>
              <div className="space-y-2 text-sm text-foreground/60">
                <p>Monday – Friday: 8:00 AM – 5:00 PM</p>
                <p>Saturday: By Appointment</p>
                <p>Sunday: Closed</p>
              </div>
            </div>

            <div className="overflow-hidden h-52 border border-border/30">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1926.7!2d-59.5883481!3d13.0936896!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8c43f7f748b07887%3A0x1372ca078b40d057!2sCapricorn%20Drapery!5e0!3m2!1sen!2s!4v1700000000000"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Capricorn Drapery Location"
              />
            </div>
          </div>

          {/* Contact Form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-6 animate-fade-up"
            style={{ animationDelay: "0.2s" }}
          >
            <input
              type="checkbox"
              name="botcheck"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              checked={!!botcheck}
              onChange={(e) => setBotcheck(e.target.checked ? "true" : "")}
              style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
            />

            <div>
              <label htmlFor="name" className="block text-xs tracking-[0.15em] uppercase text-foreground/65 mb-3">
                Name *
              </label>
              <Input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Your name"
                required
                className="bg-transparent border-border/40 focus:border-primary/50 transition-colors"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-xs tracking-[0.15em] uppercase text-foreground/65 mb-3">
                Email *
              </label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="your@email.com"
                required
                className="bg-transparent border-border/40 focus:border-primary/50 transition-colors"
              />
            </div>

            <div>
              <label htmlFor="projectType" className="block text-xs tracking-[0.15em] uppercase text-foreground/65 mb-3">
                Project Type
              </label>
              <Input
                id="projectType"
                type="text"
                value={formData.projectType}
                onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                placeholder="e.g., Curtains, Headboards, Full Renovation"
                className="bg-transparent border-border/40 focus:border-primary/50 transition-colors"
              />
            </div>

            <div>
              <label htmlFor="message" className="block text-xs tracking-[0.15em] uppercase text-foreground/65 mb-3">
                Message *
              </label>
              <Textarea
                id="message"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Tell us about your project..."
                rows={6}
                required
                className="bg-transparent border-border/40 focus:border-primary/50 transition-colors resize-none"
              />
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full bg-transparent border border-primary/40 text-primary hover:bg-primary/10 text-xs tracking-[0.2em] uppercase font-light py-6 transition-all duration-500"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending...
                </>
              ) : (
                "Send Message"
              )}
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Contact;
