import React from "react";
import { useParams, Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import SEOHead from "../components/seo/SEOHead";
import { cards, getCardById } from "../data/cards";
import { getCommunityById } from "../data/communities";
import { getArtistById } from "../data/artists";
import type { Card } from "../types/Card";
import { breadcrumbSchema, cardArtworkSchema } from "@/lib/schema";
import Breadcrumbs from "../components/Breadcrumbs";
import HoloCard from "../components/cards/HoloCard";
import { CommunityAvatar, Flag } from "../components/cards/CommunityCard";
import { CardGrid } from "../components/ArtistCardDetail";
import { Aurora, displayClass } from "@/components/brand";
import CommunityMap from "../components/map/CommunityMap";
import { cn } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;

// Infobox rows on the dark stage (.infobox ships light-only colors).
const darkInfobox =
  "infobox border-white/10 bg-ink-800/80 shadow-none backdrop-blur-sm [&_dd]:text-white [&_dl>div]:border-white/10 [&_dt]:text-gray-400";

function MoreRow({ title, link, items }: { title: string; link?: { to: string; label: string }; items: Card[] }) {
  if (!items.length) return null;
  return (
    <div>
      <div className='mb-6 flex items-end justify-between gap-4'>
        <h3 className='text-2xl font-black tracking-tight text-ink-800 md:text-3xl'>{title}</h3>
        {link && (
          <Link to={link.to} className='btn-link group inline-flex shrink-0 items-center gap-2 text-sm'>
            {link.label}
            <ArrowRight className='h-4 w-4 transition-transform duration-300 ease-brand group-hover:translate-x-1' />
          </Link>
        )}
      </div>
      <CardGrid cards={items} />
    </div>
  );
}

const CardPage: React.FC = () => {
  const { cardId } = useParams<{ cardId: string }>();
  const reduce = useReducedMotion();

  // Find the card by ID
  const card = getCardById(cardId || "");

  if (!card) {
    return (
      <section className='flex min-h-[70vh] items-center justify-center bg-gray-50 px-4 py-20'>
        <div className='card flex max-w-md flex-col items-center gap-4 px-8 py-16 text-center'>
          <h1 className='display text-4xl text-ink-800'>Tarjeta no encontrada</h1>
          <p className='text-gray-600'>La tarjeta que buscás no existe.</p>
          <Link to='/cards' className='btn btn-sm btn-primary'>
            <ArrowLeft className='h-4 w-4' /> Volver a Cards
          </Link>
        </div>
      </section>
    );
  }

  const community = getCommunityById(card.communityId);
  const title = card.title || card.number;
  const artist = getArtistById(card.artist);

  // Card coordinates, falling back to the community location
  const points = (
    card.coordinates?.length
      ? card.coordinates
      : community
        ? [{ latitude: community.latitude, longitude: community.longitude }]
        : []
  ).map((c, i) => ({
    id: `${card.id}-${i}`,
    lat: c.latitude,
    lng: c.longitude,
    title: card.communityName,
    subtitle: card.location,
    image: community?.avatarImage,
    href: community ? `/community/${community.id}` : undefined,
  }));

  const moreByArtist = cards.filter((c) => c.artist === card.artist && c.id !== card.id).slice(0, 4);
  const moreByCommunity = cards
    .filter((c) => c.communityId === card.communityId && c.id !== card.id && c.artist !== card.artist)
    .slice(0, 4);

  const crumbs = [
    { name: "Inicio", url: "/" },
    { name: "Cards", url: "/cards" },
    { name: card.title || card.number, url: `/card/${card.id}` },
  ];

  return (
    <>
      <SEOHead
        title={`${card.title || card.number} · Card · Veintiuno`}
        description={`Card Bitcoin de ${card.artist} para ${card.communityName} en ${card.location}. Parte de la colección Veintiuno.`}
        keywords={[
          card.title || card.number,
          "card bitcoin",
          "arte bitcoin",
          card.artist,
          card.communityName,
        ]}
        url={`/card/${card.id}`}
        image={`/og/card/${card.id}.jpg`}
        type='website'
        jsonLd={[cardArtworkSchema(card), breadcrumbSchema(crumbs)]}
      />

      {/* Stage: the card on Ink with a subtle aurora, its infobox beside it */}
      <section className='on-dark relative isolate overflow-hidden bg-ink-950 pb-16 pt-8 md:pb-24 md:pt-10'>
        <Aurora grid={false} className='opacity-70' />
        <div className='wrap'>
          <Breadcrumbs items={crumbs} className='mb-8 md:mb-12' />

          <div className='grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14'>
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease }}
            >
              <HoloCard
                src={card.imageUrl}
                alt={card.title || `${card.communityName} - ${card.number}`}
                orientation={card.orientation}
                className={cn("mx-auto", card.orientation === "landscape" ? "max-w-2xl" : "max-w-xs sm:max-w-sm")}
              />
            </motion.div>

            <motion.div
              initial={reduce ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease }}
            >
              <div className='eyebrow mb-4'>Obra n° {card.number}</div>
              <h1 className={cn(displayClass(title), "text-[clamp(2rem,8vw,3rem)] text-white")}>{title}</h1>
              {card.description && <p className='mt-4 text-lg leading-relaxed text-gray-300'>{card.description}</p>}

              <aside aria-label='Ficha de la card' className={cn(darkInfobox, "mt-8")}>
                <div className='px-4 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-gray-400'>Ficha</div>
                <dl>
                  <div>
                    <dt>Comunidad</dt>
                    <dd>
                      {community ? (
                        <Link to={`/community/${community.id}`} className='link inline-flex items-center gap-2'>
                          <CommunityAvatar community={community} className='h-6 w-6 shrink-0 text-[10px] ring-1 ring-white/20' />
                          {card.communityName}
                        </Link>
                      ) : (
                        card.communityName
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt>Artista</dt>
                    <dd>
                      {artist ? (
                        <Link to={`/artist/${artist.id}`} className='link inline-flex items-center gap-2'>
                          <Flag country={artist.countryName} className='shrink-0' />
                          {artist.username}
                        </Link>
                      ) : (
                        card.artist
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt>Obra n°</dt>
                    <dd className='font-display text-base'>{card.number}</dd>
                  </div>
                  <div>
                    <dt>Orientación</dt>
                    <dd>{card.orientation === "landscape" ? "Horizontal" : "Vertical"}</dd>
                  </div>
                  <div>
                    <dt>Ubicación</dt>
                    <dd className='flex items-start gap-1.5'>
                      <MapPin aria-hidden='true' className='mt-0.5 h-4 w-4 shrink-0 text-gray-400' />
                      {card.location}
                    </dd>
                  </div>
                </dl>
              </aside>
            </motion.div>
          </div>
        </div>
      </section>

      {points.length > 0 && (
        <section aria-labelledby='donde' className='bg-white py-16 md:py-24'>
          <div className='wrap'>
            <div className='eyebrow mb-4'>Ubicación</div>
            <h2 id='donde' className='scroll-mt-28 text-3xl font-black tracking-tight text-ink-800 md:text-4xl'>
              ¿Dónde la encuentro?
            </h2>
            <p className='mt-2 text-gray-600'>{card.location}</p>
            <CommunityMap points={points} className='mt-8 h-80' maxZoom={10} />
          </div>
        </section>
      )}

      {(moreByArtist.length > 0 || moreByCommunity.length > 0) && (
        <section aria-labelledby='ver-tambien' className='bg-gray-50 py-16 md:py-24'>
          <div className='wrap-wide'>
            <h2 id='ver-tambien' className='display mb-10 scroll-mt-28 text-[clamp(2.25rem,9vw,3rem)] text-ink-800 md:mb-14 md:text-6xl'>
              Ver también
            </h2>
            <div className='space-y-16'>
              <MoreRow
                title={`Más de ${artist?.username ?? card.artist}`}
                link={artist ? { to: `/artist/${artist.id}`, label: "Ver artista" } : undefined}
                items={moreByArtist}
              />
              <MoreRow
                title={`Más de ${card.communityName}`}
                link={community ? { to: `/community/${community.id}`, label: "Ver comunidad" } : undefined}
                items={moreByCommunity}
              />
            </div>
          </div>
        </section>
      )}
    </>
  );
};

export default CardPage;
