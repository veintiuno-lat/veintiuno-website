import React, { useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Cpu, KeyRound, Plus, Search, Store } from "lucide-react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";

import { useAnalytics } from "../hooks/use-analytics";

import SEOHead from "../components/seo/SEOHead";
import { Video } from "../components/video";
import Roadmap from "../components/Roadmap";
import { Donate } from "../components/icons/donate";
import { Reveal, AnimatedCounter, SplitText } from "../components/motion";
import Globe from "../components/three/Globe";
import type { GlobePoint } from "../components/three/types";
import CommunityCard, { CommunityAvatar, Flag } from "../components/cards/CommunityCard";
import HoloCard from "../components/cards/HoloCard";
import { SectionHeader } from "../components/ui/Section";
import { Aurora, Supergraphic21 } from "../components/brand";

import { communities } from "../data/communities";
import { countries } from "../data/countries";
import { soldiers } from "../data/soldiers";
import { cards } from "../data/cards";

const homeKeywords = [
  "bitcoin latinoamerica",
  "comunidades bitcoin",
  "bitcoin argentina",
  "bitcoin LATAM",
  "veintiuno",
  "veintiuno lat",
  "meetups bitcoin",
  "cruzada bitcoiner",
  "lightning network",
  "nodos bitcoin",
];

const ADD_COMMUNITY_URL =
  "https://github.com/veintiuno-lat/veintiuno-website/issues/new?template=add-community.yml";

const ease = [0.22, 1, 0.36, 1] as const;

// Countries that have communities, biggest first.
const countryGroups = countries
  .map((c) => ({ country: c, items: communities.filter((m) => m.country === c.name) }))
  .filter((g) => g.items.length)
  .sort((a, b) => b.items.length - a.items.length || a.country.name.localeCompare(b.country.name, "es"));

const globePoints: GlobePoint[] = communities.map((c) => ({
  id: c.id,
  lat: c.latitude,
  lng: c.longitude,
  label: c.title,
  sublabel: c.city,
}));

const withImages = communities.filter((c) => c.backgroundImage && c.avatarImage);

// ---------------------------------------------------------------------------
// Hero: aurora on Ink, the 21 supergraphic, a collage of community photos at different depths.
// ---------------------------------------------------------------------------

const collage = [
  { x: "0%", y: "2%", w: "w-48", depth: 0.5, r: -4 },
  { x: "46%", y: "16%", w: "w-44", depth: 1, r: 3 },
  { x: "10%", y: "50%", w: "w-40", depth: 0.75, r: 2 },
];

function CollagePhoto({
  f,
  i,
  progress,
  mx,
  my,
}: {
  f: (typeof collage)[number];
  i: number;
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
  mx: ReturnType<typeof useSpring>;
  my: ReturnType<typeof useSpring>;
}) {
  const c = withImages[i % withImages.length];
  const reduce = useReducedMotion();
  const y = useTransform(progress, [0, 1], [0, reduce ? 0 : -260 * f.depth]);
  const px = useTransform(mx, (v) => v * 24 * f.depth);
  const py = useTransform(my, (v) => v * 24 * f.depth);
  return (
    <motion.div className={`absolute ${f.w}`} style={{ left: f.x, top: f.y, y }}>
      <motion.div
        style={{ x: px, y: py, rotate: f.r }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 + i * 0.12, ease }}
      >
        <Link
          to={`/community/${c.id}`}
          className='group block overflow-hidden rounded-xl border border-white/10 bg-ink-800 shadow-[0_24px_48px_-16px_rgba(0,0,0,0.8)]'
        >
          <img src={c.backgroundImage} alt='' className='aspect-[4/5] w-full object-cover transition duration-700 ease-brand group-hover:scale-105' />
          <span className='scrim absolute inset-0' />
          <span className='absolute inset-x-3 bottom-3 flex items-center gap-2'>
            <CommunityAvatar community={c} className='h-7 w-7 shrink-0 text-xs ring-white/80' />
            <span className='truncate text-sm font-semibold text-white'>{c.title}</span>
          </span>
        </Link>
      </motion.div>
    </motion.div>
  );
}

function Hero({ onCta }: { onCta: (a: string, d: string) => void }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "30%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "-15%"]);
  const fade = useTransform(scrollYProgress, [0.35, 0.9], [1, reduce ? 1 : 0]);
  const mxRaw = useMotionValue(0);
  const myRaw = useMotionValue(0);
  const mx = useSpring(mxRaw, { stiffness: 60, damping: 20 });
  const my = useSpring(myRaw, { stiffness: 60, damping: 20 });

  return (
    <section
      ref={ref}
      className='on-dark relative isolate flex min-h-[calc(100svh-56px)] items-center overflow-hidden bg-ink-950 lg:min-h-[calc(100svh-72px)]'
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        mxRaw.set(e.clientX / window.innerWidth - 0.5);
        myRaw.set(e.clientY / window.innerHeight - 0.5);
      }}
    >
      <motion.div className='absolute inset-0 -z-20' style={{ y: bgY }}>
        <Aurora />
      </motion.div>
      {/* Both digits whole, trimmed only at the bottom */}
      <Supergraphic21 className='-bottom-[10%] right-[2%] -z-10 w-[min(92vw,58rem)]' />

      <div className='wrap-wide grid grid-cols-1 items-center gap-12 py-16 lg:grid-cols-[1.35fr_0.65fr]'>
        <motion.div style={{ y: textY, opacity: fade }}>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }} className='eyebrow mb-6'>
            La red bitcoiner de Latinoamérica
          </motion.div>
          <h1 className='display text-[17vw] text-white sm:text-[7.5rem] lg:text-[7.5vw] 2xl:text-[8.5rem]' aria-label='La Cruzada Bitcoiner'>
            <SplitText as='span' text='La Cruzada' className='block' delay={0.1} />
            <SplitText as='span' text='Bitcoiner' className='block' wordClassName={() => "fire"} delay={0.22} />
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.45, ease }}
            className='mt-8 max-w-xl text-lg leading-relaxed text-gray-300 md:text-xl'
          >
            Conectamos las comunidades Bitcoin más vibrantes de Latinoamérica: meetups, escuelas, espacios y economías circulares.
            Encontrá la tuya o sumala a la red.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.55, ease }}
            className='mt-10 flex flex-col gap-3 sm:flex-row'
          >
            <Link to='/communities' onClick={() => onCta("explore", "communities")} className='btn btn-md btn-primary'>
              Ver comunidades <ArrowRight className='h-4 w-4' />
            </Link>
            <a href={ADD_COMMUNITY_URL} target='_blank' rel='noopener noreferrer' onClick={() => onCta("contribute", "hero")} className='btn btn-md btn-secondary'>
              <Plus className='h-4 w-4' /> Sumá tu comunidad
            </a>
          </motion.div>
          <motion.dl
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.65, ease }}
            className='mt-14 grid max-w-xl grid-cols-4 gap-4 border-t border-white/15 pt-6'
          >
            {[
              { to: communities.length, label: "Comunidades" },
              { to: countryGroups.length, label: "Países" },
              { to: soldiers.length, label: "Soldados" },
              { to: cards.length, label: "Tarjetas" },
            ].map((s) => (
              <div key={s.label}>
                <dd className='font-display text-3xl leading-none text-white sm:text-5xl'>
                  <AnimatedCounter to={s.to} />
                </dd>
                <dt className='mt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-400 sm:text-xs'>{s.label}</dt>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        <div className='relative hidden h-[32rem] lg:block'>
          {collage.map((f, i) => (
            <CollagePhoto key={i} f={f} i={i} progress={scrollYProgress} mx={mx} my={my} />
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Finder: the shortest path to a community. Search or pick a country.
// ---------------------------------------------------------------------------

function Finder() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  return (
    <section className='border-b border-gray-200 bg-white py-14 md:py-20'>
      <div className='wrap'>
        <Reveal>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              navigate(q.trim() ? `/communities?q=${encodeURIComponent(q.trim())}` : "/communities");
            }}
            className='flex flex-col gap-3 md:flex-row'
            role='search'
          >
            <label className='relative flex-1'>
              <span className='sr-only'>Buscar comunidad</span>
              <Search className='pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500' />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder='Buscá por comunidad o ciudad: Lima, Córdoba, La Crypta…'
                className='field h-14 rounded-lg pl-12 text-lg'
              />
            </label>
            <button type='submit' className='btn btn-md btn-dark h-14'>
              Buscar
            </button>
          </form>
        </Reveal>
        <Reveal delay={0.1} className='mt-8'>
          <h2 className='eyebrow mb-4'>Explorá por país</h2>
          <ul className='flex flex-wrap gap-2'>
            {countryGroups.map(({ country, items }) => (
              <li key={country.slug}>
                <Link to={`/pais/${country.slug}`} className='chip-btn h-10 text-sm'>
                  <Flag country={country.name} />
                  {country.name}
                  <span className='tabular-nums text-gray-500'>{items.length}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Rail: vertical scroll drives a horizontal track of community cards.
// ---------------------------------------------------------------------------

function CommunityRail() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "-66%"]);

  // Reduced motion: a plain horizontally scrollable row instead of the pinned track.
  return (
    <section ref={ref} className={`relative bg-gray-50 ${reduce ? "py-20" : "h-[260vh]"}`}>
      <div className={reduce ? "" : "sticky top-14 flex h-[calc(100vh-56px)] flex-col justify-center overflow-hidden lg:top-[72px] lg:h-[calc(100vh-72px)]"}>
        <div className='wrap-wide'>
          <SectionHeader eyebrow='Comunidades' title='Quiénes encienden la red' coin link={{ to: "/communities", label: "Ver las " + communities.length }} className='!mb-8' />
        </div>
        <motion.ul
          style={{ x }}
          className={`flex gap-5 pl-4 sm:pl-6 xl:pl-[max(1.5rem,calc((100vw-1280px)/2))] ${reduce ? "overflow-x-auto pb-4" : ""}`}
        >
          {withImages.map((c, i) => (
            <motion.li
              key={c.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: (i % 6) * 0.06, ease }}
              className='w-[78vw] shrink-0 sm:w-[20rem]'
            >
              <CommunityCard community={c} />
            </motion.li>
          ))}
          <li className='w-[78vw] shrink-0 sm:w-[20rem]'>
            <Link
              to='/communities'
              className='flex h-full min-h-[16rem] flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-gray-300 text-gray-700 transition-colors duration-200 hover:border-bitcoin hover:text-orange-text'
            >
              <ArrowRight className='h-7 w-7' />
              <span className='font-semibold'>Ver las {communities.length}</span>
            </Link>
          </li>
        </motion.ul>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Map: globe + country index on Black. Picking a country rotates the globe there.
// ---------------------------------------------------------------------------

function MapSection({ onCta }: { onCta: (a: string, d: string) => void }) {
  const navigate = useNavigate();
  const [active, setActive] = useState<string | null>(null);
  const group = countryGroups.find((g) => g.country.name === active);
  const focus = useMemo(() => {
    if (!group) return null;
    const lat = group.items.reduce((s, c) => s + c.latitude, 0) / group.items.length;
    const lng = group.items.reduce((s, c) => s + c.longitude, 0) / group.items.length;
    return { lat, lng };
  }, [group]);

  return (
    <section id='map' className='on-dark relative isolate overflow-hidden bg-ink-950 py-24 md:py-32'>
      <div aria-hidden='true' className='grid-dots absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_70%_50%,black_20%,transparent_70%)]' />
      <div className='wrap-wide'>
        <SectionHeader
          eyebrow='El mapa'
          title='Una red viva'
          description={
            <>
              {communities.length} comunidades en {countryGroups.length} países, conectadas por la misma idea. Girá el globo, elegí un
              país y descubrí quién está construyendo cerca tuyo.
            </>
          }
          link={{ to: "/communities?vista=mapa", label: "Abrir el mapa" }}
        />

        <div className='grid grid-cols-1 items-start gap-10 lg:grid-cols-[20rem_1fr]'>
          <div className='order-2 min-w-0 lg:order-1'>
            <ul className='no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 lg:mx-0 lg:block lg:space-y-1 lg:overflow-visible lg:px-0'>
              {countryGroups.map(({ country, items }) => {
                const isActive = active === country.name;
                return (
                  <li key={country.slug} className='shrink-0'>
                    <button
                      onClick={() => setActive(isActive ? null : country.name)}
                      aria-pressed={isActive}
                      className={`flex w-auto items-center gap-3 rounded-md px-3 py-2.5 text-left transition-colors duration-200 lg:w-full ${
                        isActive ? "bg-bitcoin text-ink-800" : "text-gray-300 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <Flag country={country.name} className='shrink-0 text-base' />
                      <span className='whitespace-nowrap font-medium'>{country.name}</span>
                      <span className='ml-auto hidden -space-x-2 lg:flex'>
                        {items.slice(0, 3).map((c) => (
                          <CommunityAvatar key={c.id} community={c} className={`h-6 w-6 text-[10px] ${isActive ? "ring-bitcoin" : "ring-ink-950"}`} />
                        ))}
                      </span>
                      <span className='ml-2 min-w-[1.5rem] text-right text-sm tabular-nums'>{items.length}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <a
              href={ADD_COMMUNITY_URL}
              target='_blank'
              rel='noopener noreferrer'
              onClick={() => onCta("contribute", "add-community")}
              className='mt-4 hidden w-full items-center gap-3 rounded-md border border-dashed border-white/20 px-3 py-2.5 text-sm text-gray-400 transition-colors hover:border-bitcoin hover:text-bitcoin lg:flex'
            >
              <Plus className='h-4 w-4' /> ¿Falta tu comunidad? Sumala
            </a>
          </div>

          <div className='relative order-1 min-w-0 lg:order-2'>
            <Globe className='mx-auto aspect-square w-full max-w-[42rem]' points={globePoints} focus={focus} onSelect={(p) => navigate(`/community/${p.id}`)} />
            <p className='pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-500 md:text-xs'>
              Arrastrá para girar · tocá para visitar
            </p>
            {group && (
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease }}
                className='mt-6 rounded-xl border border-white/10 bg-ink-800 p-3 lg:absolute lg:bottom-12 lg:right-0 lg:mt-0 lg:w-80'
              >
                <div className='mb-2 flex items-center gap-2 px-1 py-1'>
                  <Flag country={group.country.name} />
                  <span className='font-semibold text-white'>{group.country.name}</span>
                  <Link to={`/pais/${group.country.slug}`} className='link ml-auto inline-flex items-center gap-1 text-xs'>
                    Ver país <ArrowUpRight className='h-3 w-3' />
                  </Link>
                </div>
                <div className='max-h-72 space-y-2 overflow-y-auto' data-lenis-prevent>
                  {group.items.map((c) => (
                    <CommunityCard key={c.id} community={c} compact />
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Mission: the three things the crusade brings to each community.
// ---------------------------------------------------------------------------

const missions = [
  { icon: Cpu, title: "Nodos", text: "Cada comunidad con su propio nodo Bitcoin y Lightning. Soberanía técnica, no confianza en terceros.", to: "/mission/nodes" },
  { icon: Store, title: "Comercios", text: "Comercios que cobran en Lightning: economía circular de verdad, en la esquina de tu casa.", to: "/mission/merchants" },
  { icon: KeyRound, title: "Auto custodia", text: "Tus llaves, tus bitcoin. Talleres para que cada bitcoiner guarde lo suyo sin intermediarios.", to: "/mission/self-custody" },
];

function Mission() {
  return (
    <section className='bg-white py-24 md:py-32'>
      <div className='wrap'>
        <SectionHeader eyebrow='La misión' title='Qué lleva la cruzada' description='Visitamos cada comunidad con un ejército de bitcoiners y tres objetivos concretos.' />
        <ol className='grid grid-cols-1 gap-5 md:grid-cols-3'>
          {missions.map((m, i) => (
            <li key={m.title}>
              <Reveal delay={i * 0.06} className='h-full'>
                <Link to={m.to} className='card card-hover group flex h-full flex-col p-6'>
                  <div className='flex items-center justify-between'>
                    <span className='flex h-11 w-11 items-center justify-center rounded-lg bg-bitcoin/[0.16] text-orange-text'>
                      <m.icon className='h-5 w-5' />
                    </span>
                    <span className='font-display text-3xl text-gray-200'>0{i + 1}</span>
                  </div>
                  <h3 className='mt-6 text-2xl font-black tracking-tight text-ink-800'>{m.title}</h3>
                  <p className='mt-2 flex-1 text-gray-600'>{m.text}</p>
                  <span className='link mt-6 inline-flex items-center gap-1 self-start text-sm'>
                    Conocé más <ArrowRight className='h-4 w-4 transition-transform duration-300 ease-brand group-hover:translate-x-1' />
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Cards: a fan of collectible cards that spreads as it scrolls into view.
// ---------------------------------------------------------------------------

function CardsFan() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const spread = useSpring(useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 0, 1]), { stiffness: 80, damping: 20 });
  const featured = cards.filter((c) => c.orientation !== "landscape").slice(0, 5);

  return (
    <section ref={ref} className='overflow-hidden bg-gray-50 py-24 md:py-32'>
      <div className='wrap'>
        <SectionHeader
          eyebrow='Arte coleccionable'
          title='Cada comunidad, cuatro obras'
          description='Artistas de la región ilustran a cada comunidad en tarjetas NFC únicas. Coleccionalas, pagá con ellas, llevá la cruzada en el bolsillo.'
          align='center'
        />
        <div className='relative mx-auto flex h-[22rem] max-w-4xl items-center justify-center md:h-[30rem]'>
          {featured.map((card, i) => {
            const offset = i - (featured.length - 1) / 2;
            return (
              <FanCard key={card.id} offset={offset} spread={spread} z={10 - Math.abs(offset)}>
                <Link to={`/card/${card.id}`} aria-label={card.title ?? card.communityName}>
                  <HoloCard src={card.imageUrl} alt={card.title ?? card.communityName} className='w-32 sm:w-40 md:w-52' />
                </Link>
              </FanCard>
            );
          })}
        </div>
        <div className='mt-6 flex justify-center gap-3'>
          <Link to='/cards' className='btn btn-md btn-dark'>
            Ver colección <ArrowRight className='h-4 w-4' />
          </Link>
          <Link to='/artists' className='btn btn-md btn-secondary'>
            Artistas
          </Link>
        </div>
      </div>
    </section>
  );
}

function FanCard({ offset, spread, z, children }: { offset: number; spread: ReturnType<typeof useSpring>; z: number; children: React.ReactNode }) {
  const x = useTransform(spread, [0, 1], [offset * 16, offset * 130]);
  const rotate = useTransform(spread, [0, 1], [offset * 2, offset * 8]);
  const y = useTransform(spread, [0, 1], [0, Math.abs(offset) * 22]);
  return (
    <motion.div className='absolute' style={{ x, y, rotate, zIndex: z }} whileHover={{ y: -20, zIndex: 20, transition: { duration: 0.35, ease } }}>
      {children}
    </motion.div>
  );
}

// ---------------------------------------------------------------------------

const HomePage: React.FC = () => {
  const { track } = useAnalytics();
  const handleCTAClick = (action: string, destination: string) => track("cta_click", "Homepage", `${action} - ${destination}`);

  return (
    <>
      <SEOHead
        title='Veintiuno · Comunidades Bitcoin en Latinoamérica'
        description='Conectamos las comunidades Bitcoin más vibrantes de Latinoamérica. Descubrí meetups, eventos, artistas y la cruzada bitcoiner regional.'
        keywords={homeKeywords}
        url='/'
        type='website'
      />

      <Hero onCta={handleCTAClick} />
      <Finder />
      <CommunityRail />
      <MapSection onCta={handleCTAClick} />
      <Mission />
      <CardsFan />

      <section className='bg-white py-24 md:py-32'>
        <div className='wrap'>
          <SectionHeader eyebrow='En video' title='Mirá la cruzada' description='Historias, encuentros y movimiento en toda la región.' />
          <Reveal>
            <div className='overflow-hidden rounded-xl bg-ink-800 shadow-lg'>
              <Video id='PLZqwv9PvbwQ9bIrSBh_ijWBBItZbMGIRQ' />
            </div>
          </Reveal>
        </div>
      </section>

      <section id='timeline' className='on-dark relative bg-ink-950 py-24 md:py-32'>
        <div className='wrap'>
          <SectionHeader eyebrow='Roadmap' title='La cadena de la cruzada' description='Cada mes es un bloque minado, cada hito una transacción confirmada.' />
        </div>
        <Roadmap />
      </section>

      {/* Support: solid orange, black type, the dark button */}
      <section id='support' className='relative isolate overflow-hidden bg-bitcoin py-20 text-ink-800 md:py-28'>
        <Supergraphic21 tone='black' parallax={false} className='-z-10 right-[4%] top-[-8%] hidden h-[116%] w-auto xl:block' />
        <div className='wrap'>
          <div className='max-w-xl'>
            <div className='mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-ink-800'>Apoyá la cruzada</div>
            <SplitText text='Hacelo posible' className='display text-[clamp(2.75rem,12vw,4.5rem)] text-ink-800 md:text-8xl' />
            <p className='mt-5 text-lg text-ink-800/80'>Cada sat financia viajes, hardware y tarjetas para que más comunidades crezcan.</p>
            <div className='mt-8 flex flex-wrap items-center gap-6'>
              <a href='https://geyser.fund/project/cruzadaveintiuno' target='_blank' rel='noopener noreferrer' className='btn btn-md btn-dark'>
                Donar en Geyser <Donate width={20} height={20} />
              </a>
              <div className='flex items-center gap-3'>
                <img src='/images/layout-images/donors.png' alt='' className='h-10 w-auto' />
                <span className='font-display text-3xl'>
                  <AnimatedCounter to={25} prefix='+' />
                </span>
                <span className='text-sm font-semibold'>donantes</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default HomePage;
