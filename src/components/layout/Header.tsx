import React from "react";
import { Link, useLocation } from "react-router-dom";
import * as NavigationMenu from "@radix-ui/react-navigation-menu";
import * as Dialog from "@radix-ui/react-dialog";
import { motion, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  Cpu,
  KeyRound,
  Layers,
  Menu,
  Palette,
  Search,
  Shield,
  Store,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { countries } from "@/data/countries";
import { communities } from "@/data/communities";
import { Logo } from "@/components/brand";
import SearchDialog, { useSearchShortcut } from "./SearchDialog";

// ---------------------------------------------------------------------------
// Navigation data (single source for desktop + mobile)
// ---------------------------------------------------------------------------

type Icon = React.ComponentType<{ className?: string }>;
type SubItem = { name: string; href: string; hint?: string; icon?: Icon; flag?: string; count?: number };
type NavItem = { name: string; href?: string; items?: SubItem[] };

const CONTACT_URL = "https://tally.so/r/mOv75R";

const countryCounts = communities.reduce<Record<string, number>>((acc, c) => {
  acc[c.country] = (acc[c.country] ?? 0) + 1;
  return acc;
}, {});

const NAV: NavItem[] = [
  { name: "Comunidades", href: "/communities" },
  {
    name: "Países",
    items: countries
      .filter((c) => countryCounts[c.name])
      .sort((a, b) => countryCounts[b.name] - countryCounts[a.name] || a.name.localeCompare(b.name, "es"))
      .map((c) => ({ name: c.name, href: `/pais/${c.slug}`, flag: c.code.toLowerCase(), count: countryCounts[c.name] })),
  },
  { name: "Meetups", href: "/meetups" },
  {
    name: "Tarjetas",
    items: [
      { name: "Colección", href: "/cards", hint: "Obras NFC de la cruzada", icon: Layers },
      { name: "Artistas", href: "/artists", hint: "Quiénes las ilustran", icon: Palette },
    ],
  },
  {
    name: "Misión",
    items: [
      { name: "Nodos", href: "/mission/nodes", hint: "Soberanía desde casa", icon: Cpu },
      { name: "Comercios", href: "/mission/merchants", hint: "Pagos con Lightning", icon: Store },
      { name: "Auto custodia", href: "/mission/self-custody", hint: "Tus llaves, tus bitcoin", icon: KeyRound },
      { name: "Stack", href: "/mission/stack", hint: "El setup completo", icon: Shield },
    ],
  },
  {
    name: "Nosotros",
    items: [
      { name: "Army", href: "/army", hint: "Escuadrones y soldados", icon: Users },
      { name: "Guías", href: "/guias", hint: "Bitcoin en Latinoamérica", icon: BookOpen },
      { name: "Quiénes somos", href: "/sobre-nosotros", hint: "La Cruzada Veintiuno", icon: Shield },
    ],
  },
];

const isActive = (pathname: string, item: NavItem) =>
  item.href
    ? pathname.startsWith(item.href) || (item.href === "/communities" && pathname.startsWith("/community/"))
    : !!item.items?.some((i) => pathname.startsWith(i.href));

// ---------------------------------------------------------------------------
// Desktop: Radix NavigationMenu (keyboard, hover intent, focus, Esc, aria built in)
// Space Grotesk 500 15 px, Gray 700; active and hover: Black with a 2 px orange underline.
// ---------------------------------------------------------------------------

const triggerClass =
  "group relative flex h-[72px] select-none items-center gap-1 px-3 text-[15px] font-medium text-gray-700 outline-none transition-colors duration-200 hover:text-ink-800 focus-visible:text-ink-800 data-[active]:text-ink-800 data-[state=open]:text-ink-800 after:absolute after:inset-x-3 after:bottom-[18px] after:h-0.5 after:origin-left after:scale-x-0 after:bg-bitcoin after:transition-transform after:duration-300 after:ease-brand hover:after:scale-x-100 data-[active]:after:scale-x-100 data-[state=open]:after:scale-x-100";

function PanelLink({ item }: { item: SubItem }) {
  const Icon = item.icon;
  return (
    <NavigationMenu.Link asChild>
      <Link
        to={item.href}
        className='group flex items-center gap-3 rounded-md px-3 py-2.5 outline-none transition-colors duration-200 hover:bg-gray-50 focus-visible:bg-gray-50'
      >
        {item.flag && <span className={`fi fi-${item.flag} shrink-0 rounded-[2px] text-base`} aria-hidden='true' />}
        {Icon && (
          <span className='flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-gray-100 text-ink-800 transition-colors duration-200 group-hover:bg-bitcoin/[0.16] group-hover:text-orange-text'>
            <Icon className='h-4 w-4' />
          </span>
        )}
        <span className='min-w-0 flex-1'>
          <span className='block truncate text-sm font-semibold text-ink-800'>{item.name}</span>
          {item.hint && <span className='block truncate text-xs text-gray-600'>{item.hint}</span>}
        </span>
        {item.count !== undefined && <span className='text-xs tabular-nums text-gray-500'>{item.count}</span>}
      </Link>
    </NavigationMenu.Link>
  );
}

const contentClass =
  "absolute left-0 top-0 w-full p-2 data-[motion=from-end]:animate-in data-[motion=from-start]:animate-in data-[motion=to-end]:animate-out data-[motion=to-start]:animate-out data-[motion^=from-]:fade-in data-[motion^=to-]:fade-out data-[motion=from-end]:slide-in-from-right-8 data-[motion=from-start]:slide-in-from-left-8 data-[motion=to-end]:slide-out-to-right-8 data-[motion=to-start]:slide-out-to-left-8 md:w-auto";

function DesktopNav({ pathname }: { pathname: string }) {
  const [value, setValue] = React.useState("");
  React.useEffect(() => setValue(""), [pathname]);

  return (
    <NavigationMenu.Root value={value} onValueChange={setValue} delayDuration={80} className='relative z-10 hidden lg:block' aria-label='Principal'>
      <NavigationMenu.List className='flex items-center'>
        {NAV.map((item) => (
          <NavigationMenu.Item key={item.name} value={item.name}>
            {item.items ? (
              <>
                <NavigationMenu.Trigger className={triggerClass} data-active={isActive(pathname, item) || undefined}>
                  {item.name}
                  <ChevronDown aria-hidden className='h-3.5 w-3.5 text-gray-500 transition-transform duration-300 group-data-[state=open]:rotate-180' />
                </NavigationMenu.Trigger>
                <NavigationMenu.Content className={contentClass}>
                  {item.name === "Países" ? (
                    <div className='w-[34rem]'>
                      <div className='grid grid-cols-2 gap-0.5'>
                        {item.items.map((sub) => (
                          <PanelLink key={sub.href} item={sub} />
                        ))}
                      </div>
                      <NavigationMenu.Link asChild>
                        <Link
                          to='/communities?vista=mapa'
                          className='mt-2 flex items-center justify-between rounded-md bg-gray-50 px-4 py-3 text-sm font-semibold text-ink-800 transition-colors hover:bg-gray-100'
                        >
                          Ver todas en el mapa
                          <ArrowRight className='h-4 w-4 text-orange-text' />
                        </Link>
                      </NavigationMenu.Link>
                    </div>
                  ) : item.name === "Tarjetas" ? (
                    <div className='grid w-[30rem] grid-cols-[10rem_1fr] gap-2'>
                      <NavigationMenu.Link asChild>
                        <Link to='/cards' className='group relative overflow-hidden rounded-md bg-ink-800'>
                          <img
                            src='/images/card-images/card2-40.png'
                            alt=''
                            className='h-full w-full object-cover transition duration-700 ease-brand group-hover:scale-105'
                          />
                          <span className='scrim absolute inset-0' />
                          <span className='display absolute bottom-3 left-3 text-xl text-white'>Colección</span>
                        </Link>
                      </NavigationMenu.Link>
                      <div className='flex flex-col justify-center gap-0.5'>
                        {item.items.map((sub) => (
                          <PanelLink key={sub.href} item={sub} />
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className='grid w-[20rem] gap-0.5'>
                      {item.items.map((sub) => (
                        <PanelLink key={sub.href} item={sub} />
                      ))}
                    </div>
                  )}
                </NavigationMenu.Content>
              </>
            ) : (
              <NavigationMenu.Link asChild active={isActive(pathname, item)}>
                <Link to={item.href!} className={triggerClass} data-active={isActive(pathname, item) || undefined}>
                  {item.name}
                </Link>
              </NavigationMenu.Link>
            )}
          </NavigationMenu.Item>
        ))}
      </NavigationMenu.List>

      {/* One shared panel that morphs between menus */}
      <div className='absolute left-1/2 top-full flex -translate-x-1/2 justify-center'>
        <NavigationMenu.Viewport className='relative h-[var(--radix-navigation-menu-viewport-height)] w-[var(--radix-navigation-menu-viewport-width)] origin-top overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg transition-[width,height] duration-300 ease-brand data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out data-[state=open]:fade-in data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95' />
      </div>
    </NavigationMenu.Root>
  );
}

// ---------------------------------------------------------------------------
// Mobile: full-screen panel on Black with the negative logo (Radix Dialog: focus trap, scroll lock)
// ---------------------------------------------------------------------------

function MobileNav({ pathname, onSearch }: { pathname: string; onSearch: () => void }) {
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => setOpen(false), [pathname]);
  let i = 0;

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger aria-label='Abrir menú' className='inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink-800 hover:bg-gray-100 lg:hidden'>
        <Menu className='h-6 w-6' />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className='fixed inset-0 z-[69] bg-ink-950/60 data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out data-[state=open]:fade-in lg:hidden' />
        <Dialog.Content
          aria-describedby={undefined}
          data-lenis-prevent
          className='on-dark fixed inset-0 z-[70] overflow-y-auto bg-ink-800 px-4 pb-12 duration-300 data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out data-[state=open]:fade-in sm:px-6 lg:hidden'
        >
          <Dialog.Title className='sr-only'>Menú</Dialog.Title>
          <div className='flex h-14 items-center justify-between'>
            <Link to='/' className='text-white' aria-label='Veintiuno.lat, inicio'>
              <Logo className='w-[140px]' title='Veintiuno.lat' />
            </Link>
            <Dialog.Close aria-label='Cerrar menú' className='inline-flex h-11 w-11 items-center justify-center rounded-lg text-white hover:bg-white/10'>
              <X className='h-6 w-6' />
            </Dialog.Close>
          </div>

          <button
            onClick={() => {
              setOpen(false);
              onSearch();
            }}
            className='mt-4 flex h-12 w-full items-center gap-3 rounded-md border border-white/15 px-4 text-left text-gray-400'
          >
            <Search className='h-5 w-5' /> Buscar comunidad, país o guía
          </button>

          <nav className='mt-8 space-y-8' aria-label='Principal'>
            {NAV.map((item) => (
              <div
                key={item.name}
                className='animate-in fade-in slide-in-from-bottom-4 fill-mode-both duration-500'
                style={{ animationDelay: `${60 + i++ * 60}ms` }}
              >
                {item.href ? (
                  <Link to={item.href} className={cn("display block text-[clamp(2.25rem,11vw,3rem)]", isActive(pathname, item) ? "text-bitcoin" : "text-white")}>
                    {item.name}
                  </Link>
                ) : (
                  <>
                    <div className='eyebrow mb-3'>{item.name}</div>
                    <div className='flex flex-wrap gap-2'>
                      {item.items!.map((sub) => (
                        <Link key={sub.href} to={sub.href} className={cn("chip-btn", pathname.startsWith(sub.href) && "chip-active")}>
                          {sub.flag && <span className={`fi fi-${sub.flag} rounded-[2px]`} aria-hidden='true' />}
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ))}
            <a
              href={CONTACT_URL}
              target='_blank'
              rel='noopener noreferrer'
              className='btn btn-md btn-primary w-full animate-in fade-in slide-in-from-bottom-4 fill-mode-both duration-500'
              style={{ animationDelay: `${60 + i * 60}ms` }}
            >
              Contacto <ArrowUpRight className='h-4 w-4' />
            </a>
          </nav>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// ---------------------------------------------------------------------------
// Header shell: 72 px desktop / 56 px mobile. Stays put; after 24 px of scroll it gains
// shadow sm and a white 85% blurred background. Reading progress runs along its bottom edge.
// ---------------------------------------------------------------------------

const Header: React.FC = () => {
  const { pathname } = useLocation();
  const { scrollY, scrollYProgress } = useScroll();
  const [scrolled, setScrolled] = React.useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });
  const [searchOpen, setSearchOpen] = React.useState(false);
  const openSearch = React.useCallback(() => setSearchOpen(true), []);
  useSearchShortcut(openSearch);
  // Play the logo intro once per visit, on the first page.
  const [intro] = React.useState(() => typeof sessionStorage !== "undefined" && !sessionStorage.getItem("vu-intro"));
  React.useEffect(() => sessionStorage.setItem("vu-intro", "1"), []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-[background-color,box-shadow] duration-300",
        scrolled ? "bg-white/85 shadow-sm backdrop-blur-md" : "bg-white"
      )}
    >
      <div className='wrap-wide flex h-14 items-center justify-between gap-4 lg:h-[72px]'>
        <Link to='/' className='shrink-0 text-ink-800' aria-label='Veintiuno.lat, inicio'>
          <Logo intro={intro} className='w-[140px] lg:w-[200px]' title='Veintiuno.lat' />
        </Link>

        <DesktopNav pathname={pathname} />

        <div className='flex items-center gap-2'>
          <button
            onClick={openSearch}
            aria-label='Buscar (⌘K)'
            className='inline-flex h-11 items-center gap-2 rounded-lg px-3 text-sm text-gray-600 transition-colors hover:bg-gray-100 hover:text-ink-800 lg:border lg:border-gray-200'
          >
            <Search className='h-5 w-5 lg:h-4 lg:w-4' />
            <span className='hidden xl:inline'>Buscar</span>
            <kbd className='hidden rounded-sm bg-gray-100 px-1.5 text-[11px] font-semibold text-gray-500 xl:inline'>⌘K</kbd>
          </button>
          <a href={CONTACT_URL} target='_blank' rel='noopener noreferrer' className='btn btn-sm btn-dark hidden sm:inline-flex'>
            Contacto <ArrowUpRight className='h-4 w-4' />
          </a>
          <MobileNav pathname={pathname} onSearch={openSearch} />
        </div>
      </div>

      <motion.div aria-hidden='true' className='absolute inset-x-0 bottom-0 h-0.5 origin-left bg-bitcoin' style={{ scaleX: progress }} />
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  );
};

export default Header;
