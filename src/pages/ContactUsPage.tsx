import React, { useState } from "react";
import SEOHead from "../components/seo/SEOHead";
import { ArrowRight, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Reveal } from "../components/motion";
import PageHero from "../components/layout/PageHero";
import { breadcrumbSchema } from "@/lib/schema";

const crumbs = [
  { name: "Inicio", url: "/" },
  { name: "Contacto", url: "/contact" },
];

const ContactUsPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    // Simulate async submission
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
    }, 1800);
  };

  return (
    <>
      <SEOHead
        title="Contacto · Veintiuno"
        description="Hablemos. Escribinos para sumarte a la cruzada bitcoiner, proponer una comunidad o coordinar un meetup en Latinoamérica."
        keywords={["contacto", "veintiuno", "bitcoin", "tarjetas", "comunidad", "soporte"]}
        url="/contact"
        type="website"
        jsonLd={[breadcrumbSchema(crumbs)]}
      />

      <PageHero
        crumbs={crumbs}
        badge="Contacto"
        title="Hablemos"
        subtitle="Por favor completá la siguiente información para que podamos chatear."
      />

      <section className="bg-gray-50 py-16 md:py-24">
        <div className="wrap grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          {/* Contact form */}
          <Reveal>
            <div className="card p-6 md:p-8">
              {!isSuccess ? (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <h2 className="text-2xl font-black tracking-tight text-ink-800">Escribinos</h2>
                  <div>
                    <Label htmlFor="name">Nombre</Label>
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Tu nombre"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="email">E-mail</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="ejemplo@gmail.com"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="message">Mensaje</Label>
                    <Textarea
                      id="message"
                      name="message"
                      placeholder="Contanos en qué andás"
                      value={formData.message}
                      onChange={handleInputChange}
                      rows={6}
                      className="resize-none"
                      required
                    />
                  </div>

                  <button type="submit" className="btn btn-md btn-primary w-full" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-ink-800/70 border-t-transparent" />
                        Enviando...
                      </>
                    ) : (
                      <>
                        Enviar mensaje <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <div className="space-y-4" role="status">
                  <span className="chip chip-teal">
                    <Check className="h-4 w-4" /> Enviado
                  </span>
                  <h2 className="text-2xl font-black tracking-tight text-ink-800 md:text-3xl">¡Gracias por contactarnos!</h2>
                  <p className="text-gray-700">Recibimos tu mensaje y te responderemos lo antes posible.</p>
                  <p className="text-sm text-gray-600">Si necesitás enviar otro mensaje, actualizá la página.</p>
                </div>
              )}
            </div>
          </Reveal>

          {/* Promotional image */}
          <Reveal direction="left" delay={0.15}>
            <img
              src="/images/layout-images/contact.png"
              alt="Veintiuno.lat Cards Collection"
              decoding="async"
              className="mx-auto h-auto w-full max-w-md"
            />
          </Reveal>
        </div>
      </section>
    </>
  );
};

export default ContactUsPage;
