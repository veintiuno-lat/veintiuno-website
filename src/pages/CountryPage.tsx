import React, { useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Calendar, MapPin, Plus } from "lucide-react";

import SEOHead from "../components/seo/SEOHead";
import PageHero from "../components/layout/PageHero";
import { Reveal, AnimatedCounter } from "../components/motion";
import CommunityCard from "../components/cards/CommunityCard";
import CommunityMap from "../components/map/CommunityMap";
import Globe from "../components/three/Globe";
import { ArticleSection, CtaBand } from "../components/ui/Section";
import { Aurora } from "../components/brand";
import { useActiveSection } from "@/hooks/use-active-section";

import { countries, getCountryBySlug } from "../data/countries";
import { communities, getCommunitiesByCountry } from "../data/communities";
import { meetups } from "../data/meetups";
import { soldiers } from "../data/soldiers";

import { breadcrumbSchema, countryPageSchema } from "@/lib/schema";

const ADD_COMMUNITY_URL =
  "https://github.com/veintiuno-lat/veintiuno-website/issues/new?template=add-community.yml";

const counts = communities.reduce<Record<string, number>>((acc, c) => {
  acc[c.country] = (acc[c.country] ?? 0) + 1;
  return acc;
}, {});

const CountryPage: React.FC = () => {
  const { countrySlug } = useParams<{ countrySlug: string }>();
  const navigate = useNavigate();
  const country = countrySlug ? getCountryBySlug(countrySlug) : undefined;

  const globePoints = useMemo(
    () => communities.map((c) => ({ id: c.id, lat: c.latitude, lng: c.longitude, label: c.title, sublabel: c.city })),
    []
  );
  // Hooks before the early return; ids missing on this page are skipped by the hook.
  const active = useActiveSection(["panorama", "comunidades", "meetups", "organizadores", "otros-paises"]);

  if (!country) {
    return (
      <section className='on-dark relative isolate flex min-h-[70vh] items-center justify-center overflow-hidden px-4'>
        <Aurora />
        <div className='text-center'>
          <h1 className='display-alt mb-6 text-5xl text-white md:text-7xl'>País no encontrado</h1>
          <Link to='/communities' className='btn btn-md btn-primary'>
            Ver todas las comunidades
          </Link>
        </div>
      </section>
    );
  }

  const countryCommunities = getCommunitiesByCountry(country.name);
  const countryMeetups = meetups.filter((m) => m.country === country.name);
  const countrySoldiers = soldiers.filter(
    (s) => s.countryName.toLowerCase() === country.name.toLowerCase(),
  );

  const totalMembers = countryCommunities.reduce((acc, c) => {
    const n =
      typeof c.peopleCount === "number"
        ? c.peopleCount
        : typeof c.peopleCount === "string"
          ? parseInt(c.peopleCount.replace(/\D/g, ""), 10) || 0
          : 0;
    return acc + n;
  }, 0);

  const titleBase = `Bitcoin ${country.name}`;
  const meetupsPart = countryMeetups.length ? `, ${countryMeetups.length} Meetups` : "";
  const seoTitle = `${titleBase} · ${countryCommunities.length} Comunidades${meetupsPart} · Veintiuno`;
  const seoDescription = `Descubrí las ${countryCommunities.length} comunidades Bitcoin de ${country.name}, los próximos meetups y los organizadores que las hacen posibles. La red bitcoiner regional.`;

  const focus = countryCommunities.length
    ? {
        lat: countryCommunities.reduce((a, c) => a + c.latitude, 0) / countryCommunities.length,
        lng: countryCommunities.reduce((a, c) => a + c.longitude, 0) / countryCommunities.length,
      }
    : null;

  const stats = [
    { value: <AnimatedCounter to={countryCommunities.length} />, label: "Comunidades" },
    ...(countryMeetups.length ? [{ value: <AnimatedCounter to={countryMeetups.length} />, label: "Meetups" }] : []),
    { value: <AnimatedCounter to={countrySoldiers.length} />, label: "Organizadores" },
    ...(totalMembers > 0 ? [{ value: <AnimatedCounter to={totalMembers} suffix='+' />, label: "Bitcoiners" }] : []),
  ];

  const crumbs = [
    { name: "Inicio", url: "/" },
    { name: "Comunidades", url: "/communities" },
    { name: country.name, url: `/pais/${country.slug}` },
  ];
  const cities = [...new Set(countryCommunities.map((c) => c.city).filter(Boolean))] as string[];
  const sections = [
    { id: "panorama", label: "Panorama" },
    { id: "comunidades", label: "Comunidades" },
    ...(countryMeetups.length ? [{ id: "meetups", label: "Meetups" }] : []),
    ...(countrySoldiers.length ? [{ id: "organizadores", label: "Organizadores" }] : []),
    { id: "otros-paises", label: "Otros países" },
  ];

  return (
    <>
      <SEOHead
        title={seoTitle}
        description={seoDescription}
        keywords={[
          `bitcoin ${country.name.toLowerCase()}`,
          `comunidad bitcoin ${country.name.toLowerCase()}`,
          `meetup bitcoin ${country.name.toLowerCase()}`,
          "bitcoin latinoamerica",
          "veintiuno",
        ]}
        url={`/pais/${country.slug}`}
        image={`/og/country/${country.slug}.jpg`}
        type='website'
        jsonLd={[
          countryPageSchema(country, countryCommunities.length, countryMeetups.length),
          breadcrumbSchema(crumbs),
        ]}
      />

      <PageHero
        crumbs={crumbs}
        badge='Bitcoin por país'
        title={titleBase}
        subtitle={[
          `${countryCommunities.length} ${countryCommunities.length === 1 ? "comunidad" : "comunidades"}`,
          countryMeetups.length && `${countryMeetups.length} meetups`,
          `${countrySoldiers.length} organizadores`,
        ]
          .filter(Boolean)
          .join(" · ")}
        icon={<span className={`fi fi-${country.code.toLowerCase()} rounded-md text-5xl shadow-lg`} aria-hidden='true' />}
        stats={stats}
        aside={
          <Globe
            className='mx-auto hidden aspect-square w-full max-w-[30rem] lg:block'
            points={globePoints}
            focus={focus}
            onSelect={(p) => navigate(`/community/${p.id}`)}
          />
        }
      />

      <div className='bg-white py-12 md:py-16'>
        <div className='wrap grid grid-cols-1 gap-10 lg:grid-cols-[1fr_18rem] lg:gap-12'>
          <aside className='lg:order-2'>
            <div className='space-y-6 lg:sticky lg:top-24'>
              <Reveal className='infobox'>
                <div className='flex items-center gap-3 p-4'>
                  <span className={`fi fi-${country.code.toLowerCase()} shrink-0 rounded-sm text-3xl`} aria-hidden='true' />
                  <div>
                    <div className='font-black text-ink-800'>{country.name}</div>
                    <div className='text-xs text-gray-600'>Bitcoin por país</div>
                  </div>
                </div>
                <dl>
                  <div>
                    <dt>Comunidades</dt>
                    <dd>{countryCommunities.length}</dd>
                  </div>
                  {cities.length > 0 && (
                    <div>
                      <dt>Ciudades</dt>
                      <dd>{cities.join(", ")}</dd>
                    </div>
                  )}
                  {countryMeetups.length > 0 && (
                    <div>
                      <dt>Meetups</dt>
                      <dd>{countryMeetups.length}</dd>
                    </div>
                  )}
                  <div>
                    <dt>Organizadores</dt>
                    <dd>{countrySoldiers.length}</dd>
                  </div>
                  {totalMembers > 0 && (
                    <div>
                      <dt>Bitcoiners</dt>
                      <dd>{totalMembers}+</dd>
                    </div>
                  )}
                </dl>
                <div className='border-t border-gray-200 p-4'>
                  <Link to={`/communities?pais=${encodeURIComponent(country.name)}`} className='btn btn-sm btn-dark w-full'>
                    Abrir en el directorio
                  </Link>
                </div>
              </Reveal>
              <nav aria-label='En esta página' className='toc hidden lg:block'>
                <h2 className='eyebrow mb-3'>En esta página</h2>
                {sections.map((s) => (
                  <a key={s.id} href={`#${s.id}`} aria-current={active === s.id}>
                    {s.label}
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          <article className='min-w-0 space-y-12 lg:order-1'>
            <ArticleSection id='panorama' title='Panorama'>
              <Reveal>
                <p className='text-xl leading-relaxed text-gray-700'>{country.intro}</p>
              </Reveal>
            </ArticleSection>

            <ArticleSection id='comunidades' title={`Comunidades en ${country.name}`}>
              {countryCommunities.length ? (
                <>
                  <ul className='grid grid-cols-1 gap-5 sm:grid-cols-2'>
                    {countryCommunities.map((c, i) => (
                      <li key={c.id}>
                        <Reveal delay={(i % 2) * 0.06} className='h-full'>
                          <CommunityCard community={c} />
                        </Reveal>
                      </li>
                    ))}
                  </ul>
                  <CommunityMap
                    points={countryCommunities.map((c) => ({
                      id: c.id,
                      lat: c.latitude,
                      lng: c.longitude,
                      title: c.title,
                      subtitle: c.city,
                      image: c.avatarImage,
                      href: `/community/${c.id}`,
                    }))}
                    maxZoom={countryCommunities.length > 1 ? 7 : 10}
                    className='mt-8 h-[24rem]'
                  />
                </>
              ) : (
                <div className='flex flex-col items-center gap-4 rounded-xl bg-gray-50 px-6 py-16 text-center'>
                  <p className='display-alt text-3xl text-ink-800'>Todavía no hay comunidades</p>
                  <p className='max-w-md text-gray-600'>¿Organizás meetups en {country.name}? Sé la primera comunidad del país en la red.</p>
                  <a href={ADD_COMMUNITY_URL} target='_blank' rel='noopener noreferrer' className='btn btn-sm btn-primary'>
                    <Plus className='h-4 w-4' /> Sumá tu comunidad
                  </a>
                </div>
              )}
            </ArticleSection>

            {countryMeetups.length > 0 && (
              <ArticleSection id='meetups' title='Meetups'>
                <ul className='grid grid-cols-1 gap-5 sm:grid-cols-2'>
                  {countryMeetups.map((m) => (
                    <li key={m.id}>
                      <Link to={`/meetup/${m.id}`} className='card card-hover group block h-full overflow-hidden'>
                        <div className='aspect-[16/9] overflow-hidden bg-gray-100'>
                          <img src={m.image} alt='' loading='lazy' decoding='async' className='h-full w-full object-cover transition duration-700 ease-brand group-hover:scale-105' />
                        </div>
                        <div className='p-5'>
                          <div className='flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-orange-text'>
                            <Calendar className='h-3.5 w-3.5' /> {m.date}
                          </div>
                          <h3 className='mt-2 font-extrabold text-ink-800'>{m.title}</h3>
                          <p className='mt-1 flex items-center gap-1.5 text-sm text-gray-600'>
                            <MapPin className='h-3.5 w-3.5' /> {m.location}
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </ArticleSection>
            )}

            {countrySoldiers.length > 0 && (
              <ArticleSection id='organizadores' title='Organizadores'>
                <ul className='grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4'>
                  {countrySoldiers.map((s) => (
                    <li key={s.id}>
                      <Link to={`/soldier/${s.id}`} className='card card-hover flex h-full flex-col items-center p-4 text-center'>
                        <img
                          src={s.profileImage}
                          alt=''
                          loading='lazy'
                          onError={(e) => ((e.target as HTMLImageElement).src = "/images/soldiers-images/soldier-placeholder.png")}
                          className='h-16 w-16 rounded-full object-cover'
                        />
                        <div className='mt-3 w-full truncate font-semibold text-ink-800'>{s.username}</div>
                        <div className='text-xs text-gray-600'>{s.role}</div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </ArticleSection>
            )}

            <ArticleSection id='otros-paises' title='Otros países'>
              <ul className='flex flex-wrap gap-2'>
                {countries
                  .filter((c) => c.slug !== country.slug)
                  .sort((a, b) => (counts[b.name] ?? 0) - (counts[a.name] ?? 0) || a.name.localeCompare(b.name, "es"))
                  .map((c) => (
                    <li key={c.slug}>
                      <Link to={`/pais/${c.slug}`} className='chip-btn'>
                        <span className={`fi fi-${c.code.toLowerCase()} rounded-[2px]`} aria-hidden='true' />
                        {c.name}
                        {counts[c.name] && <span className='tabular-nums text-gray-500'>{counts[c.name]}</span>}
                      </Link>
                    </li>
                  ))}
              </ul>
            </ArticleSection>
          </article>
        </div>
      </div>

      <CtaBand
        title={`¿Hacés Bitcoin en ${country.name}?`}
        description='Sumá tu comunidad al mapa y conectá con la red regional.'
        action={{ label: "Sumá tu comunidad", href: ADD_COMMUNITY_URL, external: true }}
      />
    </>
  );
};

export default CountryPage;
