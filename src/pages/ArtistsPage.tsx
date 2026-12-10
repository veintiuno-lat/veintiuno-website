import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, ArrowDown, ExternalLink } from "lucide-react";
import SEOHead from "../components/seo/SEOHead";
import { artists, getUniqueCountries } from "../data/artists";
import { cards } from "../data/cards";
import { Artist } from "../types/Artist";
import PageHero from "../components/layout/PageHero";
import { Flag } from "../components/cards/CommunityCard";
import { CtaBand } from "../components/ui/Section";
import { AnimatedCounter, Reveal } from "../components/motion";
import { cn } from "@/lib/utils";

// NOTE: Original Tally form (https://tally.so/r/nGWKk2) returns 404.
// Form is unavailable until official replacement is provided.
// Contact form (mOv75R) exists but is NOT a verified equivalent for artist submissions.
const TALLY_URL: string | null = null;
const CONTACT_URL = "https://tally.so/r/mOv75R";

const countries = getUniqueCountries();
const countryCounts = artists.reduce<Record<string, number>>((acc, a) => {
  acc[a.countryName] = (acc[a.countryName] ?? 0) + 1;
  return acc;
}, {});

// Collage layout: center avatar + orbiting ones (percent of the square)
const spots = [
  { left: 50, top: 50, size: 40 },
  { left: 18, top: 27, size: 25 },
  { left: 81, top: 23, size: 27 },
  { left: 84, top: 72, size: 22 },
  { left: 21, top: 75, size: 27 },
  { left: 50, top: 10, size: 16 },
  { left: 54, top: 91, size: 15 },
];

function AvatarCollage() {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden='true' className='relative mx-auto aspect-square w-full max-w-[20rem] sm:max-w-md'>
      <div className='absolute inset-[8%] rounded-full border border-white/[0.06]' />
      <div className='absolute inset-[24%] rounded-full border border-white/10' />
      {artists.slice(0, spots.length).map((a, i) => {
        const s = spots[i];
        return (
          <div
            key={a.id}
            className='absolute -translate-x-1/2 -translate-y-1/2'
            style={{ left: `${s.left}%`, top: `${s.top}%`, width: `${s.size}%`, zIndex: i === 0 ? 10 : 1 }}
          >
            <motion.img
              src={a.profileImage}
              alt=''
              decoding='async'
              animate={reduce ? undefined : { y: [0, -10, 0] }}
              transition={{ duration: 5 + i * 0.7, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 }}
              className='aspect-square w-full rounded-full bg-ink-800 object-cover shadow-lg ring-4 ring-ink-950'
            />
          </div>
        );
      })}
    </div>
  );
}

const ArtistsPage: React.FC = () => {
  const [selectedCountry, setSelectedCountry] = useState<string>("");

  const filteredArtists = artists.filter(
    (artist) => !selectedCountry || artist.countryName === selectedCountry
  );

  return (
    <>
      <SEOHead
        title='Artistas Bitcoin LATAM · Veintiuno'
        description='Conocé a los artistas que crean cards Bitcoin únicas para las comunidades de Latinoamérica. Arte digital y diseño bitcoiner regional.'
        keywords={[
          "artistas bitcoin",
          "arte bitcoin",
          "cards bitcoin",
          "diseñadores bitcoin",
          "bitcoin latinoamerica",
          "veintiuno",
        ]}
        url='/artists'
        type='website'
      />

      <PageHero
        badge='Creadores Bitcoin'
        title='Artistas'
        subtitle='Cada artista tiene su propia colección distribuida entre diferentes comunidades.'
        aside={<AvatarCollage />}
        stats={[
          { value: <AnimatedCounter to={artists.length} />, label: "Artistas" },
          { value: <AnimatedCounter to={countries.length} />, label: "Países" },
          { value: <AnimatedCounter to={cards.length} />, label: "Cards" },
        ]}
      >
        {TALLY_URL ? (
          <a href={TALLY_URL} target='_blank' rel='noopener noreferrer' className='btn btn-md btn-primary'>
            Sumate como artista <ExternalLink className='h-4 w-4' />
          </a>
        ) : (
          <span className='btn btn-md btn-secondary cursor-not-allowed opacity-60' title='Formulario temporalmente no disponible'>
            <AlertTriangle className='h-4 w-4' /> Formulario no disponible
          </span>
        )}
        <a href='#artistas' className='btn btn-md btn-secondary'>
          Ver artistas <ArrowDown className='h-4 w-4' />
        </a>
      </PageHero>

      <section id='artistas' aria-labelledby='artistas-titulo' className='scroll-mt-14 bg-gray-50 py-16 md:py-24 lg:scroll-mt-[72px]'>
        <div className='wrap-wide'>
          <h2 id='artistas-titulo' className='sr-only'>
            Directorio de artistas
          </h2>
          {/* Country chips */}
          <div className='flex flex-wrap items-center gap-2' role='group' aria-label='Filtrar por país'>
            <button
              onClick={() => setSelectedCountry("")}
              aria-pressed={!selectedCountry}
              className={cn("chip-btn", !selectedCountry && "chip-active")}
            >
              Todos <span className='text-xs opacity-70'>{artists.length}</span>
            </button>
            {countries.map((c) => (
              <button
                key={c}
                onClick={() => setSelectedCountry(selectedCountry === c ? "" : c)}
                aria-pressed={selectedCountry === c}
                className={cn("chip-btn", selectedCountry === c && "chip-active")}
              >
                <Flag country={c} />
                {c}
                <span className='text-xs opacity-70'>{countryCounts[c]}</span>
              </button>
            ))}
          </div>

          <p aria-live='polite' className='mt-6 text-sm text-gray-600'>
            <span className='font-extrabold text-ink-800'>{filteredArtists.length}</span>{" "}
            {filteredArtists.length === 1 ? "artista" : "artistas"}
            {selectedCountry && ` en ${selectedCountry}`}
          </p>

          <ul className='mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-5 lg:grid-cols-4 xl:grid-cols-5'>
            {filteredArtists.map((artist, i) => (
              <li key={artist.id}>
                <Reveal distance={20} duration={0.5} delay={(i % 5) * 0.06} className='h-full'>
                  <ArtistCard artist={artist} />
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {TALLY_URL ? (
        <CtaBand
          title='Sumate como artista'
          description='Ilustrá la card de una comunidad Bitcoin y llevá tu arte a toda Latinoamérica.'
          action={{ label: "Postulate", href: TALLY_URL, external: true }}
        />
      ) : (
        <CtaBand
          title='Sumate como artista'
          description='El formulario de artistas está temporalmente no disponible. Contactanos para más información.'
          action={{ label: "Contactanos", href: CONTACT_URL, external: true }}
        />
      )}
    </>
  );
};

/** Portrait card: photo, name, country chip and collection progress. */
const ArtistCard: React.FC<{ artist: Artist }> = ({ artist }) => {
  const progress = artist.totalCards ? Math.min(1, artist.completedCards / artist.totalCards) : 0;
  return (
    <Link to={`/artist/${artist.id}`} className='card card-hover group flex h-full flex-col overflow-hidden'>
      {/* Profile art ships as round PNGs: show them as round portraits on a Gray 50 plate. */}
      <div className='border-b border-gray-200 bg-gray-50 p-5'>
        <img
          src={artist.profileImage}
          alt=''
          loading='lazy'
          decoding='async'
          className='aspect-square w-full rounded-full object-cover shadow-sm transition duration-700 ease-brand group-hover:scale-105'
        />
      </div>
      <div className='flex flex-1 flex-col p-4'>
        <h3 className='truncate text-base font-black tracking-tight text-ink-800 md:text-lg'>{artist.username}</h3>
        <span className='chip mt-2 self-start px-2.5 text-xs'>
          <Flag country={artist.countryName} />
          {artist.countryName}
        </span>
        <div className='mt-auto pt-4'>
          <div className='flex items-baseline justify-between text-xs text-gray-600'>
            <span>Cards</span>
            <span className='font-display text-sm text-ink-800'>
              {artist.completedCards}/{artist.totalCards}
            </span>
          </div>
          <div className='mt-1.5 h-1 overflow-hidden rounded-full bg-gray-200' aria-hidden='true'>
            <div className='h-full rounded-full bg-bitcoin' style={{ width: `${progress * 100}%` }} />
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ArtistsPage;
