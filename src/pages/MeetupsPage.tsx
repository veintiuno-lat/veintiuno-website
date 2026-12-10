import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { AlertTriangle, ArrowUpRight, CalendarDays, ExternalLink, List, Map as MapIcon } from "lucide-react";
import SEOHead from "../components/seo/SEOHead";
import PageHero from "../components/layout/PageHero";
import { CommunityAvatar } from "../components/cards/CommunityCard";
import { EventRow } from "../components/cards/EventCard";
import CommunityMap, { type MapPoint } from "../components/map/CommunityMap";
import { AnimatedCounter } from "../components/motion";
import { CalendarProvider } from "../calendar/contexts/calendar-context";
import CalendarContainer from "../calendar/components/calendar-container";
import { getCommunityById } from "../data/communities";
import { eventMonthYear, eventTime, useCommunityEvents, type CommunityEvent } from "../services/communityEvents";
import { cn } from "@/lib/utils";
import { breadcrumbSchema } from "@/lib/schema";
import { displayClass } from "@/components/brand";

type View = "agenda" | "calendario" | "mapa";

const CONTACT_URL = "https://tally.so/r/mOv75R";
const crumbs = [
  { name: "Inicio", url: "/" },
  { name: "Meetups", url: "/meetups" },
];
const ease = [0.22, 1, 0.36, 1] as const;

const views: { id: View; label: string; icon: React.ReactNode }[] = [
  { id: "agenda", label: "Agenda", icon: <List className='h-4 w-4' /> },
  { id: "calendario", label: "Calendario", icon: <CalendarDays className='h-4 w-4' /> },
  { id: "mapa", label: "Mapa", icon: <MapIcon className='h-4 w-4' /> },
];

/** Centered panel for empty / error states. */
const Notice: React.FC<{
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
  text: string;
  children?: React.ReactNode;
}> = ({ icon, eyebrow, title, text, children }) => (
  <div className='card px-6 py-16 text-center md:py-20'>
    <div className='mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-gray-100 text-ink-800'>{icon}</div>
    <div className='eyebrow mb-4'>{eyebrow}</div>
    <h2 className={cn(displayClass(title), "mx-auto max-w-3xl text-4xl text-ink-800 md:text-6xl")}>{title}</h2>
    <p className='mx-auto mt-5 max-w-xl text-lg text-gray-600'>{text}</p>
    {children && <div className='mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row'>{children}</div>}
  </div>
);

const Skeleton = () => (
  <div className='space-y-4' aria-busy='true' aria-label='Cargando eventos'>
    {[0, 1, 2].map((i) => (
      <div
        key={i}
        className='card grid animate-pulse grid-cols-1 gap-5 p-3 md:grid-cols-[5rem_14rem_1fr] md:items-center md:gap-6 md:p-4 lg:grid-cols-[6rem_18rem_1fr]'
      >
        <div className='mx-auto hidden h-16 w-14 rounded-md bg-gray-100 md:block' />
        <div className='aspect-[16/9] rounded-md bg-gray-100 md:aspect-[4/3]' />
        <div className='space-y-3 px-2 pb-2 md:p-0'>
          <div className='h-4 w-32 rounded-full bg-gray-100' />
          <div className='h-7 w-3/4 rounded-md bg-gray-200' />
          <div className='h-4 w-1/2 rounded-full bg-gray-100' />
        </div>
      </div>
    ))}
  </div>
);

const MeetupsPage: React.FC = () => {
  const { status, events } = useCommunityEvents();
  const [community, setCommunity] = useState<string>("");
  const [view, setView] = useState<View>("agenda");

  // Communities that actually have upcoming events, for the filter chips.
  const communityIds = useMemo(() => [...new Set(events.map((e) => e.communityId))], [events]);
  const filtered = useMemo(
    () => (community ? events.filter((e) => e.communityId === community) : events),
    [events, community]
  );

  const months = useMemo(() => {
    const map = new Map<string, CommunityEvent[]>();
    filtered.forEach((e) => {
      const key = eventMonthYear(e);
      map.set(key, [...(map.get(key) ?? []), e]);
    });
    return [...map.entries()];
  }, [filtered]);

  // Events happen at their community's venue (the CRM has no coordinates): one marker per community.
  const points: MapPoint[] = communityIds
    .filter((id) => !community || id === community)
    .flatMap((id) => {
      const c = getCommunityById(id);
      if (!c) return [];
      const n = filtered.filter((e) => e.communityId === id).length;
      return [
        {
          id: c.id,
          lat: c.latitude,
          lng: c.longitude,
          title: c.title,
          subtitle: `${n} evento${n !== 1 ? "s" : ""} próximo${n !== 1 ? "s" : ""}`,
          image: c.avatarImage,
          href: `/community/${c.id}`,
        },
      ];
    });

  const calendarEvents = filtered.map((e) => ({
    id: e.id,
    title: e.title,
    description: e.excerpt ?? "",
    startDate: e.start.toISOString(),
    endDate: new Date(e.start.getTime() + 2 * 3600_000).toISOString(),
    color: "orange" as const,
    user: { id: e.communityId, name: getCommunityById(e.communityId)?.title ?? e.communityId },
    url: e.url,
    image: e.image,
    location: e.location,
    timeLabel: eventTime(e),
  }));

  return (
    <>
      <SEOHead
        title='Meetups Bitcoin en Latinoamérica · Veintiuno'
        description='Encontrá meetups y eventos Bitcoin en toda Latinoamérica. Calendario actualizado de encuentros bitcoiners en Argentina, México, Chile y más.'
        keywords={[
          "meetups bitcoin",
          "eventos bitcoin",
          "bitcoin latinoamerica",
          "meetup bitcoin argentina",
          "calendario bitcoin",
          "veintiuno",
        ]}
        url='/meetups'
        jsonLd={[breadcrumbSchema(crumbs)]}
      />

      <PageHero
        crumbs={crumbs}
        badge='Eventos · LATAM'
        title='Meetups Bitcoin'
        subtitle='Encuentros, talleres y fiestas de las comunidades bitcoiner de Latinoamérica, en vivo desde sus propias agendas.'
        image='/images/layout-images/meetup-bg.png'
        stats={
          status === "ready" && events.length
            ? [
                { value: <AnimatedCounter to={events.length} />, label: "Próximos" },
                {
                  value: <AnimatedCounter to={communityIds.length} />,
                  label: communityIds.length === 1 ? "Comunidad" : "Comunidades",
                },
              ]
            : undefined
        }
      >
        <a href='#agenda' className='btn btn-md btn-primary'>
          Ver agenda
        </a>
        <a href={CONTACT_URL} target='_blank' rel='noopener noreferrer' className='btn btn-md btn-secondary'>
          Sumá tu agenda <ExternalLink className='h-4 w-4' />
        </a>
      </PageHero>

      <section id='agenda' className='scroll-mt-16 bg-gray-50 py-16 md:py-24'>
        <div className='wrap'>
          {status === "loading" ? (
            <Skeleton />
          ) : status === "error" ? (
            <Notice
              icon={<AlertTriangle className='h-7 w-7' />}
              eyebrow='Sin conexión'
              title='No pudimos cargar la agenda'
              text='La fuente de eventos no respondió. Probá de nuevo en un rato o mirá la agenda directamente en el sitio de la comunidad.'
            >
              <a href='https://crm.lacrypta.ar/o/la-crypta' target='_blank' rel='noopener noreferrer' className='btn btn-md btn-primary'>
                Agenda de La Crypta <ExternalLink className='h-4 w-4' />
              </a>
            </Notice>
          ) : events.length === 0 ? (
            <Notice
              icon={<CalendarDays className='h-7 w-7' />}
              eyebrow='Agenda'
              title='Sin eventos próximos'
              text='Por ahora no hay eventos publicados. Estamos sumando las agendas de más comunidades de la región.'
            >
              <a href={CONTACT_URL} target='_blank' rel='noopener noreferrer' className='btn btn-md btn-primary'>
                Avisanos de un evento <ExternalLink className='h-4 w-4' />
              </a>
              <Link to='/communities' className='btn btn-md btn-secondary'>
                Explorar comunidades <ArrowUpRight className='h-4 w-4' />
              </Link>
            </Notice>
          ) : (
            <>
              {/* Filters + view switch */}
              <div className='mb-10 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between'>
                <div className='no-scrollbar -mx-4 flex min-w-0 items-center gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0' role='group' aria-label='Comunidad'>
                  <button onClick={() => setCommunity("")} aria-pressed={!community} className={cn("chip-btn shrink-0", !community && "chip-active")}>
                    Todas <span className='tabular-nums opacity-70'>{events.length}</span>
                  </button>
                  {communityIds.map((id) => {
                    const c = getCommunityById(id);
                    if (!c) return null;
                    return (
                      <button
                        key={id}
                        onClick={() => setCommunity(community === id ? "" : id)}
                        aria-pressed={community === id}
                        className={cn("chip-btn shrink-0 pl-1", community === id && "chip-active")}
                      >
                        <CommunityAvatar community={c} className='h-6 w-6 text-[10px] ring-0' />
                        {c.title}
                        <span className='tabular-nums opacity-70'>{events.filter((e) => e.communityId === id).length}</span>
                      </button>
                    );
                  })}
                </div>
                <div className='flex shrink-0 self-start rounded-lg bg-gray-100 p-1 lg:self-auto' role='tablist' aria-label='Vista'>
                  {views.map((v) => (
                    <button
                      key={v.id}
                      role='tab'
                      aria-selected={view === v.id}
                      aria-label={v.label}
                      onClick={() => setView(v.id)}
                      className={cn(
                        "relative flex h-9 items-center gap-1.5 rounded-md px-3 text-sm font-semibold transition-colors duration-200",
                        view === v.id ? "text-ink-800" : "text-gray-600 hover:text-ink-800"
                      )}
                    >
                      {view === v.id && (
                        <motion.span layoutId='meetups-view-pill' className='absolute inset-0 rounded-md bg-white shadow-sm' transition={{ duration: 0.35, ease }} />
                      )}
                      <span className='relative'>{v.icon}</span>
                      <span className='relative hidden min-[360px]:inline'>{v.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {view === "agenda" ? (
                <div className='space-y-14'>
                  {months.map(([month, items]) => {
                    const [name, year] = month.split(" de ");
                    const id = `mes-${month.replace(/\s+/g, "-")}`;
                    return (
                      <section key={month} aria-labelledby={id}>
                        <div className='mb-5 flex items-baseline gap-3 border-b border-gray-200 pb-3'>
                          <h2 id={id} className={cn(displayClass(name), "scroll-mt-24 text-4xl text-ink-800 md:text-5xl")}>
                            {name}
                          </h2>
                          {year && <span className='text-lg font-semibold text-gray-600'>{year}</span>}
                          <span className='chip ml-auto shrink-0'>
                            {items.length} evento{items.length !== 1 ? "s" : ""}
                          </span>
                        </div>
                        <div className='space-y-4'>
                          {items.map((e, i) => (
                            <motion.div
                              key={e.id}
                              initial={{ opacity: 0, y: 20 }}
                              whileInView={{ opacity: 1, y: 0 }}
                              viewport={{ once: true, amount: 0.2 }}
                              transition={{ duration: 0.5, delay: i * 0.06, ease }}
                            >
                              <EventRow event={e} />
                            </motion.div>
                          ))}
                        </div>
                      </section>
                    );
                  })}
                </div>
              ) : view === "calendario" ? (
                <CalendarProvider
                  events={calendarEvents}
                  users={communityIds.map((id) => ({ id, name: getCommunityById(id)?.title ?? id }))}
                  initialDate={filtered[0]?.start}
                >
                  <CalendarContainer />
                </CalendarProvider>
              ) : (
                <CommunityMap points={points} maxZoom={12} className='h-[60vh] min-h-[24rem]' />
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
};

export default MeetupsPage;
