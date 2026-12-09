import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { ArrowLeft, Check, ExternalLink, Lightbulb, MessageCircle, Share2 } from "lucide-react";
import SEOHead from "../components/seo/SEOHead";
import { getMeetupById } from "../data/meetups";
import { getCommunityById } from "../data/communities";
import { getCountryByName } from "../data/countries";
import PageHero from "../components/layout/PageHero";
import CommunityCard, { CommunityAvatar, Flag } from "../components/cards/CommunityCard";
import CommunityMap from "../components/map/CommunityMap";
import { CtaBand } from "../components/ui/Section";
import { X as XIcon } from "../components/icons/x";
import { parseSpanishDate } from "../calendar/utils/meetup-to-event";
import { breadcrumbSchema, meetupEventSchema } from "@/lib/schema";
import { Reveal } from "../components/motion";
import { Dot } from "@/components/brand";

const ADD_EVENT_URL = "https://github.com/veintiuno-lat/veintiuno-website/issues/new/choose";

/** Wiki article section: Inter Black heading with an id, divider above. */
const ArticleSection: React.FC<{ id: string; title: string; children: React.ReactNode }> = ({ id, title, children }) => (
  <section aria-labelledby={id} className='border-t border-gray-200 pt-10 first:border-0 first:pt-0'>
    <h2 id={id} className='mb-6 scroll-mt-28 text-3xl font-black tracking-tight text-ink-800'>
      {title}
    </h2>
    {children}
  </section>
);

/** "Title: detail" items render the title in bold. */
const Bullets: React.FC<{ items: string[] }> = ({ items }) => (
  <ul className='space-y-3'>
    {items.map((item, index) => {
      const [head, ...rest] = item.split(": ");
      return (
        <li key={index} className='flex items-start gap-3 text-lg text-gray-700'>
          <Dot className='mt-[0.6875rem]' />
          <span>
            {rest.length ? (
              <>
                <strong className='font-semibold text-ink-800'>{head}:</strong> {rest.join(": ")}
              </>
            ) : (
              item
            )}
          </span>
        </li>
      );
    })}
  </ul>
);

const MeetupPage: React.FC = () => {
  const { meetupId } = useParams<{ meetupId: string }>();
  const [copied, setCopied] = useState(false);

  // Find the meetup by ID
  const meetup = getMeetupById(parseInt(meetupId || '0'));

  if (!meetup) {
    return (
      <section className='bg-gray-50 py-20 md:py-28'>
        <div className='wrap'>
          <div className='card mx-auto max-w-lg px-6 py-16 text-center md:px-8'>
            <h1 className='display text-[clamp(2rem,10.5vw,3rem)] text-ink-800'>Meetup no encontrado</h1>
            <p className='mt-4 text-gray-600'>El meetup que buscas no existe.</p>
            <Link to='/meetups' className='btn btn-md btn-primary mt-8'>
              <ArrowLeft className='h-4 w-4' /> Volver a Meetups
            </Link>
          </div>
        </div>
      </section>
    );
  }

  // Use real meetup data - in a real app this would come from an API
  const meetupDetails = {
    description: meetup.description || "Join us for an exclusive Bitcoin-focused meetup where innovators, investors, and enthusiasts come together to discuss the latest trends in decentralized finance, blockchain technology, and the future of money. Whether you are a seasoned Bitcoiner or just starting your journey, this event is designed to inspire, educate, and connect.",
    whatToExpect: meetup.whatToExpect || [
      "Keynote Talks: Insights from leading voices in Bitcoin and blockchain.",
      "Panel Discussions: Open debates on regulation, adoption, and technology.",
      "Networking: Meet like-minded Bitcoiners, entrepreneurs, and developers.",
      "Workshops: Hands-on sessions covering wallets, nodes, and privacy tools."
    ],
    whyAttend: meetup.whyAttend || [
      "Gain practical knowledge to strengthen your Bitcoin journey.",
      "Discover new projects and opportunities in the ecosystem.",
      "Be part of a vibrant community that shares your vision for financial freedom."
    ],
    slogan: meetup.slogan || "Bitcoin Event - Building the future, one block at a time.",
    organizerCommunity: meetup.organizerCommunity || {
      id: "default-community",
      title: meetup.organizedBy || "Organizador",
      city: "Ciudad",
      country: meetup.country,
      avatarImage: "/images/community-images/default-community.jpg",
      backgroundImage: "/images/community-images/default-community-bg.jpg"
    }
  };

  const organizer = getCommunityById(meetupDetails.organizerCommunity.id);
  const date = parseSpanishDate(meetup.date);

  const crumbs = [
    { name: "Inicio", url: "/" },
    { name: "Meetups", url: "/meetups" },
    { name: meetup.title, url: `/meetup/${meetup.id}` },
  ];

  const pageUrl = `https://veintiuno.lat/meetup/${meetup.id}`;
  const shareText = `${meetup.title} · ${meetup.date}`;

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: meetup.title, text: shareText, url: pageUrl });
      } catch {
        /* user cancelled */
      }
      return;
    }
    await navigator.clipboard.writeText(pageUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const iconBtn = "btn btn-secondary h-14 w-14 p-0";
  const country = getCountryByName(meetup.country);
  const longDate = format(date, "EEEE d 'de' MMMM 'de' yyyy", { locale: es });
  const ticket = meetup.ticketLink || "#";

  const facts: [string, React.ReactNode][] = [
    ["Fecha", longDate.charAt(0).toUpperCase() + longDate.slice(1)],
    ["Hora", meetup.time],
    ["Lugar", meetup.location],
    [
      "Organiza",
      organizer ? (
        <Link to={`/community/${organizer.id}`} className='link'>
          {organizer.title}
        </Link>
      ) : (
        meetup.organizedBy || meetupDetails.organizerCommunity.title
      ),
    ],
    [
      "País",
      <span className='inline-flex items-center gap-2'>
        <Flag country={meetup.country} />
        {country ? (
          <Link to={`/pais/${country.slug}`} className='link'>
            {meetup.country}
          </Link>
        ) : (
          meetup.country
        )}
      </span>,
    ],
    [
      "Tipo",
      <span className='flex flex-wrap gap-1.5'>
        <span className='chip chip-orange'>{meetup.category}</span>
        <span className='chip'>{meetup.type}</span>
      </span>,
    ],
  ];

  return (
    <>
      <SEOHead
        title={`${meetup.title} - Meetup - Veintiuno`}
        description={`Sumate a ${meetup.title}, un evento ${meetup.category.toLowerCase()} ${meetup.type.toLowerCase()} el ${meetup.date} en ${meetup.location}.`}
        keywords={[meetup.title, "meetup bitcoin", `meetup ${meetup.country.toLowerCase()}`, "evento bitcoin", "veintiuno"]}
        url={`/meetup/${meetup.id}`}
        image={`/og/meetup/${meetup.id}.jpg`}
        type="website"
        jsonLd={[
          meetupEventSchema(meetup, meetupDetails?.organizerCommunity?.title),
          breadcrumbSchema(crumbs),
        ]}
      />

      <PageHero
        crumbs={crumbs}
        badge={`${meetup.category} · ${meetup.type}`}
        title={meetup.title}
        subtitle={`${meetup.date} · ${meetup.time} · ${meetup.location}`}
        image={meetup.image}
      >
        <a href={ticket} target='_blank' rel='noopener noreferrer' className='btn btn-md btn-primary'>
          Conseguí tu entrada <ExternalLink className='h-4 w-4' />
        </a>
        <button type='button' onClick={share} className='btn btn-md btn-secondary'>
          {copied ? <Check className='h-4 w-4' /> : <Share2 className='h-4 w-4' />}
          {copied ? "¡Link copiado!" : "Compartir"}
        </button>
        <a
          href={`https://x.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(pageUrl)}`}
          target='_blank'
          rel='noopener noreferrer'
          aria-label='Compartir en X'
          className={iconBtn}
        >
          <XIcon className='h-5 w-5' />
        </a>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${pageUrl}`)}`}
          target='_blank'
          rel='noopener noreferrer'
          aria-label='Compartir en WhatsApp'
          className={iconBtn}
        >
          <MessageCircle className='h-5 w-5' />
        </a>
      </PageHero>

      {/* ---------- Article + infobox ---------- */}
      <div className='bg-white py-12 md:py-16'>
        <div className='wrap grid grid-cols-1 gap-10 lg:grid-cols-[1fr_18rem] lg:gap-12'>
          {/* Infobox first on phones, right rail on desktop */}
          <aside className='lg:order-2'>
            <Reveal className='infobox lg:sticky lg:top-24'>
              <div className='flex items-center gap-3 p-4'>
                {organizer && <CommunityAvatar community={organizer} className='h-12 w-12 shrink-0 text-xl ring-gray-100' />}
                <div className='min-w-0'>
                  <div className='line-clamp-2 font-black leading-tight text-ink-800'>{meetup.title}</div>
                  <div className='text-xs text-gray-600'>Meetup Bitcoin</div>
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
              <div className='border-t border-gray-200 p-4'>
                <a href={ticket} target='_blank' rel='noopener noreferrer' className='btn btn-sm btn-dark w-full'>
                  Conseguí tu entrada <ExternalLink className='h-4 w-4' />
                </a>
              </div>
            </Reveal>
          </aside>

          <article className='min-w-0 space-y-12 lg:order-1'>
            <ArticleSection id='acerca' title='Acerca del evento'>
              <p className='text-xl leading-relaxed text-gray-700'>{meetupDetails.description}</p>
              <p className='mt-6 flex items-center gap-2 italic text-gray-600'>
                <Lightbulb className='h-5 w-5 shrink-0 text-ink-800' />
                {meetupDetails.slogan}
              </p>
            </ArticleSection>

            <ArticleSection id='que-esperar' title='Qué esperar'>
              <Bullets items={meetupDetails.whatToExpect} />
            </ArticleSection>

            <ArticleSection id='por-que-asistir' title='Por qué asistir'>
              <Bullets items={meetupDetails.whyAttend} />
            </ArticleSection>

            {meetup.coordinates && (
              <ArticleSection id='mapa' title='Cómo llegar'>
                <CommunityMap
                  points={[
                    {
                      id: String(meetup.id),
                      lat: meetup.coordinates.latitude,
                      lng: meetup.coordinates.longitude,
                      title: meetup.title,
                      subtitle: meetup.location,
                      image: meetupDetails.organizerCommunity.avatarImage,
                    },
                  ]}
                  maxZoom={12}
                  className='h-[22rem]'
                />
              </ArticleSection>
            )}

            <ArticleSection id='organiza' title='Organiza'>
              {organizer ? (
                <CommunityCard community={organizer} compact />
              ) : (
                <p className='text-lg font-semibold text-ink-800'>{meetupDetails.organizerCommunity.title}</p>
              )}
            </ArticleSection>

            <ArticleSection id='ver-tambien' title='Ver también'>
              <ul className='space-y-2 text-lg'>
                <li>
                  <Link to='/meetups' className='link'>
                    Todos los meetups
                  </Link>
                </li>
                {country && (
                  <li>
                    <Link to={`/pais/${country.slug}`} className='link'>
                      Bitcoin en {country.name}
                    </Link>
                  </li>
                )}
                <li>
                  <Link to='/communities' className='link'>
                    Comunidades de Latinoamérica
                  </Link>
                </li>
              </ul>
            </ArticleSection>
          </article>
        </div>
      </div>

      <CtaBand
        title='¿Falta tu evento?'
        description='Si conoces un evento Bitcoin que debería estar aquí, compártelo con nosotros.'
        action={{ label: "Sumá tu evento", href: ADD_EVENT_URL, external: true }}
      />
    </>
  );
};

export default MeetupPage;
