import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Heart, Zap, Users, Target } from "lucide-react";

import SEOHead from "../components/seo/SEOHead";
import PageHero from "../components/layout/PageHero";
import { Reveal, Stagger, StaggerItem, AnimatedCounter } from "../components/motion";
import { CtaBand, SectionHeader } from "../components/ui/Section";

import { breadcrumbSchema, organizationSchema } from "@/lib/schema";
import { communities } from "../data/communities";
import { soldiers } from "../data/soldiers";
import { cards } from "../data/cards";
import { countries } from "../data/countries";

const AboutPage: React.FC = () => {
  const crumbs = [
    { name: "Inicio", url: "/" },
    { name: "Sobre nosotros", url: "/sobre-nosotros" },
  ];

  const totalMembers = communities.reduce((acc, c) => {
    const n =
      typeof c.peopleCount === "number"
        ? c.peopleCount
        : typeof c.peopleCount === "string"
          ? parseInt(c.peopleCount.replace(/\D/g, ""), 10) || 0
          : 0;
    return acc + n;
  }, 0);

  // Build a richer Organization schema with founding info + member list.
  const aboutOrgSchema = {
    ...organizationSchema(),
    foundingDate: "2025",
    foundingLocation: {
      "@type": "Place",
      name: "Latinoamérica",
    },
    member: soldiers.slice(0, 10).map((s) => ({
      "@type": "Person",
      name: s.username,
      url: `https://veintiuno.lat/soldier/${s.id}`,
      nationality: s.countryName,
    })),
  };

  return (
    <>
      <SEOHead
        title='Sobre Veintiuno · Quiénes somos'
        description='Veintiuno es la red que conecta las comunidades Bitcoin de Latinoamérica. Conocé nuestra misión, el equipo de organizadores y cómo sumarte a la cruzada bitcoiner regional.'
        keywords={["veintiuno", "veintiuno lat", "quiénes somos", "comunidades bitcoin", "cruzada bitcoiner", "bitcoin latinoamerica"]}
        url='/sobre-nosotros'
        type='website'
        jsonLd={[aboutOrgSchema, breadcrumbSchema(crumbs)]}
      />

      <PageHero crumbs={crumbs} badge='Sobre Veintiuno' title='Quiénes somos' subtitle='La red bitcoiner de Latinoamérica' />

      {/* Mission */}
      <section className='bg-white py-20 md:py-28'>
        <div className='wrap grid grid-cols-1 gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16'>
          <SectionHeader eyebrow='Misión' title='Nuestra misión' id='mision' className='!mb-0 self-start lg:sticky lg:top-28' />
          <Reveal distance={20} duration={0.5}>
            <div className='max-w-[68ch] space-y-6 text-lg leading-relaxed text-gray-700'>
              <p>
                <strong className='text-ink-800'>Veintiuno</strong> nace para conectar a las comunidades Bitcoin que ya existen en
                Latinoamérica — y para multiplicar las que faltan. Creemos que la adopción real de Bitcoin pasa por encuentros en persona,
                meetups, hackathons, círculos de estudio y vínculos humanos concretos entre bitcoiners de la región.
              </p>
              <p>
                Somos una red horizontal de organizadores. No vendemos cursos, no captamos fondos para tradear. Conectamos comunidades,
                ayudamos a montar nodos, distribuimos cards de coleccionables bitcoin-only, y empujamos para que cada ciudad de
                Latinoamérica tenga su comunidad activa.
              </p>
              <p>
                Esto es la <strong className='text-orange-text'>Cruzada Bitcoiner</strong>: vamos a visitarlas todas con nuestro ejército.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Stats: the page's one dark moment besides the hero */}
      <section aria-label='La red en números' className='on-dark bg-ink-950 py-16 md:py-20'>
        <div className='wrap'>
          <Stagger
            stagger={0.06}
            className='grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 md:grid-cols-4'
          >
            {[
              { to: countries.length, label: "Países" },
              { to: communities.length, label: "Comunidades" },
              { to: soldiers.length, label: "Soldados" },
              { to: cards.length, label: "Tarjetas" },
            ].map((s) => (
              <StaggerItem key={s.label} className='bg-ink-950 px-6 py-8 md:px-8 md:py-10'>
                <div className='font-display text-5xl leading-none text-white md:text-6xl'>
                  <AnimatedCounter to={s.to} />
                </div>
                <div className='mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-gray-400'>{s.label}</div>
              </StaggerItem>
            ))}
          </Stagger>
          {totalMembers > 0 && (
            <p className='mt-8 text-center text-lg text-gray-300'>
              Más de{" "}
              <strong className='font-display text-2xl text-bitcoin'>
                <AnimatedCounter to={totalMembers} suffix='+' />
              </strong>{" "}
              bitcoiners en la red.
            </p>
          )}
        </div>
      </section>

      {/* Pillars */}
      <section className='bg-gray-50 py-20 md:py-28'>
        <div className='wrap'>
          <SectionHeader eyebrow='Pilares' title='Lo que hacemos' id='pilares' />

          <Stagger stagger={0.06} className='grid grid-cols-1 gap-5 md:grid-cols-2'>
            {[
              {
                icon: <Users className='h-5 w-5' />,
                title: "Conectamos comunidades",
                body: "Más de 25 comunidades bitcoiner de toda Latinoamérica forman parte de la red Veintiuno. Cada una con su propia identidad, ciudad y meetups.",
                link: "/communities",
                linkLabel: "Ver comunidades",
              },
              {
                icon: <Zap className='h-5 w-5' />,
                title: "Multiplicamos nodos Bitcoin",
                body: "Ayudamos a cada comunidad a montar su propio nodo Bitcoin + Lightning. Soberanía técnica, no confianza en terceros.",
                link: "/mission/stack",
                linkLabel: "Ver el stack",
              },
              {
                icon: <Heart className='h-5 w-5' />,
                title: "La Cruzada",
                body: "Visitamos físicamente cada comunidad de la región con nuestro ejército. Un calendario de meetups, viajes y encuentros reales.",
                link: "/meetups",
                linkLabel: "Ver próximos eventos",
              },
              {
                icon: <Target className='h-5 w-5' />,
                title: "Cards bitcoin-only",
                body: "Cada comunidad tiene 4 cards únicas creadas por artistas locales. Una colección en papel y NFC que circula entre bitcoiners.",
                link: "/cards",
                linkLabel: "Ver cards",
              },
            ].map((p) => (
              <StaggerItem key={p.title} className='h-full'>
                <Link to={p.link} className='card card-hover group flex h-full flex-col p-6 md:p-8'>
                  <span
                    aria-hidden='true'
                    className='flex h-11 w-11 items-center justify-center rounded-lg bg-bitcoin/[0.16] text-orange-text'
                  >
                    {p.icon}
                  </span>
                  <h3 className='mt-6 text-2xl font-black tracking-tight text-ink-800'>{p.title}</h3>
                  <p className='mt-2 flex-1 leading-relaxed text-gray-600'>{p.body}</p>
                  <span className='link mt-6 inline-flex items-center gap-1 self-start text-sm'>
                    {p.linkLabel}
                    <ArrowRight className='h-4 w-4 transition-transform duration-300 ease-brand group-hover:translate-x-1' />
                  </span>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Team / Organizers */}
      <section className='bg-white py-20 md:py-28'>
        <div className='wrap'>
          <SectionHeader
            eyebrow='Organizadores'
            title='El ejército'
            id='ejercito'
            description='Los organizadores que hacen posible la cruzada.'
            link={{ to: "/army", label: "Ver todo el ejército" }}
          />

          <Stagger stagger={0.04} className='grid grid-cols-3 gap-x-4 gap-y-8 sm:grid-cols-4 md:grid-cols-6'>
            {soldiers.slice(0, 12).map((s) => (
              <StaggerItem key={s.id}>
                <Link to={`/soldier/${s.id}`} className='group block rounded-lg text-center'>
                  <div className='mx-auto mb-3 h-20 w-20 overflow-hidden rounded-full ring-2 ring-gray-200 transition duration-300 ease-brand group-hover:ring-bitcoin md:h-24 md:w-24'>
                    <img
                      src={s.profileImage}
                      alt={`${s.username} – soldado del ejército Veintiuno`}
                      loading='lazy'
                      decoding='async'
                      className='h-full w-full object-cover transition duration-500 ease-brand group-hover:scale-105'
                    />
                  </div>
                  <div className='truncate text-sm font-semibold text-ink-800'>{s.username}</div>
                  <div className='truncate text-xs text-gray-600'>{s.countryName}</div>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* CTA */}
      <CtaBand
        title='¿Tenés una comunidad Bitcoin? Sumate.'
        description='Veintiuno es una red abierta. Si organizás meetups o estás empezando una comunidad bitcoiner en cualquier ciudad de Latinoamérica, sumate.'
        action={{
          label: "Sumá tu comunidad",
          href: "https://github.com/veintiuno-lat/veintiuno-website/issues/new?template=add-community.yml",
          external: true,
        }}
      />
    </>
  );
};

export default AboutPage;
