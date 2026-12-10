import React from "react";
import { useNavigate } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, BookOpen, CornerDownLeft, FileText, MapPin, Search } from "lucide-react";
import { communities } from "@/data/communities";
import { countries } from "@/data/countries";
import { CommunityAvatar } from "@/components/cards/CommunityCard";
import { cn } from "@/lib/utils";

/**
 * Site-wide search (⌘K, Ctrl+K or "/"): communities, countries, guides and pages in one list,
 * like a wiki's quick finder. Pure client-side filtering; the data is small and already bundled.
 */

type Kind = "Comunidad" | "País" | "Guía" | "Página";
interface Item {
  kind: Kind;
  title: string;
  hint?: string;
  href: string;
  terms: string;
  communityId?: string;
  flag?: string;
}

const normalize = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const counts = communities.reduce<Record<string, number>>((a, c) => ((a[c.country] = (a[c.country] ?? 0) + 1), a), {});

const PAGES: [string, string, string?][] = [
  ["Comunidades", "/communities", "directorio mapa"],
  ["Meetups", "/meetups", "eventos agenda"],
  ["Tarjetas", "/cards", "coleccion nfc arte"],
  ["Artistas", "/artists"],
  ["Army", "/army", "ejercito escuadrones soldados"],
  ["Guías", "/guias"],
  ["Nodos", "/mission/nodes", "mision"],
  ["Comercios", "/mission/merchants", "mision lightning pagos"],
  ["Auto custodia", "/mission/self-custody", "mision llaves wallet"],
  ["Stack", "/mission/stack", "mision umbrel"],
  ["Quiénes somos", "/sobre-nosotros", "about nosotros"],
  ["Contacto", "/contact"],
];

const BASE: Item[] = [
  ...communities.map((c) => ({
    kind: "Comunidad" as const,
    title: c.title,
    hint: [c.city, c.country].filter(Boolean).join(", "),
    href: `/community/${c.id}`,
    terms: normalize(`${c.title} ${c.city ?? ""} ${c.country}`),
    communityId: c.id,
  })),
  ...countries
    .filter((c) => counts[c.name])
    .map((c) => ({
      kind: "País" as const,
      title: c.name,
      hint: `${counts[c.name]} ${counts[c.name] === 1 ? "comunidad" : "comunidades"}`,
      href: `/pais/${c.slug}`,
      terms: normalize(c.name),
      flag: c.code.toLowerCase(),
    })),
  ...PAGES.map(([title, href, extra]) => ({ kind: "Página" as const, title, href, terms: normalize(`${title} ${extra ?? ""}`) })),
];

// Guide titles load on first open, so the MDX bodies stay out of the main bundle.
const guideModules = import.meta.glob<{ title: string; description?: string }>("../../content/guides/*.mdx", {
  import: "frontmatter",
});
let guidesCache: Item[] | null = null;
async function loadGuides(): Promise<Item[]> {
  if (guidesCache) return guidesCache;
  guidesCache = await Promise.all(
    Object.entries(guideModules).map(async ([path, load]) => {
      const fm = await load();
      const slug = path.split("/").pop()!.replace(/\.mdx$/, "");
      return { kind: "Guía" as const, title: fm.title, hint: fm.description, href: `/guias/${slug}`, terms: normalize(`${fm.title} ${fm.description ?? ""}`) };
    })
  );
  return guidesCache;
}

const ICONS: Record<Kind, React.ComponentType<{ className?: string }>> = {
  Comunidad: MapPin,
  País: MapPin,
  Guía: BookOpen,
  Página: FileText,
};

export function useSearchShortcut(open: () => void) {
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
}

export default function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const navigate = useNavigate();
  const [q, setQ] = React.useState("");
  const [guides, setGuides] = React.useState<Item[]>(guidesCache ?? []);
  const [active, setActive] = React.useState(0);
  const listRef = React.useRef<HTMLUListElement>(null);

  React.useEffect(() => {
    if (!open) return;
    setQ("");
    setActive(0);
    loadGuides().then(setGuides).catch(() => {});
  }, [open]);

  const results = React.useMemo(() => {
    const all = [...BASE, ...guides];
    const n = normalize(q.trim());
    if (!n) return all.filter((i) => i.kind !== "Comunidad").slice(0, 8).concat(all.filter((i) => i.kind === "Comunidad").slice(0, 6));
    const words = n.split(/\s+/);
    return all
      .filter((i) => words.every((w) => i.terms.includes(w)))
      .sort((a, b) => Number(!normalize(a.title).startsWith(n)) - Number(!normalize(b.title).startsWith(n)))
      .slice(0, 20);
  }, [q, guides]);

  React.useEffect(() => setActive(0), [q]);
  React.useEffect(() => {
    listRef.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const go = (item?: Item) => {
    if (!item) return;
    onOpenChange(false);
    navigate(item.href);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className='fixed inset-0 z-[80] bg-ink-950/40 backdrop-blur-sm data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out data-[state=open]:fade-in' />
        <Dialog.Content
          aria-describedby={undefined}
          data-lenis-prevent
          className='fixed left-1/2 top-[12vh] z-[81] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-[0_24px_64px_-16px_rgba(0,0,0,0.35)] duration-300 data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out data-[state=open]:fade-in data-[state=open]:slide-in-from-top-2'
        >
          <Dialog.Title className='sr-only'>Buscar en Veintiuno</Dialog.Title>
          <div className='flex items-center gap-3 border-b border-gray-200 px-4'>
            <Search className='h-5 w-5 shrink-0 text-gray-500' />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setActive((a) => Math.min(a + 1, results.length - 1));
                }
                if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setActive((a) => Math.max(a - 1, 0));
                }
                if (e.key === "Enter") go(results[active]);
              }}
              placeholder='Buscá una comunidad, país, ciudad o guía…'
              aria-label='Buscar'
              role='combobox'
              aria-expanded='true'
              aria-controls='search-results'
              aria-activedescendant={results[active] ? `sr-${active}` : undefined}
              className='h-14 w-full bg-transparent text-base text-ink-800 placeholder:text-gray-500 focus:outline-none'
            />
            <kbd className='hidden rounded-sm border border-gray-200 px-1.5 py-0.5 text-[11px] font-semibold text-gray-500 sm:block'>esc</kbd>
          </div>
          <ul id='search-results' ref={listRef} role='listbox' className='max-h-[60vh] overflow-y-auto p-2'>
            {results.length === 0 && <li className='px-3 py-10 text-center text-sm text-gray-600'>Sin resultados para “{q}”.</li>}
            {results.map((item, i) => {
              const Icon = ICONS[item.kind];
              const community = item.communityId ? communities.find((c) => c.id === item.communityId) : undefined;
              return (
                <li
                  key={item.href}
                  id={`sr-${i}`}
                  data-i={i}
                  role='option'
                  aria-selected={i === active}
                  onMouseMove={() => setActive(i)}
                  onClick={() => go(item)}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-md px-3 py-2.5",
                    i === active ? "bg-gray-100" : "bg-transparent"
                  )}
                >
                  {community ? (
                    <CommunityAvatar community={community} className='h-8 w-8 shrink-0 text-sm' />
                  ) : item.flag ? (
                    <span className={`fi fi-${item.flag} h-8 w-8 shrink-0 rounded-full bg-cover`} aria-hidden='true' />
                  ) : (
                    <span className='flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-gray-100 text-gray-600'>
                      <Icon className='h-4 w-4' />
                    </span>
                  )}
                  <span className='min-w-0 flex-1'>
                    <span className='block truncate font-semibold text-ink-800'>{item.title}</span>
                    {item.hint && <span className='block truncate text-sm text-gray-600'>{item.hint}</span>}
                  </span>
                  <span className='shrink-0 text-[11px] font-semibold uppercase tracking-wider text-gray-500'>{item.kind}</span>
                  {i === active ? (
                    <CornerDownLeft className='h-4 w-4 shrink-0 text-orange-text' />
                  ) : (
                    <ArrowRight className='h-4 w-4 shrink-0 text-transparent' />
                  )}
                </li>
              );
            })}
          </ul>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
