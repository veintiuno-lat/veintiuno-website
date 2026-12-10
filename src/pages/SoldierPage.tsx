import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, ExternalLink, Github, Instagram, Shield, Sword } from "lucide-react";
import SEOHead from "../components/seo/SEOHead";
import PageHero from "../components/layout/PageHero";
import { getSoldierById, getSoldiersBySquad } from "../data/soldiers";
import { getSquadById } from "../data/squads";
import { getCommunitiesByIds } from "../data/communities";
import type { Soldier } from "../types/Squad";
import { breadcrumbSchema, soldierPersonSchema } from "@/lib/schema";
import CommunityCard from "../components/cards/CommunityCard";
import { Reveal, Stagger, StaggerItem } from "../components/motion";
import { NostrIcon } from "../components/icons/nostr";
import { X as XIcon } from "../components/icons/x";
import { cn } from "@/lib/utils";

const socials = [
  { key: "website", label: "Website", Icon: ExternalLink },
  { key: "instagram", label: "Instagram", Icon: Instagram },
  { key: "twitter", label: "Twitter X", Icon: XIcon },
  { key: "nostr", label: "Nostr", Icon: NostrIcon },
  { key: "github", label: "Github", Icon: Github },
] as const;

/** Soldier photo; the shared placeholder (or a broken image) becomes an initial monogram. */
function SoldierAvatar({ soldier, className, eager }: { soldier: Soldier; className?: string; eager?: boolean }) {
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
      loading={eager ? undefined : "lazy"}
      decoding='async'
      onError={() => setFailed(true)}
      className={cn("rounded-full bg-gray-100 object-cover", className)}
    />
  );
}

const SoldierPage: React.FC = () => {
  const { soldierId } = useParams<{ soldierId: string }>();

  const soldier = getSoldierById(soldierId || "");

  if (!soldier) {
    return (
      <section className='bg-white py-24 md:py-32'>
        <div className='wrap text-center'>
          <h1 className='display text-[clamp(2rem,10.5vw,3rem)] text-ink-800 md:text-7xl'>Soldado no encontrado</h1>
          <p className='mt-4 text-gray-600'>El soldado que buscás no existe.</p>
          <Link to='/army' className='btn btn-md btn-secondary mt-8'>
            <ArrowLeft className='h-4 w-4' /> Volver al ejército
          </Link>
        </div>
      </section>
    );
  }

  const squad = getSquadById(soldier.squadId);
  const squadMates = squad ? getSoldiersBySquad(squad.id).filter((m) => m.id !== soldier.id) : [];
  const supportedCommunities = squad?.communities ? getCommunitiesByIds(squad.communities) : [];
  const leader = soldier.role === "Squad Leader";
  const RoleIcon = leader ? Sword : Shield;
  const roleLabel = leader ? "Líder de squad" : "Soldado";
  const links = socials.filter((s) => soldier.socialLinks?.[s.key]);

  const crumbs = [
    { name: "Inicio", url: "/" },
    { name: "Ejército", url: "/army" },
    { name: soldier.username, url: `/soldier/${soldier.id}` },
  ];

  return (
    <>
      <SEOHead
        title={`${soldier.username} · Soldado · Veintiuno`}
        description={`Conocé a ${soldier.username}, ${soldier.role} del ejército Veintiuno en ${soldier.countryName}. La cruzada bitcoiner por toda Latinoamérica.`}
        keywords={[soldier.username, "soldado bitcoin", "ejército veintiuno", "cruzada bitcoiner", soldier.countryName.toLowerCase()]}
        url={`/soldier/${soldier.id}`}
        image={`/og/soldier/${soldier.id}.jpg`}
        type='website'
        jsonLd={[soldierPersonSchema(soldier), breadcrumbSchema(crumbs)]}
      />

      <PageHero
        badge={roleLabel}
        title={soldier.username}
        crumbs={crumbs}
        icon={<SoldierAvatar soldier={soldier} eager className='h-20 w-20 text-3xl ring-2 ring-white/20 md:h-24 md:w-24 md:text-4xl' />}
        subtitle={
          <span className='flex flex-wrap items-center gap-x-3 gap-y-1'>
            <span className='inline-flex items-center gap-2'>
              <span className={`fi fi-${soldier.country} rounded-[2px]`} aria-hidden='true' />
              {soldier.countryName}
            </span>
            {squad && (
              <>
                <span aria-hidden='true'>·</span>
                <Link to={`/squad/${squad.id}`} className='link'>
                  {squad.name}
                </Link>
              </>
            )}
          </span>
        }
      />

      {/* Profile: infobox + bio + communities */}
      <section className='bg-white py-16 md:py-24'>
        <div className='wrap grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]'>
          <Reveal distance={20} duration={0.5} className='lg:sticky lg:top-24 lg:order-2'>
            <aside className='infobox' aria-label={`Ficha de ${soldier.username}`}>
              <div className='flex flex-col items-center gap-3 bg-gray-50 px-4 py-6 text-center'>
                <SoldierAvatar soldier={soldier} eager className='h-28 w-28 text-5xl' />
                <div className='text-lg font-black tracking-tight text-ink-800'>{soldier.username}</div>
              </div>
              <dl>
                <div>
                  <dt>Rol</dt>
                  <dd className='inline-flex items-center gap-1.5'>
                    <RoleIcon className='h-4 w-4 shrink-0' strokeWidth={2} aria-hidden='true' />
                    {roleLabel}
                  </dd>
                </div>
                <div>
                  <dt>Squad</dt>
                  <dd>
                    {squad ? (
                      <Link to={`/squad/${squad.id}`} className='link'>
                        {squad.name}
                      </Link>
                    ) : (
                      soldier.squadId
                    )}
                  </dd>
                </div>
                <div>
                  <dt>País</dt>
                  <dd className='inline-flex items-center gap-2'>
                    <span className={`fi fi-${soldier.country} rounded-[2px]`} aria-hidden='true' />
                    {soldier.countryName}
                  </dd>
                </div>
                {links.length > 0 && (
                  <div>
                    <dt>Redes</dt>
                    <dd className='flex flex-wrap gap-2'>
                      {links.map(({ key, label, Icon }) => (
                        <a
                          key={key}
                          href={soldier.socialLinks![key]}
                          target='_blank'
                          rel='noopener noreferrer'
                          title={label}
                          aria-label={label}
                          className='flex h-11 w-11 items-center justify-center rounded-lg border border-gray-200 text-gray-700 transition-colors duration-200 hover:border-gray-400 hover:text-ink-800'
                        >
                          <Icon className='h-5 w-5' />
                        </a>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
            </aside>
          </Reveal>

          <div className='min-w-0 lg:order-1'>
            <Reveal distance={20} duration={0.5}>
              <h2 id='bio' className='scroll-mt-28 text-3xl font-black tracking-tight text-ink-800'>
                Bio
              </h2>
              <p className='mt-4 text-lg leading-relaxed text-gray-700'>
                {soldier.bio ||
                  `${soldier.username} es un soldado especializado en el ejército Veintiuno, contribuyendo con su experiencia y dedicación a la misión de promover Bitcoin en América Latina.`}
              </p>
            </Reveal>

            <div className='mt-14 border-t border-gray-200 pt-10'>
              <div className='eyebrow mb-3'>Comunidades apoyadas</div>
              <h2 id='comunidades' className='scroll-mt-28 text-3xl font-black tracking-tight text-ink-800'>
                Por quién pelea
              </h2>
              {squad && <p className='mt-2 text-gray-600'>Las comunidades que acompaña {squad.name}.</p>}
              {supportedCommunities.length > 0 ? (
                <Stagger className='mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2' stagger={0.06}>
                  {supportedCommunities.map((community) => (
                    <StaggerItem key={community.id} distance={20}>
                      <CommunityCard community={community} />
                    </StaggerItem>
                  ))}
                </Stagger>
              ) : (
                <p className='card mt-6 px-6 py-10 text-center text-gray-600'>Este soldado no tiene comunidades asignadas actualmente.</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* See also: same squad */}
      {squad && (
        <section className='border-t border-gray-200 bg-gray-50 py-12 md:py-16'>
          <div className='wrap'>
            <h2 id='ver-tambien' className='scroll-mt-28 text-2xl font-black tracking-tight text-ink-800'>
              Ver también
            </h2>
            <p className='mt-1 text-gray-600'>
              Más soldados de{" "}
              <Link to={`/squad/${squad.id}`} className='link'>
                {squad.name}
              </Link>
              .
            </p>
            <ul className='mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
              {squadMates.map((m) => {
                const mateLeader = m.role === "Squad Leader";
                return (
                  <li key={m.id}>
                    <Link to={`/soldier/${m.id}`} className='card card-hover group flex items-center gap-3 p-3'>
                      <SoldierAvatar soldier={m} className='h-11 w-11 shrink-0 text-lg' />
                      <div className='min-w-0 flex-1'>
                        <div className='truncate font-extrabold text-ink-800'>{m.username}</div>
                        <div className='truncate text-sm text-gray-600'>{mateLeader ? "Líder de squad" : "Soldado"}</div>
                      </div>
                      <span className={`fi fi-${m.country} shrink-0 rounded-[2px]`} aria-hidden='true' />
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link to='/army' className='card card-hover flex h-full min-h-[4.25rem] items-center gap-3 p-3 font-semibold text-ink-800'>
                  <ArrowLeft className='h-4 w-4 shrink-0' aria-hidden='true' /> Todo el ejército
                </Link>
              </li>
            </ul>
          </div>
        </section>
      )}
    </>
  );
};

export default SoldierPage;
