import React from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowDown, ArrowLeft, ExternalLink, Instagram } from "lucide-react";
import SEOHead from "../components/seo/SEOHead";
import { artists } from "../data/artists";
import { getCardsByArtist } from "../data/cards";
import { communities } from "../data/communities";
import { NostrIcon } from "../components/icons/nostr";
import { X as XIcon } from "../components/icons/x";
import { ArtistRow, CardGrid } from "../components/ArtistCardDetail";
import CommunityCard, { Flag } from "../components/cards/CommunityCard";
import { SectionHeader } from "../components/ui/Section";
import { Reveal } from "../components/motion";
import PageHero from "../components/layout/PageHero";
import { breadcrumbSchema, personSchema } from "@/lib/schema";


const ArtistPage: React.FC = () => {
  const { artistId } = useParams<{ artistId: string }>();

  // Find the artist by ID
  const artist = artists.find((a) => a.id === artistId);

  if (!artist) {
    return (
      <section className='flex min-h-[70vh] items-center justify-center bg-gray-50 px-4 py-20'>
        <div className='card flex max-w-md flex-col items-center gap-4 px-8 py-16 text-center'>
          <h1 className='display text-4xl text-ink-800'>Artista no encontrado</h1>
          <p className='text-gray-600'>El artista que buscás no existe.</p>
          <Link to='/artists' className='btn btn-sm btn-primary'>
            <ArrowLeft className='h-4 w-4' /> Volver a Artistas
          </Link>
        </div>
      </section>
    );
  }

  const artistCards = getCardsByArtist(artist.id);
  const supported = communities.filter((c) => artist.communities.includes(c.id));
  const progress = artist.totalCards ? Math.round((artist.completedCards / artist.totalCards) * 100) : 0;

  const socials = [
    { href: artist.socialLinks?.website, label: "Website", icon: <ExternalLink className='h-4 w-4' /> },
    { href: artist.socialLinks?.instagram, label: "Instagram", icon: <Instagram className='h-4 w-4' /> },
    { href: artist.socialLinks?.twitter, label: "X (Twitter)", icon: <XIcon className='h-4 w-4' /> },
    { href: artist.socialLinks?.nostr, label: "Nostr", icon: <NostrIcon className='h-4 w-4' /> },
  ].filter((s) => s.href);

  // Ver también: other artists, same country first
  const sameCountry = (a: (typeof artists)[number]) => Number(a.countryName === artist.countryName);
  const related = artists
    .filter((a) => a.id !== artist.id)
    .sort((a, b) => sameCountry(b) - sameCountry(a))
    .slice(0, 4);

  const crumbs = [
    { name: "Inicio", url: "/" },
    { name: "Artistas", url: "/artists" },
    { name: artist.username, url: `/artist/${artist.id}` },
  ];

  return (
    <>
      <SEOHead
        title={`${artist.username} · Artista Bitcoin · Veintiuno`}
        description={`Conocé a ${artist.username}, artista bitcoiner de ${artist.countryName} con ${artist.completedCards}/${artist.totalCards} cards en la red Veintiuno.`}
        keywords={[
          artist.username,
          "artista bitcoin",
          "arte bitcoin",
          "cards bitcoin",
          artist.countryName.toLowerCase(),
        ]}
        url={`/artist/${artist.id}`}
        image={`/og/artist/${artist.id}.jpg`}
        type='website'
        jsonLd={[personSchema(artist, "artist"), breadcrumbSchema(crumbs)]}
      />

      <PageHero
        crumbs={crumbs}
        badge='Artista'
        title={artist.username}
        subtitle={
          <span className='inline-flex items-center gap-2'>
            <Flag country={artist.countryName} />
            {artist.countryName} · {artist.completedCards}/{artist.totalCards} cards
          </span>
        }
      />

      {/* Bio + infobox */}
      <section className='bg-white py-16 md:py-24'>
        <div className='wrap grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_20rem] lg:gap-14'>
          <aside aria-label={`Ficha de ${artist.username}`} className='infobox lg:order-2'>
            <div className='bg-gray-50 p-6'>
              <img
                src={artist.profileImage}
                alt={artist.username}
                fetchPriority='high'
                className='mx-auto aspect-square w-full max-w-[16rem] rounded-full object-cover shadow-sm'
              />
            </div>
            <div className='px-4 py-3 font-extrabold text-ink-800'>{artist.username}</div>
            <dl>
              <div>
                <dt>País</dt>
                <dd className='flex items-center gap-2'>
                  <Flag country={artist.countryName} />
                  {artist.countryName}
                </dd>
              </div>
              <div>
                <dt>Cards</dt>
                <dd>
                  <span className='font-display text-base'>
                    {artist.completedCards}/{artist.totalCards}
                  </span>
                  <div className='mt-1.5 h-1 overflow-hidden rounded-full bg-gray-200' aria-hidden='true'>
                    <div className='h-full rounded-full bg-bitcoin' style={{ width: `${progress}%` }} />
                  </div>
                </dd>
              </div>
              <div>
                <dt>Completado</dt>
                <dd>{progress}%</dd>
              </div>
              <div>
                <dt>Comunidades</dt>
                <dd>{supported.length}</dd>
              </div>
              {socials.length > 0 && (
                <div>
                  <dt>Redes</dt>
                  <dd>
                    <ul className='space-y-1'>
                      {socials.map((s) => (
                        <li key={s.label}>
                          <a href={s.href} target='_blank' rel='noopener noreferrer' className='link inline-flex items-center gap-1.5'>
                            {s.icon}
                            {s.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
            </dl>
          </aside>

          <div className='lg:order-1'>
            <div className='eyebrow mb-4'>Sobre</div>
            <h2 id='bio' className='scroll-mt-28 text-3xl font-black tracking-tight text-ink-800 md:text-4xl'>
              Biografía
            </h2>
            <p className='mt-4 max-w-2xl text-lg leading-relaxed text-gray-700'>
              {artist.bio ||
                `${artist.username} es un artista digital especializado en crear arte inspirado en Bitcoin. Su trabajo explora temas de descentralización, libertad financiera y la revolución digital que Bitcoin representa para América Latina.`}
            </p>
            <div className='mt-8 flex flex-wrap gap-3'>
              <a href='#cards' className='btn btn-md btn-dark'>
                Ver sus cards <ArrowDown className='h-4 w-4' />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Cards */}
      <section className='bg-gray-50 py-16 md:py-24'>
        <div className='wrap-wide'>
          <SectionHeader eyebrow='Colección' title='Sus cards' id='cards' />
          {artistCards.length > 0 ? (
            <CardGrid cards={artistCards} />
          ) : (
            <div className='card px-6 py-16 text-center text-gray-600'>Este artista todavía no tiene cards publicadas.</div>
          )}
        </div>
      </section>

      {/* Supported communities */}
      {supported.length > 0 && (
        <section className='bg-white py-16 md:py-24'>
          <div className='wrap-wide'>
            <SectionHeader eyebrow='Red' title='Comunidades que apoya' id='comunidades' />
            <ul className='grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
              {supported.map((c, i) => (
                <li key={c.id}>
                  <Reveal distance={20} duration={0.5} delay={(i % 4) * 0.06} className='h-full'>
                    <CommunityCard community={c} />
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Ver también */}
      <section aria-labelledby='ver-tambien' className='bg-gray-50 py-16 md:py-20'>
        <div className='wrap'>
          <h2 id='ver-tambien' className='scroll-mt-28 text-2xl font-black tracking-tight text-ink-800 md:text-3xl'>
            Ver también
          </h2>
          {related.length > 0 && (
            <ul className='mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2'>
              {related.map((a) => (
                <li key={a.id}>
                  <ArtistRow artist={a} />
                </li>
              ))}
            </ul>
          )}
          <p className='mt-6 flex flex-wrap gap-x-6 gap-y-2'>
            <Link to='/artists' className='link'>
              Todos los artistas
            </Link>
            <Link to='/cards' className='link'>
              Colección de cards
            </Link>
          </p>
        </div>
      </section>
    </>
  );
};

export default ArtistPage;
