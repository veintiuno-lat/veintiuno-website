import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowUp, LayoutGrid, Map as MapIcon, Plus, Search, Table2, X } from "lucide-react";
import SEOHead from "../components/seo/SEOHead";
import { communities } from "../data/communities";
import { countries as countryList } from "../data/countries";
import PageHero from "../components/layout/PageHero";
import CommunityCard, { CommunityAvatar, Flag } from "../components/cards/CommunityCard";
import CommunityMap, { type MapPoint } from "../components/map/CommunityMap";
import { CtaBand } from "../components/ui/Section";
import { AnimatedCounter } from "../components/motion";
import { breadcrumbSchema } from "@/lib/schema";
import type { Community } from "@/types/Community";
import { cn } from "@/lib/utils";

type View = "grilla" | "tabla" | "mapa";
type SortKey = "title" | "country" | "foundation";

const ADD_COMMUNITY_URL =
  "https://github.com/veintiuno-lat/veintiuno-website/issues/new?template=add-community.yml";

const ease = [0.22, 1, 0.36, 1] as const;

// Countries with at least one community, most communities first.
const countryCounts = communities.reduce<Record<string, number>>((acc, c) => {
  acc[c.country] = (acc[c.country] ?? 0) + 1;
  return acc;
}, {});
const countries = Object.keys(countryCounts).sort((a, b) => countryCounts[b] - countryCounts[a] || a.localeCompare(b, "es"));
const countrySlug = (name: string) => countryList.find((x) => x.name === name)?.slug;
const cruzadaCount = communities.filter((c) => c.cruzade).length;

const normalize = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const VIEWS: { id: View; label: string; icon: React.ReactNode }[] = [
  { id: "grilla", label: "Grilla", icon: <LayoutGrid className='h-4 w-4' /> },
  { id: "tabla", label: "Tabla", icon: <Table2 className='h-4 w-4' /> },
  { id: "mapa", label: "Mapa", icon: <MapIcon className='h-4 w-4' /> },
];

const crumbs = [
  { name: "Inicio", url: "/" },
  { name: "Comunidades", url: "/communities" },
];

const CommunitiesPage: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const selectedCountry = params.get("pais") ?? "";
  const selectedCity = params.get("ciudad") ?? "";
  const query = params.get("q") ?? "";
  const onlyCruzada = params.get("cruzada") === "1";
  const rawView = params.get("vista");
  const view: View = rawView === "tabla" || rawView === "mapa" ? rawView : "grilla";

  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "country", dir: 1 });

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true, preventScrollReset: true });
  };

  // Cities scoped to the selected country (all if none)
  const cities = useMemo(() => {
    const source = selectedCountry ? communities.filter((c) => c.country === selectedCountry) : communities;
    return [...new Set(source.map((c) => c.city).filter((c): c is string => Boolean(c)))].sort((a, b) => a.localeCompare(b, "es"));
  }, [selectedCountry]);

  // Changing country drops a city that no longer belongs to it.
  const setCountry = (country: string) => {
    const keepCity = !country || !selectedCity || communities.some((c) => c.country === country && c.city === selectedCity);
    update({ pais: country || null, ciudad: keepCity ? selectedCity || null : null });
  };

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return communities
      .filter(
        (c) =>
          (!selectedCountry || c.country === selectedCountry) &&
          (!selectedCity || c.city === selectedCity) &&
          (!onlyCruzada || c.cruzade) &&
          (!q || normalize(`${c.title} ${c.city ?? ""} ${c.country}`).includes(q))
      )
      .sort((a, b) => a.title.localeCompare(b.title, "es"));
  }, [selectedCountry, selectedCity, onlyCruzada, query]);

  const groups = useMemo(() => {
    const map = new Map<string, Community[]>();
    filtered.forEach((c) => map.set(c.country, [...(map.get(c.country) ?? []), c]));
    return [...map.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], "es"));
  }, [filtered]);

  const points: MapPoint[] = useMemo(
    () =>
      filtered.map((c) => ({
        id: c.id,
        lat: c.latitude,
        lng: c.longitude,
        title: c.title,
        subtitle: `${c.city}, ${c.country}`,
        image: c.avatarImage,
        href: `/community/${c.id}`,
      })),
    [filtered]
  );

  // Marker click → reveal the matching list row.
  useEffect(() => {
    if (selected) document.getElementById(`c-${selected}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [selected]);

  const hasFilters = Boolean(selectedCountry || selectedCity || query || onlyCruzada);
  const clear = () => setParams(view === "grilla" ? {} : { vista: view }, { replace: true, preventScrollReset: true });

  return (
    <>
      <SEOHead
        title='Comunidades Bitcoin en LATAM · Veintiuno'
        description='Explorá las comunidades Bitcoin activas en toda Latinoamérica. Argentina, México, El Salvador, Chile y más — la red bitcoiner regional.'
        keywords={["comunidades bitcoin", "bitcoin latinoamerica", "bitcoin LATAM", "comunidad bitcoin argentina", "comunidad bitcoin mexico", "veintiuno"]}
        url='/communities'
        type='website'
        jsonLd={[breadcrumbSchema(crumbs)]}
      />

      <PageHero
        crumbs={crumbs}
        badge='Directorio'
        title='Comunidades'
        subtitle='Meetups, escuelas, espacios físicos y economías circulares de toda Latinoamérica. Encontrá la más cercana o sumá la tuya a la red.'
        stats={[
          { value: <AnimatedCounter to={communities.length} />, label: "Comunidades" },
          { value: <AnimatedCounter to={countries.length} />, label: "Países" },
          { value: <AnimatedCounter to={cruzadaCount} />, label: "En la cruzada" },
        ]}
      >
        <a href={ADD_COMMUNITY_URL} target='_blank' rel='noopener noreferrer' className='btn btn-md btn-secondary'>
          <Plus className='h-4 w-4' /> Sumá tu comunidad
        </a>
      </PageHero>

      <section id='explorar' className='scroll-mt-20 bg-white py-10 md:py-14'>
        <div className='wrap-wide grid grid-cols-1 gap-8 lg:grid-cols-[15rem_1fr] lg:gap-12'>
          {/* ---------- Sidebar: search + country tree + filters (wiki category index) ---------- */}
          <aside className='min-w-0 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto lg:pb-6' data-lenis-prevent>
            <label className='relative block'>
              <span className='sr-only'>Buscar comunidad</span>
              <Search className='pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500' />
              <input
                type='search'
                value={query}
                onChange={(e) => update({ q: e.target.value || null })}
                placeholder='Nombre o ciudad'
                className='field pl-9'
              />
            </label>

            {/* Phones: countries as a scrolling chip row */}
            <div className='no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 lg:hidden'>
              <button onClick={() => setCountry("")} className={cn("chip-btn shrink-0", !selectedCountry && "chip-active")}>
                Todos <span className='tabular-nums opacity-70'>{communities.length}</span>
              </button>
              {countries.map((c) => (
                <button key={c} onClick={() => setCountry(selectedCountry === c ? "" : c)} className={cn("chip-btn shrink-0", selectedCountry === c && "chip-active")}>
                  <Flag country={c} />
                  {c}
                  <span className='tabular-nums opacity-70'>{countryCounts[c]}</span>
                </button>
              ))}
            </div>

            {/* Desktop: country tree */}
            <nav aria-label='Países' className='mt-6 hidden lg:block'>
              <h2 className='eyebrow mb-2'>Países</h2>
              <ul>
                {[["", communities.length] as const, ...countries.map((c) => [c, countryCounts[c]] as const)].map(([c, n]) => {
                  const active = selectedCountry === c;
                  return (
                    <li key={c || "all"}>
                      <button
                        onClick={() => setCountry(c)}
                        aria-current={active || undefined}
                        className={cn(
                          "flex w-full items-center gap-2.5 border-l-2 py-1.5 pl-3 text-left text-sm transition-colors duration-200",
                          active ? "border-bitcoin font-semibold text-ink-800" : "border-gray-200 text-gray-600 hover:border-gray-400 hover:text-ink-800"
                        )}
                      >
                        {c ? <Flag country={c} className='shrink-0' /> : <span className='w-[1.33em]' />}
                        <span className='flex-1 truncate'>{c || "Todos los países"}</span>
                        <span className='tabular-nums text-gray-500'>{n}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className='mt-4 grid grid-cols-2 gap-3 lg:mt-6 lg:grid-cols-1'>
              <label className='block'>
                <span className='field-label'>Ciudad</span>
                <select value={selectedCity} onChange={(e) => update({ ciudad: e.target.value || null })} className='field'>
                  <option value=''>Todas</option>
                  {cities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <div>
                <span className='field-label'>Cruzada</span>
                <button
                  onClick={() => update({ cruzada: onlyCruzada ? null : "1" })}
                  aria-pressed={onlyCruzada}
                  className={cn("chip-btn h-11 w-full justify-center rounded-md text-sm", onlyCruzada && "chip-active")}
                >
                  Solo de la cruzada
                </button>
              </div>
            </div>

            <a
              href={ADD_COMMUNITY_URL}
              target='_blank'
              rel='noopener noreferrer'
              className='mt-6 hidden items-center gap-2 rounded-md border border-dashed border-gray-300 px-3 py-3 text-sm font-semibold text-gray-700 transition-colors hover:border-bitcoin hover:text-orange-text lg:flex'
            >
              <Plus className='h-4 w-4' /> ¿Falta tu comunidad?
            </a>
          </aside>

          {/* ---------- Results ---------- */}
          <div className='min-w-0'>
            <div className='mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-4'>
              <p aria-live='polite' className='text-sm text-gray-600'>
                <span className='font-semibold text-ink-800'>{filtered.length}</span> {filtered.length === 1 ? "comunidad" : "comunidades"}
                {selectedCountry && <> en {selectedCountry}</>}
                {selectedCity && <>, {selectedCity}</>}
                {hasFilters && (
                  <button onClick={clear} className='link ml-3 inline-flex items-center gap-1'>
                    <X className='h-3.5 w-3.5' /> Limpiar
                  </button>
                )}
              </p>
              <div className='flex rounded-lg bg-gray-100 p-1' role='tablist' aria-label='Vista'>
                {VIEWS.map((v) => (
                  <button
                    key={v.id}
                    role='tab'
                    aria-selected={view === v.id}
                    onClick={() => update({ vista: v.id === "grilla" ? null : v.id })}
                    className={cn(
                      "relative flex h-9 items-center gap-1.5 rounded-md px-3 text-sm font-semibold transition-colors duration-200",
                      view === v.id ? "text-ink-800" : "text-gray-600 hover:text-ink-800"
                    )}
                  >
                    {view === v.id && <motion.span layoutId='view-pill' className='absolute inset-0 rounded-md bg-white shadow-sm' transition={{ duration: 0.35, ease }} />}
                    <span className='relative'>{v.icon}</span>
                    <span className='relative'>{v.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className='flex flex-col items-center gap-4 rounded-xl bg-gray-50 px-6 py-20 text-center'>
                <p className='display text-4xl text-ink-800'>Sin resultados</p>
                <p className='max-w-md text-gray-600'>No encontramos comunidades con esos filtros. ¿Conocés una? Sumala a la red.</p>
                <a href={ADD_COMMUNITY_URL} target='_blank' rel='noopener noreferrer' className='btn btn-sm btn-primary'>
                  <Plus className='h-4 w-4' /> Sumá una comunidad
                </a>
              </div>
            ) : view === "grilla" ? (
              <GridView groups={groups} />
            ) : view === "tabla" ? (
              <TableView items={filtered} sort={sort} setSort={setSort} />
            ) : (
              <div className='grid grid-cols-1 gap-5 xl:grid-cols-[20rem_1fr]'>
                <div className='order-2 min-w-0 space-y-2 xl:order-1 xl:max-h-[calc(100vh-12rem)] xl:overflow-y-auto xl:pr-1' data-lenis-prevent>
                  <AnimatePresence initial={false}>
                    {filtered.map((c) => (
                      <motion.div key={c.id} id={`c-${c.id}`} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease }}>
                        <CommunityCard community={c} compact active={c.id === selected || c.id === hovered} onHover={setHovered} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
                <div className='order-1 min-w-0 xl:order-2'>
                  <CommunityMap
                    points={points}
                    selectedId={selected}
                    highlightId={hovered}
                    onSelect={setSelected}
                    className='h-[55vh] xl:sticky xl:top-24 xl:h-[calc(100vh-12rem)]'
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <CtaBand
        title='¿Falta tu comunidad?'
        description='Si estás construyendo una comunidad Bitcoin only en Latinoamérica, sumala a la red.'
        action={{ label: "Sumá tu comunidad", href: ADD_COMMUNITY_URL, external: true }}
      />
    </>
  );
};

/** Cards grouped by country, each group under a sticky heading (wiki category sections). */
function GridView({ groups }: { groups: [string, Community[]][] }) {
  return (
    <div className='space-y-12'>
      {groups.map(([country, items]) => {
        const slug = countrySlug(country);
        return (
          <section key={country} aria-labelledby={`g-${country}`}>
            <div className='sticky top-14 z-10 -mx-2 mb-5 flex items-center gap-3 bg-white/95 px-2 py-3 backdrop-blur-sm lg:top-[72px]'>
              <Flag country={country} className='text-xl' />
              <h2 id={`g-${country}`} className='text-2xl font-black tracking-tight text-ink-800'>
                {country}
              </h2>
              <span className='chip'>{items.length}</span>
              {slug && (
                <Link to={`/pais/${slug}`} className='link ml-auto text-sm'>
                  Ver país
                </Link>
              )}
            </div>
            <ul className='grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3'>
              {items.map((c, i) => (
                <motion.li
                  key={c.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: (i % 3) * 0.06, ease }}
                >
                  <CommunityCard community={c} />
                </motion.li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/** Sortable wiki table: the fastest way to scan every community at once. */
function TableView({
  items,
  sort,
  setSort,
}: {
  items: Community[];
  sort: { key: SortKey; dir: 1 | -1 };
  setSort: (s: { key: SortKey; dir: 1 | -1 }) => void;
}) {
  const rows = useMemo(() => {
    const val = (c: Community) => (sort.key === "foundation" ? Number(c.foundation) || 9999 : sort.key === "country" ? `${c.country} ${c.title}` : c.title);
    return [...items].sort((a, b) => {
      const x = val(a);
      const y = val(b);
      return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "es")) * sort.dir;
    });
  }, [items, sort]);

  const Th = ({ k, children, className }: { k: SortKey; children: React.ReactNode; className?: string }) => {
    const active = sort.key === k;
    return (
      <th scope='col' aria-sort={active ? (sort.dir === 1 ? "ascending" : "descending") : "none"} className={cn("px-4 py-3 font-semibold", className)}>
        <button onClick={() => setSort({ key: k, dir: active ? (-sort.dir as 1 | -1) : 1 })} className='inline-flex items-center gap-1 hover:text-ink-800'>
          {children}
          {active ? sort.dir === 1 ? <ArrowUp className='h-3.5 w-3.5' /> : <ArrowDown className='h-3.5 w-3.5' /> : null}
        </button>
      </th>
    );
  };

  return (
    <div className='overflow-x-auto rounded-xl border border-[#D9D9D9]'>
      <table className='w-full min-w-[40rem] text-left text-sm'>
        <thead className='bg-gray-50 text-gray-600'>
          <tr>
            <Th k='title'>Comunidad</Th>
            <th scope='col' className='px-4 py-3 font-semibold'>
              Ciudad
            </th>
            <Th k='country'>País</Th>
            <Th k='foundation' className='text-right'>
              Fundada
            </Th>
            <th scope='col' className='px-4 py-3 text-right font-semibold'>
              Cruzada
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((c) => (
            <tr key={c.id} className='border-t border-gray-200 transition-colors duration-150 hover:bg-gray-50'>
              <td className='px-4 py-2.5'>
                <Link to={`/community/${c.id}`} className='flex items-center gap-3 font-semibold text-ink-800 hover:text-orange-text'>
                  <CommunityAvatar community={c} className='h-8 w-8 shrink-0 text-sm ring-gray-100' />
                  {c.title}
                </Link>
              </td>
              <td className='max-w-[14rem] truncate px-4 py-2.5 text-gray-600'>{c.city}</td>
              <td className='whitespace-nowrap px-4 py-2.5 text-gray-700'>
                <span className='inline-flex items-center gap-2'>
                  <Flag country={c.country} />
                  {c.country}
                </span>
              </td>
              <td className='px-4 py-2.5 text-right tabular-nums text-gray-700'>{c.foundation ?? "—"}</td>
              <td className='px-4 py-2.5 text-right'>{c.cruzade ? <span className='chip chip-orange'>Sí</span> : <span className='text-gray-400'>—</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default CommunitiesPage;
