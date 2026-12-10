import React from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

import { NostrIcon } from "../icons/nostr";
import { X } from "../icons/x";
import { Github } from "../icons/github";

import { countries } from "../../data/countries";
import { communities } from "../../data/communities";
import { sponsors } from "../../data/sponsors";
import { Logo, Supergraphic21 } from "../brand";

const counts = communities.reduce<Record<string, number>>((acc, c) => {
  acc[c.country] = (acc[c.country] ?? 0) + 1;
  return acc;
}, {});

const columns = [
  {
    title: "Explorar",
    links: [
      { name: "Comunidades", to: "/communities" },
      { name: "Meetups", to: "/meetups" },
      { name: "Tarjetas", to: "/cards" },
      { name: "Artistas", to: "/artists" },
      { name: "Guías", to: "/guias" },
    ],
  },
  {
    title: "Misión",
    links: [
      { name: "Nodos", to: "/mission/nodes" },
      { name: "Comercios", to: "/mission/merchants" },
      { name: "Auto custodia", to: "/mission/self-custody" },
      { name: "Stack", to: "/mission/stack" },
    ],
  },
  {
    title: "Nosotros",
    links: [
      { name: "Army", to: "/army" },
      { name: "Quiénes somos", to: "/sobre-nosotros" },
      { name: "Apoyar", to: "/#support" },
    ],
  },
];

const socials = [
  { href: "https://twitter.com/veintiunolat", label: "X", icon: <X className='h-5 w-5' /> },
  {
    href: "https://njump.me/npub1lf9fja3zalzrxe3y60hv7eaf348a7zz6spmt6nd2s8ttmms6ms5sa73gcz",
    label: "Nostr",
    icon: <NostrIcon className='h-5 w-5' />,
  },
  { href: "https://github.com/veintiuno-lat", label: "GitHub", icon: <Github className='h-6 w-6' /> },
];

const ADD_COMMUNITY_URL = "https://github.com/veintiuno-lat/veintiuno-website/issues/new?template=add-community.yml";

/** Black footer, negative logo, sitemap columns, every country, sponsor strip (manual ch. 11). */
const Footer: React.FC = () => {
  return (
    <footer className='on-dark relative isolate overflow-hidden bg-ink-800 text-gray-400'>
      {/* 21 supergraphic, trimmed at the bottom only: both digits stay readable */}
      <Supergraphic21 className='-bottom-[6%] right-[3%] -z-10 w-[min(70vw,46rem)]' />

      <div className='wrap-wide pt-16 md:pt-20'>
        <div className='grid grid-cols-1 gap-12 lg:grid-cols-[1.2fr_2fr]'>
          <div>
            <Link to='/' aria-label='Veintiuno.lat, inicio' className='inline-block text-white'>
              <Logo className='w-40' title='Veintiuno.lat' />
            </Link>
            <p className='mt-6 max-w-sm'>Mapeamos, conectamos y apoyamos a las comunidades bitcoiners de Latinoamérica.</p>
            <a href={ADD_COMMUNITY_URL} target='_blank' rel='noopener noreferrer' className='btn btn-sm btn-secondary mt-6'>
              Sumá tu comunidad <ArrowUpRight className='h-4 w-4' />
            </a>
          </div>
          <div className='grid grid-cols-2 gap-8 sm:grid-cols-3'>
            {columns.map((col) => (
              <div key={col.title}>
                <h2 className='eyebrow mb-4'>{col.title}</h2>
                <ul className='space-y-2'>
                  {col.links.map((l) => (
                    <li key={l.to}>
                      <Link to={l.to} className='text-gray-300 transition-colors duration-200 hover:text-white'>
                        {l.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Every country page, one click from anywhere (wiki-style category index, good for crawlers). */}
        <nav aria-label='Bitcoin por país' className='mt-14 border-t border-white/10 pt-8'>
          <h2 className='eyebrow mb-4'>Bitcoin por país</h2>
          <ul className='flex flex-wrap gap-2'>
            {countries.map((c) => (
              <li key={c.slug}>
                <Link to={`/pais/${c.slug}`} className='chip-btn'>
                  <span className={`fi fi-${c.code.toLowerCase()} rounded-[2px]`} aria-hidden='true' />
                  {c.name}
                  {counts[c.name] && <span className='tabular-nums text-bitcoin'>{counts[c.name]}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className='mt-14 border-t border-white/10 pt-8'>
          <h2 className='eyebrow mb-6'>Sponsors de la cruzada</h2>
          <ul className='flex flex-wrap items-center gap-x-12 gap-y-6'>
            {sponsors.map((s) => (
              <li key={s.alt}>
                <a href={s.href} target='_blank' rel='noopener noreferrer' className='block opacity-60 transition-opacity duration-200 hover:opacity-100'>
                  <img src={s.src} alt={s.alt} className={`${s.h} w-auto brightness-0 invert`} loading='lazy' />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className='mt-14 flex flex-col gap-6 border-t border-white/10 py-8 text-sm md:flex-row md:items-center md:justify-between'>
          <p>
            © {new Date().getFullYear()} VEINTIUNO.LAT. Creado en el bloque{" "}
            <a href='https://mempool.space/block/900285' target='_blank' rel='noopener noreferrer' className='link font-mono'>
              #900.285
            </a>
          </p>
          <div className='flex items-center gap-1'>
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target='_blank'
                rel='noopener noreferrer'
                aria-label={s.label}
                className='flex h-11 w-11 items-center justify-center rounded-lg text-gray-300 transition-colors duration-200 hover:bg-white/10 hover:text-white'
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
