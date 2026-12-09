import React, { useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Globe, Instagram, Mail, MessageCircle, Pencil, Flag as FlagIcon, Send, Youtube } from "lucide-react";
import SEOHead from "../components/seo/SEOHead";
import { getCommunityById, communities } from "../data/communities";
import { squads } from "../data/squads";
import { getCardsByCommunity } from "../data/cards";
import { useCommunityEvents } from "../services/communityEvents";
import { EventCard } from "../components/cards/EventCard";
import { getCountryByName } from "../data/countries";
import { X } from "@/components/icons/x";
import { NostrIcon } from "@/components/icons/nostr";
import LnPayment from "@/components/payments/LnPayment";
import { Reveal, SplitText } from "../components/motion";
import { breadcrumbSchema, communityPlaceSchema } from "@/lib/schema";
import Breadcrumbs from "../components/Breadcrumbs";
import CommunityCard, { CommunityAvatar, Flag } from "../components/cards/CommunityCard";
import HoloCard from "../components/cards/HoloCard";
import CommunityMap from "../components/map/CommunityMap";
import { ArticleSection, CtaBand } from "../components/ui/Section";
import { Aurora } from "../components/brand";
import { useActiveSection } from "@/hooks/use-active-section";

const ease = [0.22, 1, 0.36, 1] as const;
const REPO = "https://github.com/veintiuno-lat/veintiuno-website";
const ADD_COMMUNITY_URL = `${REPO}/issues/new?template=add-community.yml`;

type IconType = React.ComponentType<{ className?: string }>;

// Pick an icon + label for a URL based on the platform it points to
const getSocialMeta = (url: string): { Icon: IconType; label: string } => {
  const u = url.toLowerCase();
  if (u.includes("instagram.")) return { Icon: Instagram, label: "Instagram" };
  if (u.includes("youtube.") || u.includes("youtu.be")) return { Icon: Youtube, label: "YouTube" };
  if (u.includes("twitter.") || u.includes("x.com")) return { Icon: X, label: "X" };
  if (u.includes("t.me") || u.includes("telegram.")) return { Icon: Send, label: "Telegram" };
  if (u.includes("whatsapp.") || u.includes("wa.me")) return { Icon: MessageCircle, label: "WhatsApp" };
  return { Icon: Globe, label: "Sitio web" };
};

const CommunityPage: React.FC = () => {
  const { communityId } = useParams<{ communityId: string }>();
  const community = getCommunityById(communityId || "");
  // Live upcoming events from the community's own agenda (if it publishes one)
  const { events: communityEvents } = useCommunityEvents(communityId || "");
  const heroRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "25%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "-15%"]);
  const contentOpacity = useTransform(scrollYProgress, [0.3, 0.95], [1, reduce ? 1 : 0]);

  const communityCards = community ? getCardsByCommunity(community.id) : [];
  const sections = [
    { id: "sobre", label: "Sobre la comunidad" },
    { id: "ubicacion", label: "Ubicación" },
    ...(communityCards.length ? [{ id: "tarjetas", label: "Tarjetas" }] : []),
    ...(communityEvents.length ? [{ id: "agenda", label: "Próximos eventos" }] : []),
    { id: "ver-tambien", label: "Ver también" },
  ];
  const active = useActiveSection(sections.map((s) => s.id));

  if (!community) {
    return (
      <section ref={heroRef} className='on-dark relative isolate flex min-h-[70vh] items-center justify-center overflow-hidden px-4'>
        <Aurora />
        <div className='text-center'>
          <h1 className='display-alt mb-4 text-5xl text-white md:text-7xl'>Comunidad no encontrada</h1>
          <p className='mb-8 text-gray-400'>La comunidad que buscás no existe o cambió de dirección.</p>
          <Link to='/communities' className='btn btn-md btn-primary'>
            Ver comunidades
          </Link>
        </div>
      </section>
    );
  }

  const supportingSquad = community.squadId ? squads.find((s) => s.id === community.squadId) : null;
  const nearby = communities.filter((c) => c.country === community.country && c.id !== community.id);
  // When it's alone in its country, suggest other crusade communities instead.
  const related = nearby.length ? nearby : communities.filter((c) => c.cruzade && c.id !== community.id).slice(0, 6);
  const country = getCountryByName(community.country);

  const socialLinks: { href: string; Icon: IconType; label: string }[] = [];
  if (community.link) socialLinks.push({ href: community.link, ...getSocialMeta(community.link) });
  if (community.linkTwitter) socialLinks.push({ href: community.linkTwitter, Icon: X, label: "X" });
  if (community.linkTelegram) socialLinks.push({ href: community.linkTelegram, Icon: Send, label: "Telegram" });
  if (community.linkDiscord) socialLinks.push({ href: community.linkDiscord, Icon: MessageCircle, label: "Discord" });
  if (community.npub) socialLinks.push({ href: `https://njump.me/${community.npub}`, Icon: NostrIcon, label: "Nostr" });
  if (community.linkEmail) socialLinks.push({ href: `mailto:${community.linkEmail}`, Icon: Mail, label: "E-mail" });

  const crumbs = [
    { name: "Inicio", url: "/" },
    { name: "Comunidades", url: "/communities" },
    ...(country ? [{ name: country.name, url: `/pais/${country.slug}` }] : []),
    { name: community.title, url: `/community/${community.id}` },
  ];

  const facts: [string, React.ReactNode][] = [
    [
      "País",
      country ? (
        <Link to={`/pais/${country.slug}`} className='link inline-flex items-center gap-2'>
          <Flag country={community.country} /> {community.country}
        </Link>
      ) : (
        community.country
      ),
    ],
    ["Ciudad", community.city ?? "—"],
    ...(community.foundation ? [["Fundada", String(community.foundation)] as [string, React.ReactNode]] : []),
    ...(community.peopleCount ? [["Bitcoiners", String(community.peopleCount)] as [string, React.ReactNode]] : []),
    ["Cruzada", community.cruzade ? <span className='chip chip-orange'>Participa</span> : "Todavía no"],
    ...(supportingSquad
      ? [
          [
            "Escuadrón",
            <Link key='sq' to={`/squad/${supportingSquad.id}`} className='link'>
              {supportingSquad.name}
            </Link>,
          ] as [string, React.ReactNode],
        ]
      : []),
    ...(communityCards.length ? [["Tarjetas", `${communityCards.length} obras`] as [string, React.ReactNode]] : []),
  ];

  return (
    <>
      <SEOHead
        title={`${community.title} - Comunidad - Veintiuno`}
        description={`Conocé ${community.title}, comunidad Bitcoin en ${community.city || "ciudad"}, ${community.country}. ${community.description.slice(0, 100)}`}
        keywords={[
          community.title,
          "comunidad bitcoin",
          `bitcoin ${community.country.toLowerCase()}`,
          community.country.toLowerCase(),
          (community.city || "ciudad").toLowerCase(),
        ]}
        url={`/community/${community.id}`}
        image={`/og/community/${community.id}.jpg`}
        type='website'
        jsonLd={[communityPlaceSchema(community), breadcrumbSchema(crumbs)]}
      />

      {/* ---------- Hero: cover photo under the Ink scrim (or aurora), parallax ---------- */}
      <section ref={heroRef} className='on-dark relative isolate flex min-h-[58vh] items-end overflow-hidden bg-ink-950 pb-12 pt-16 md:min-h-[64vh]'>
        <motion.div className='absolute inset-0 -z-20' style={{ y: bgY }}>
          {community.backgroundImage ? (
            <>
              <img src={community.backgroundImage} alt='' className='h-full w-full scale-110 object-cover' />
              <div className='scrim absolute inset-0' />
            </>
          ) : (
            <Aurora />
          )}
        </motion.div>

        <motion.div style={{ y: contentY, opacity: contentOpacity }} className='wrap'>
          <Breadcrumbs items={crumbs} className='mb-8' />
          <div className='flex flex-col gap-6 md:flex-row md:items-end'>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }} className='shrink-0'>
              <CommunityAvatar community={community} className='h-24 w-24 text-4xl ring-4 ring-white md:h-32 md:w-32' />
            </motion.div>
            <div className='min-w-0'>
              <div className='mb-4 flex flex-wrap items-center gap-2'>
                <span className='chip'>
                  <Flag country={community.country} />
                  {community.city}, {community.country}
                </span>
                {community.cruzade && <span className='chip chip-orange'>Cruzada Veintiuno</span>}
              </div>
              <SplitText as='h1' text={community.title} className='display text-[clamp(2.5rem,11vw,3.5rem)] text-white md:text-7xl' delay={0.1} />
            </div>
          </div>
        </motion.div>
      </section>

      {/* ---------- Article + infobox ---------- */}
      <div className='bg-white py-12 md:py-16'>
        <div className='wrap grid grid-cols-1 gap-10 lg:grid-cols-[1fr_18rem] lg:gap-12'>
          {/* Infobox first on phones, right rail on desktop */}
          <aside className='lg:order-2'>
            <div className='space-y-6 lg:sticky lg:top-24'>
              <Reveal className='infobox'>
                <div className='flex items-center gap-3 p-4'>
                  <CommunityAvatar community={community} className='h-12 w-12 shrink-0 text-xl ring-gray-100' />
                  <div className='min-w-0'>
                    <div className='truncate font-black text-ink-800'>{community.title}</div>
                    <div className='text-xs text-gray-600'>Comunidad Bitcoin</div>
                  </div>
                </div>
                <dl>
                  {facts.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
                {(socialLinks.length > 0 || community.lnAddress) && (
                  <div className='border-t border-gray-200 p-4'>
                    <div className='flex flex-wrap gap-1'>
                      {socialLinks.map(({ href, Icon, label }) => (
                        <a
                          key={href}
                          href={href}
                          target={href.startsWith("mailto:") ? undefined : "_blank"}
                          rel='noopener noreferrer'
                          aria-label={label}
                          title={label}
                          className='flex h-11 w-11 items-center justify-center rounded-md text-gray-700 transition-colors duration-200 hover:bg-gray-100 hover:text-ink-800'
                        >
                          <Icon className='h-5 w-5' />
                        </a>
                      ))}
                    </div>
                    {community.link && (
                      <a href={community.link} target='_blank' rel='noopener noreferrer' className='btn btn-sm btn-dark mt-3 w-full'>
                        Visitar comunidad <ArrowUpRight className='h-4 w-4' />
                      </a>
                    )}
                    {community.lnAddress && (
                      <div className='mt-3'>
                        <LnPayment lightningAddress={community.lnAddress} npub={community.npub} />
                      </div>
                    )}
                  </div>
                )}
              </Reveal>

              <nav aria-label='En esta página' className='toc hidden lg:block'>
                <h2 className='eyebrow mb-3'>En esta página</h2>
                {sections.map((s) => (
                  <a key={s.id} href={`#${s.id}`} aria-current={active === s.id}>
                    {s.label}
                  </a>
                ))}
              </nav>

              <div className='hidden space-y-1 border-t border-gray-200 pt-4 text-sm lg:block'>
                <a href={`${REPO}/blob/main/src/data/communities.ts`} target='_blank' rel='noopener noreferrer' className='flex items-center gap-2 py-1 text-gray-600 hover:text-ink-800'>
                  <Pencil className='h-4 w-4' /> Editar en GitHub
                </a>
                <a
                  href={`${REPO}/issues/new?title=${encodeURIComponent(`Corrección: ${community.title}`)}`}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='flex items-center gap-2 py-1 text-gray-600 hover:text-ink-800'
                >
                  <FlagIcon className='h-4 w-4' /> Reportar un error
                </a>
              </div>
            </div>
          </aside>

          <article className='min-w-0 space-y-12 lg:order-1'>
            <ArticleSection id='sobre' title='Sobre la comunidad'>
              <Reveal>
                <p className='text-xl leading-relaxed text-gray-700'>{community.description}</p>
                <p className='mt-6 text-gray-600'>
                  El objetivo: que <strong className='text-ink-800'>{community.title}</strong> sea el corazón de una economía circular Bitcoin en{" "}
                  {community.city || "su ciudad"}.
                </p>
              </Reveal>
            </ArticleSection>

            <ArticleSection id='ubicacion' title='Ubicación'>
              <Reveal>
                <CommunityMap
                  points={[
                    {
                      id: community.id,
                      lat: community.latitude,
                      lng: community.longitude,
                      title: community.title,
                      subtitle: `${community.city}, ${community.country}`,
                      image: community.avatarImage,
                    },
                    ...nearby.map((c) => ({
                      id: c.id,
                      lat: c.latitude,
                      lng: c.longitude,
                      title: c.title,
                      subtitle: c.city,
                      image: c.avatarImage,
                      href: `/community/${c.id}`,
                    })),
                  ]}
                  highlightId={community.id}
                  maxZoom={nearby.length ? 6 : 11}
                  className='h-[22rem]'
                />
                <p className='mt-3 text-sm text-gray-600'>
                  {community.city}, {community.country}
                  {nearby.length > 0 && ` · ${nearby.length} ${nearby.length === 1 ? "comunidad más" : "comunidades más"} en el país`}
                </p>
              </Reveal>
            </ArticleSection>

            {communityCards.length > 0 && (
              <ArticleSection id='tarjetas' title='Tarjetas'>
                <p className='-mt-2 mb-6 text-gray-600'>
                  Obras de la cruzada dedicadas a {community.title}.{" "}
                  <Link to='/cards' className='link'>
                    Ver toda la colección
                  </Link>
                </p>
                <ul className='grid grid-cols-2 gap-5 sm:grid-cols-3'>
                  {communityCards.map((card, i) => (
                    <li key={card.id}>
                      <Reveal delay={(i % 3) * 0.06}>
                        <Link to={`/card/${card.id}`} className='group block'>
                          <HoloCard src={card.imageUrl} alt={card.title ?? card.communityName} orientation={card.orientation} />
                          <div className='mt-3 flex items-center justify-between gap-2 text-sm'>
                            <span className='truncate font-semibold text-ink-800 group-hover:text-orange-text'>{card.title ?? `#${card.number}`}</span>
                            <span className='shrink-0 text-gray-500'>@{card.artist}</span>
                          </div>
                        </Link>
                      </Reveal>
                    </li>
                  ))}
                </ul>
              </ArticleSection>
            )}

            {communityEvents.length > 0 && (
              <ArticleSection id='agenda' title='Próximos eventos'>
                <div className='space-y-4'>
                  {communityEvents.slice(0, 6).map((e) => (
                    <EventCard key={e.id} event={e} />
                  ))}
                </div>
                <Link to='/meetups' className='link mt-6 inline-block'>
                  Todos los meetups
                </Link>
              </ArticleSection>
            )}

            <ArticleSection id='ver-tambien' title='Ver también'>
              <p className='-mt-2 mb-6 text-gray-600'>
                {nearby.length ? (
                  <>
                    Otras comunidades en{" "}
                    {country ? (
                      <Link to={`/pais/${country.slug}`} className='link'>
                        {community.country}
                      </Link>
                    ) : (
                      community.country
                    )}
                    .
                  </>
                ) : (
                  <>Es la única comunidad registrada en {community.country}. Estas también son parte de la cruzada.</>
                )}
              </p>
              <ul className='grid grid-cols-1 gap-5 sm:grid-cols-2'>
                {related.slice(0, 6).map((c, i) => (
                  <li key={c.id}>
                    <Reveal delay={(i % 3) * 0.06} className='h-full'>
                      <CommunityCard community={c} />
                    </Reveal>
                  </li>
                ))}
              </ul>
            </ArticleSection>
          </article>
        </div>
      </div>

      <CtaBand
        title='¿Conocés otra comunidad?'
        description='Ayudanos a completar el mapa bitcoiner de Latinoamérica.'
        action={{ label: "Sumá una comunidad", href: ADD_COMMUNITY_URL, external: true }}
      />
    </>
  );
};

export default CommunityPage;
