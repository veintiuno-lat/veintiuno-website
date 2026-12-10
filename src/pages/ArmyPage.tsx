import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUpRight, LayoutGrid, List, Shield, Sword } from "lucide-react";
import SEOHead from "../components/seo/SEOHead";
import PageHero from "../components/layout/PageHero";
import { SectionHeader } from "../components/ui/Section";
import { CommunityAvatar } from "../components/cards/CommunityCard";
import { AnimatedCounter, Stagger, StaggerItem } from "../components/motion";
import { squads, getSquadById } from "../data/squads";
import { soldiers, getSoldiersBySquad } from "../data/soldiers";
import { getCommunitiesByIds } from "../data/communities";
import type { Soldier, Squad } from "../types/Squad";
import { cn } from "@/lib/utils";

const supportedCommunityCount = new Set(squads.flatMap((s) => s.communities ?? [])).size;

const roleFilters = [
  { id: "all", label: "Todos" },
  { id: "squad leader", label: "Líderes" },
  { id: "soldier", label: "Soldados" },
];

const isLeader = (s: Soldier) => s.role === "Squad Leader";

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

function RoleChip({ soldier, className }: { soldier: Soldier; className?: string }) {
  const leader = isLeader(soldier);
  const Icon = leader ? Sword : Shield;
  return (
    <span className={cn("chip px-2.5 py-0.5 text-xs", leader && "bg-ink-800 text-white", className)}>
      <Icon className='h-3.5 w-3.5' strokeWidth={2} aria-hidden='true' />
      {leader ? "Líder" : "Soldado"}
    </span>
  );
}

const SquadCard: React.FC<{ squad: Squad }> = ({ squad }) => {
  const members = getSoldiersBySquad(squad.id);
  const supported = getCommunitiesByIds(squad.communities ?? []);

  return (
    <Link to={`/squad/${squad.id}`} className='card card-hover group flex h-full flex-col p-5'>
      <div className='flex items-center gap-4'>
        <img
          src={squad.profileImage}
          alt=''
          loading='lazy'
          decoding='async'
          className='h-16 w-16 shrink-0 rounded-full bg-gray-100 object-cover ring-1 ring-gray-200'
        />
        <div className='min-w-0 flex-1'>
          <h3 className='text-xl font-black leading-tight tracking-tight text-ink-800'>{squad.name}</h3>
          <p className='mt-0.5 flex items-center gap-1.5 truncate text-sm text-gray-600'>
            <Sword className='h-3.5 w-3.5 shrink-0' strokeWidth={2} aria-hidden='true' />
            Líder <span className='font-semibold text-ink-800'>{squad.leader}</span>
          </p>
        </div>
        <ArrowUpRight
          aria-hidden='true'
          className='h-5 w-5 shrink-0 self-start text-gray-500 transition duration-300 ease-brand group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink-800'
        />
      </div>

      {squad.description && <p className='mt-4 line-clamp-2 text-sm leading-relaxed text-gray-600'>{squad.description}</p>}

      <div className='mt-auto pt-5'>
        <div className='space-y-3 border-t border-gray-200 pt-4'>
          <div className='flex items-center gap-2'>
            <div className='flex -space-x-2'>
              {members.slice(0, 5).map((m) => (
                <SoldierAvatar key={m.id} soldier={m} className='h-7 w-7 text-[11px] ring-2 ring-white' />
              ))}
            </div>
            <span className='text-sm text-gray-600'>
              <span className='font-bold tabular-nums text-ink-800'>{members.length}</span> soldados
            </span>
          </div>
          {supported.length > 0 ? (
            <ul className='flex flex-wrap gap-1.5' aria-label='Comunidades apoyadas'>
              {supported.map((c) => (
                <li key={c.id} className='chip py-0.5 pl-1 pr-2.5 text-xs'>
                  <CommunityAvatar community={c} className='h-5 w-5 text-[9px] ring-0' />
                  {c.title}
                </li>
              ))}
            </ul>
          ) : (
            <p className='text-xs text-gray-500'>Sin comunidades asignadas por ahora.</p>
          )}
        </div>
      </div>
    </Link>
  );
};

const ArmyPage: React.FC = () => {
  const [selectedSquad, setSelectedSquad] = useState<string>("all");
  const [selectedRole, setSelectedRole] = useState<string>("all");
  const [view, setView] = useState<"grid" | "table">("grid");

  const roster = soldiers
    .filter((s) => selectedRole === "all" || s.role.toLowerCase().includes(selectedRole))
    .filter((s) => selectedSquad === "all" || s.squadId === selectedSquad);

  return (
    <>
      <SEOHead
        title='El Ejército · Veintiuno'
        description='Conocé los squads y soldados del ejército Veintiuno: la red de organizadores que impulsa la cruzada bitcoiner por toda Latinoamérica.'
        keywords={["ejército veintiuno", "cruzada bitcoiner", "organizadores bitcoin", "squads bitcoin", "veintiuno"]}
        url='/army'
      />

      <PageHero
        badge='El Ejército'
        title='El Ejército'
        subtitle='Conocé los squads y satélites del ejército Veintiuno: la red de organizadores que impulsa la cruzada bitcoiner por toda Latinoamérica.'
        image='/images/layout-images/army-bg.png'
        crumbs={[{ name: "Inicio", url: "/" }, { name: "Ejército" }]}
        stats={[
          { value: <AnimatedCounter to={squads.length} />, label: "Squads" },
          { value: <AnimatedCounter to={soldiers.length} />, label: "Soldados" },
          { value: <AnimatedCounter to={supportedCommunityCount} />, label: "Comunidades apoyadas" },
        ]}
      >
        <a href='#squads' className='btn btn-md btn-primary'>
          Ver squads <ArrowDown className='h-4 w-4' />
        </a>
        <Link to='/contact' className='btn btn-md btn-secondary'>
          Sumate al ejército
        </Link>
      </PageHero>

      {/* Squads */}
      <section className='bg-white py-16 md:py-24'>
        <div className='wrap'>
          <SectionHeader
            id='squads'
            eyebrow='Squads'
            title='Los escuadrones'
            description='Escuadrones especializados que acompañan a las comunidades de la cruzada en cada rincón de la región.'
          />
          <Stagger className='grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3' stagger={0.06}>
            {squads.map((squad) => (
              <StaggerItem key={squad.id} distance={20} className='h-full'>
                <SquadCard squad={squad} />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Roster */}
      <section className='border-t border-gray-200 bg-gray-50 py-16 md:py-24'>
        <div className='wrap'>
          <SectionHeader
            id='soldados'
            eyebrow='Satélites'
            title='Cada soldado cuenta'
            description='Especialistas que apoyan la misión desde cada país.'
          />

          <div className='mb-6 space-y-3'>
            <div className='flex flex-wrap items-center gap-2'>
              {roleFilters.map((r) => (
                <button
                  key={r.id}
                  type='button'
                  onClick={() => setSelectedRole(r.id)}
                  aria-pressed={selectedRole === r.id}
                  className={cn("chip-btn", selectedRole === r.id && "chip-active")}
                >
                  {r.label}
                </button>
              ))}
              <div className='ml-auto flex gap-1' role='group' aria-label='Vista'>
                {(
                  [
                    { id: "grid", label: "Cuadrícula", Icon: LayoutGrid },
                    { id: "table", label: "Tabla", Icon: List },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type='button'
                    onClick={() => setView(id)}
                    aria-pressed={view === id}
                    aria-label={label}
                    title={label}
                    className={cn("chip-btn h-11 w-11 justify-center px-0", view === id && "chip-active")}
                  >
                    <Icon className='h-4 w-4' />
                  </button>
                ))}
              </div>
            </div>
            <div className='no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0'>
              <button
                type='button'
                onClick={() => setSelectedSquad("all")}
                aria-pressed={selectedSquad === "all"}
                className={cn("chip-btn shrink-0", selectedSquad === "all" && "chip-active")}
              >
                Todos los squads
              </button>
              {squads.map((squad) => (
                <button
                  key={squad.id}
                  type='button'
                  onClick={() => setSelectedSquad(selectedSquad === squad.id ? "all" : squad.id)}
                  aria-pressed={selectedSquad === squad.id}
                  className={cn("chip-btn shrink-0 pl-1.5", selectedSquad === squad.id && "chip-active")}
                >
                  <img src={squad.profileImage} alt='' loading='lazy' decoding='async' className='h-6 w-6 rounded-full object-cover' />
                  {squad.name}
                </button>
              ))}
            </div>
            <p className='text-sm text-gray-600' aria-live='polite'>
              {roster.length} de {soldiers.length} soldados
            </p>
          </div>

          {roster.length === 0 ? (
            <p className='card px-6 py-16 text-center text-gray-600'>No se encontraron soldados con los filtros seleccionados.</p>
          ) : view === "grid" ? (
            <ul className='grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'>
              {roster.map((s) => (
                <li key={s.id}>
                  <Link to={`/soldier/${s.id}`} className='card card-hover group flex h-full flex-col items-center px-3 py-5 text-center'>
                    <span className='relative'>
                      <SoldierAvatar soldier={s} className='h-20 w-20 text-3xl' />
                      <span
                        className={`fi fi-${s.country} absolute -bottom-0.5 -right-1 rounded-[2px] text-base shadow-sm ring-2 ring-white`}
                        aria-hidden='true'
                      />
                    </span>
                    <span className='mt-3 w-full truncate font-extrabold text-ink-800'>{s.username}</span>
                    <RoleChip soldier={s} className='mt-1.5' />
                    <span className='mt-2 w-full truncate text-xs text-gray-600'>{getSquadById(s.squadId)?.name ?? s.squadId}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className='card overflow-x-auto'>
              <table className='w-full min-w-[36rem] text-left text-sm'>
                <thead className='bg-gray-50 text-xs uppercase tracking-[0.12em] text-gray-600'>
                  <tr>
                    <th scope='col' className='px-4 py-3 font-semibold'>Soldado</th>
                    <th scope='col' className='px-4 py-3 font-semibold'>Rol</th>
                    <th scope='col' className='px-4 py-3 font-semibold'>Squad</th>
                    <th scope='col' className='px-4 py-3 font-semibold'>País</th>
                  </tr>
                </thead>
                <tbody>
                  {roster.map((s) => {
                    const squad = getSquadById(s.squadId);
                    return (
                      <tr key={s.id} className='border-t border-gray-200 transition-colors duration-200 hover:bg-gray-50'>
                        <td className='px-4 py-2.5'>
                          <Link to={`/soldier/${s.id}`} className='group inline-flex min-h-11 items-center gap-3 font-semibold text-ink-800'>
                            <SoldierAvatar soldier={s} className='h-8 w-8 text-xs' />
                            <span className='group-hover:underline'>{s.username}</span>
                          </Link>
                        </td>
                        <td className='px-4 py-2.5'>
                          <RoleChip soldier={s} />
                        </td>
                        <td className='px-4 py-2.5'>
                          {squad ? (
                            <Link to={`/squad/${squad.id}`} className='link'>
                              {squad.name}
                            </Link>
                          ) : (
                            s.squadId
                          )}
                        </td>
                        <td className='px-4 py-2.5 text-gray-700'>
                          <span className='inline-flex items-center gap-2'>
                            <span className={`fi fi-${s.country} rounded-[2px]`} aria-hidden='true' />
                            {s.countryName}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default ArmyPage;
