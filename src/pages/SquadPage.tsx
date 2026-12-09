import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowDown, ArrowLeft, ArrowUpRight, Globe, GraduationCap, Home, Shield, Sword, Wrench } from "lucide-react";
import SEOHead from "../components/seo/SEOHead";
import PageHero from "../components/layout/PageHero";
import { SectionHeader, CtaBand } from "../components/ui/Section";
import CommunityCard, { CommunityAvatar } from "../components/cards/CommunityCard";
import HoloCard from "../components/cards/HoloCard";
import CommunityMap from "../components/map/CommunityMap";
import { Reveal, Stagger, StaggerItem } from "../components/motion";
import { displayClass } from "@/components/brand";
import { squads, getSquadById } from "../data/squads";
import { getSoldiersBySquad } from "../data/soldiers";
import { getCommunitiesByIds } from "../data/communities";
import { cards } from "../data/cards";
import { artists } from "../data/artists";
import type { Soldier } from "../types/Squad";
import { breadcrumbSchema, squadOrganizationSchema } from "@/lib/schema";
import { cn } from "@/lib/utils";

const ADD_COMMUNITY_URL =
  "https://github.com/veintiuno-lat/veintiuno-website/issues/new?template=add-community.yml";

const mission = [
  { icon: GraduationCap, text: "Educación" },
  { icon: Wrench, text: "Recursos y tecnología" },
  { icon: Home, text: "Espacio comunitario" },
  { icon: Globe, text: "Conexión global" },
];

/** Soldier photo; the shared placeholder (or a broken image) becomes an initial monogram. */
function SoldierAvatar({ soldier, className }: { soldier: Soldier; className?: string }) {
  const [failed, setFailed] = useState(false);
  return failed || soldier.profileImage.endsWith("soldier-placeholder.png") ? (
    <span
      role='img'
      aria-label={soldier.username}
      className={cn("flex items-center justify-center rounded-full bg-ink-800 font-display text-white", className)}
    >
      {soldier.username.charAt(0).toUpperCase()}
    </span>
  ) : (
    <img
      src={soldier.profileImage}
      alt={soldier.username}
      loading='lazy'
      decoding='async'
      onError={() => setFailed(true)}
      className={cn("rounded-full bg-gray-100 object-cover", className)}
    />
  );
}

const SquadPage: React.FC = () => {
  const { squadId } = useParams<{ squadId: string }>();
  const [hovered, setHovered] = useState<string | null>(null);

  const squad = getSquadById(squadId || "");

  if (!squad) {
    return (
      <section className='bg-white py-24 md:py-32'>
        <div className='wrap text-center'>
          <h1 className='display text-[clamp(2rem,10.5vw,3rem)] text-ink-800 md:text-7xl'>Squad no encontrado</h1>
          <p className='mt-4 text-gray-600'>El squad que buscás no existe.</p>
          <Link to='/army' className='btn btn-md btn-secondary mt-8'>
            <ArrowLeft className='h-4 w-4' /> Volver al ejército
          </Link>
        </div>
      </section>
    );
  }

  // Leader first
  const squadMembers = getSoldiersBySquad(squad.id).sort(
    (a, b) => Number(b.role === "Squad Leader") - Number(a.role === "Squad Leader")
  );
  const leaderSoldier = squadMembers.find((m) => m.role === "Squad Leader");
  const communityIds = squad.communities ?? [];
  const assignedCommunities = getCommunitiesByIds(communityIds);
  const communityCards = cards.filter((card) => communityIds.includes(card.communityId));
  const cardArtistIds = new Set(communityCards.map((card) => card.artist));
  const squadArtists = artists.filter((artist) => cardArtistIds.has(artist.id));
  const otherSquads = squads.filter((s) => s.id !== squad.id);

  const crumbs = [
    { name: "Inicio", url: "/" },
    { name: "Ejército", url: "/army" },
    { name: squad.name, url: `/squad/${squad.id}` },
  ];

  return (
    <>
      <SEOHead
        title={`${squad.name} · Squad · Veintiuno`}
        description={`Conocé al squad ${squad.name}: ${squad.soldiers} soldados liderados por ${squad.leader}. Parte del ejército Veintiuno por toda Latinoamérica.`}
        keywords={[squad.name, "squad bitcoin", "ejército veintiuno", "cruzada bitcoiner"]}
        url={`/squad/${squad.id}`}
        image={`/og/squad/${squad.id}.jpg`}
        type='website'
        jsonLd={[squadOrganizationSchema(squad), breadcrumbSchema(crumbs)]}
      />

      <PageHero
        badge='Squad'
        title={squad.name}
        subtitle={squad.description}
        crumbs={crumbs}
        icon={
          <img
            src={squad.profileImage}
            alt={squad.name}
            className='h-20 w-20 rounded-full object-cover ring-2 ring-white/20 md:h-24 md:w-24'
          />
        }
      >
        <a href='#miembros' className='btn btn-md btn-primary'>
          Ver miembros <ArrowDown className='h-4 w-4' />
        </a>
        <Link to='/army' className='btn btn-md btn-secondary'>
          <ArrowLeft className='h-4 w-4' /> Volver al ejército
        </Link>
      </PageHero>

      {/* About + infobox */}
      <section className='bg-white py-16 md:py-24'>
        <div className='wrap grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]'>
          <Reveal distance={20} duration={0.5} className='lg:sticky lg:top-24 lg:order-2'>
            <aside className='infobox' aria-label={`Ficha de ${squad.name}`}>
              <div className='flex flex-col items-center gap-3 bg-gray-50 px-4 py-6 text-center'>
                <img src={squad.profileImage} alt='' className='h-24 w-24 rounded-full object-cover ring-1 ring-gray-200' />
                <div className='text-lg font-black tracking-tight text-ink-800'>{squad.name}</div>
              </div>
              <dl>
                <div>
                  <dt>Líder</dt>
                  <dd>
                    {leaderSoldier ? (
                      <Link to={`/soldier/${leaderSoldier.id}`} className='link'>
                        {squad.leader}
                      </Link>
                    ) : (
                      squad.leader
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Soldados</dt>
                  <dd className='tabular-nums'>{squadMembers.length}</dd>
                </div>
                <div>
                  <dt>Comunidades</dt>
                  <dd>
                    {assignedCommunities.length > 0 ? (
                      <ul className='space-y-1.5'>
                        {assignedCommunities.map((c) => (
                          <li key={c.id}>
                            <Link to={`/community/${c.id}`} className='group inline-flex items-center gap-2 font-semibold text-ink-800'>
                              <CommunityAvatar community={c} className='h-6 w-6 shrink-0 text-[10px] ring-1 ring-gray-200' />
                              <span className='group-hover:underline'>{c.title}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span className='text-gray-600'>Ninguna por ahora</span>
                    )}
                  </dd>
                </div>
                {communityCards.length > 0 && (
                  <div>
                    <dt>Tarjetas</dt>
                    <dd>
                      <a href='#tarjetas' className='link tabular-nums'>
                        {communityCards.length}
                      </a>
                    </dd>
                  </div>
                )}
                {squadArtists.length > 0 && (
                  <div>
                    <dt>Artistas</dt>
                    <dd>
                      <a href='#artistas' className='link tabular-nums'>
                        {squadArtists.length}
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
            </aside>
          </Reveal>

          <Reveal distance={20} duration={0.5} className='lg:order-1'>
            <div className='eyebrow mb-4'>Sobre el squad</div>
            <h2 id='mision' className={cn(displayClass("La misión"), "scroll-mt-28 text-4xl text-ink-800 md:text-5xl")}>
              La misión
            </h2>
            <p className='mt-6 text-lg leading-relaxed text-gray-700'>
              {squad.name} es parte del ejército Veintiuno: {squadMembers.length} soldados liderados por{" "}
              <span className='font-semibold text-ink-800'>{squad.leader}</span>
              {assignedCommunities.length > 0 && <> que acompañan a {assignedCommunities.length} comunidades de la cruzada</>}.
            </p>
            <ul className='mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4'>
              {mission.map((item) => (
                <li key={item.text} className='rounded-lg border border-gray-200 bg-gray-50 p-4'>
                  <span className='flex h-10 w-10 items-center justify-center rounded-lg bg-bitcoin/[0.16] text-orange-text'>
                    <item.icon className='h-5 w-5' strokeWidth={1.75} aria-hidden='true' />
                  </span>
                  <div className='mt-3 text-sm font-semibold leading-snug text-ink-800'>{item.text}</div>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Members */}
      <section className='border-t border-gray-200 bg-gray-50 py-16 md:py-24'>
        <div className='wrap'>
          <SectionHeader
            id='miembros'
            eyebrow='Miembros'
            title='Los soldados'
            description={`${squadMembers.length} soldados que forman ${squad.name}.`}
          />
          <Stagger className='grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4' stagger={0.06}>
            {squadMembers.map((member) => {
              const leader = member.role === "Squad Leader";
              const RoleIcon = leader ? Sword : Shield;
              return (
                <StaggerItem key={member.id} distance={20} className='h-full'>
                  <Link to={`/soldier/${member.id}`} className='card card-hover group flex h-full flex-col items-center px-3 py-6 text-center'>
                    <span className='relative'>
                      <SoldierAvatar soldier={member} className='h-24 w-24 text-4xl' />
                      <span
                        className={`fi fi-${member.country} absolute bottom-0 right-0 rounded-[2px] text-lg shadow-sm ring-2 ring-white`}
                        aria-hidden='true'
                      />
                    </span>
                    <h3 className='mt-4 w-full truncate text-lg font-extrabold text-ink-800'>{member.username}</h3>
                    <span className={cn("chip mt-1.5 px-2.5 py-0.5 text-xs", leader && "bg-ink-800 text-white")}>
                      <RoleIcon className='h-3.5 w-3.5' strokeWidth={2} aria-hidden='true' />
                      {leader ? "Líder" : "Soldado"}
                    </span>
                  </Link>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>
      </section>

      {/* Supported communities + map */}
      {assignedCommunities.length > 0 && (
        <section className='bg-white py-16 md:py-24'>
          <div className='wrap'>
            <SectionHeader
              id='comunidades'
              eyebrow='Comunidades apoyadas'
              title='Dónde opera'
              description='Las comunidades de la cruzada que este squad acompaña.'
            />
            <div className='grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]'>
              <Stagger className='grid grid-cols-1 content-start gap-5 sm:grid-cols-2 lg:grid-cols-1' stagger={0.06}>
                {assignedCommunities.map((community) => (
                  <StaggerItem key={community.id} distance={20}>
                    <CommunityCard community={community} onHover={setHovered} />
                  </StaggerItem>
                ))}
              </Stagger>
              <CommunityMap
                points={assignedCommunities.map((c) => ({
                  id: c.id,
                  lat: c.latitude,
                  lng: c.longitude,
                  title: c.title,
                  subtitle: `${c.city}, ${c.country}`,
                  image: c.avatarImage,
                  href: `/community/${c.id}`,
                }))}
                highlightId={hovered}
                className='h-[28rem] lg:h-full lg:min-h-[28rem]'
              />
            </div>
          </div>
        </section>
      )}

      {/* Cards */}
      {communityCards.length > 0 && (
        <section className='border-t border-gray-200 bg-gray-50 py-16 md:py-24'>
          <div className='wrap'>
            <SectionHeader
              id='tarjetas'
              eyebrow='Tarjetas'
              title='Arte de sus comunidades'
              description='Tarjetas coleccionables creadas para las comunidades que apoya este squad.'
              link={{ to: "/cards", label: "Ver todas" }}
            />
            <div className='columns-1 gap-5 sm:columns-2 lg:columns-3'>
              {communityCards.map((card) => (
                <Reveal key={card.id} distance={20} duration={0.5} className='mb-5 break-inside-avoid'>
                  <Link to={`/card/${card.id}`} className='group block rounded-xl'>
                    <HoloCard
                      src={card.imageUrl}
                      alt={card.title || `${card.communityName} - ${card.number}`}
                      orientation={card.orientation}
                    />
                    <div className='mt-3 flex items-center justify-between gap-3 px-1 text-sm'>
                      <span className='truncate font-semibold text-ink-800 group-hover:underline'>{card.communityName}</span>
                      <span className='shrink-0 text-gray-600'>
                        #{card.number} · @{card.artist}
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Artists */}
      {squadArtists.length > 0 && (
        <section className='bg-white py-16 md:py-24'>
          <div className='wrap'>
            <SectionHeader id='artistas' eyebrow='Artistas' title='Quienes las dibujaron' link={{ to: "/artists", label: "Ver artistas" }} />
            <Stagger className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3' stagger={0.06}>
              {squadArtists.map((artist) => (
                <StaggerItem key={artist.id} distance={20}>
                  <Link to={`/artist/${artist.id}`} className='card card-hover group flex items-center gap-4 p-3 pr-4'>
                    <img
                      src={artist.profileImage}
                      alt={artist.username}
                      loading='lazy'
                      decoding='async'
                      className='h-14 w-14 shrink-0 rounded-full bg-gray-100 object-cover ring-1 ring-gray-200'
                    />
                    <div className='min-w-0 flex-1'>
                      <div className='truncate font-extrabold text-ink-800'>{artist.username}</div>
                      <div className='flex items-center gap-1.5 text-sm text-gray-600'>
                        <span className={`fi fi-${artist.country} rounded-[2px]`} aria-hidden='true' />
                        {artist.completedCards}/{artist.totalCards} tarjetas
                      </div>
                    </div>
                    <ArrowUpRight className='h-4 w-4 shrink-0 text-gray-500 transition duration-300 ease-brand group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink-800' />
                  </Link>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      )}

      {/* See also */}
      <section className='border-t border-gray-200 bg-white py-12 md:py-16'>
        <div className='wrap'>
          <h2 id='ver-tambien' className='scroll-mt-28 text-2xl font-black tracking-tight text-ink-800'>
            Ver también
          </h2>
          <ul className='mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4'>
            {otherSquads.map((s) => (
              <li key={s.id}>
                <Link to={`/squad/${s.id}`} className='card card-hover group flex items-center gap-3 p-3'>
                  <img src={s.profileImage} alt='' loading='lazy' decoding='async' className='h-11 w-11 shrink-0 rounded-full object-cover ring-1 ring-gray-200' />
                  <div className='min-w-0'>
                    <div className='truncate font-extrabold text-ink-800'>{s.name}</div>
                    <div className='truncate text-sm text-gray-600'>Líder {s.leader}</div>
                  </div>
                </Link>
              </li>
            ))}
            <li>
              <Link to='/army' className='card card-hover flex h-full items-center gap-3 p-3 font-semibold text-ink-800'>
                <ArrowLeft className='h-4 w-4 shrink-0' aria-hidden='true' /> Todo el ejército
              </Link>
            </li>
          </ul>
        </div>
      </section>

      <CtaBand
        title='¿Falta tu comunidad?'
        description='Si conocés una comunidad Bitcoin only que debería estar acá, compartila con nosotros.'
        action={{ label: "Agregá la comunidad", href: ADD_COMMUNITY_URL, external: true }}
      />
    </>
  );
};

export default SquadPage;
