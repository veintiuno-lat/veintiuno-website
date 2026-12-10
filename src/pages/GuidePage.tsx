import React, { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowRight, Calendar, ChevronLeft, Clock, Tag } from "lucide-react";

import SEOHead from "../components/seo/SEOHead";
import Breadcrumbs from "../components/Breadcrumbs";
import { mdxComponents } from "../components/mdx/MDXComponents";
import { Reveal, SplitText } from "../components/motion";
import { Aurora } from "../components/brand";
import { useActiveSection } from "@/hooks/use-active-section";
import { breadcrumbSchema } from "@/lib/schema";

/**
 * Glob the MDX guides at build time. Each module is dynamically imported so
 * each guide ships as its own chunk. Vite + @mdx-js/rollup compile every
 * .mdx file to a React component whose default export is the rendered body
 * and whose named export `frontmatter` is the YAML metadata.
 */
const guideModules = import.meta.glob("../content/guides/*.mdx");
const keyFor = (slug: string) => `../content/guides/${slug}.mdx`;
const slugOf = (path: string) => path.replace("../content/guides/", "").replace(/\.mdx$/, "");

interface GuideFrontmatter {
  title: string;
  description: string;
  datePublished: string;
  dateModified: string;
  author: string;
  category?: string;
  readTime?: string;
}

type GuideModule = {
  default: React.ComponentType<{ components?: typeof mdxComponents }>;
  frontmatter: GuideFrontmatter;
};

interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

const formatDate = (d: string) => new Date(d).toLocaleDateString("es", { year: "numeric", month: "long", day: "numeric" });

const GuidePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const importer = slug ? guideModules[keyFor(slug)] : undefined;

  if (!importer || !slug) {
    return (
      <section className='flex min-h-[70vh] items-center justify-center bg-white px-4 py-24'>
        <div className='text-center'>
          <h1 className='display-alt mb-8 text-[clamp(2rem,10.5vw,3rem)] text-ink-800 md:text-6xl'>Guía no encontrada</h1>
          <Link to='/guias' className='btn btn-md btn-secondary'>
            <ChevronLeft className='h-4 w-4' />
            Ver todas las guías
          </Link>
        </div>
      </section>
    );
  }

  // key: navigating between guides ("Ver también") starts from a clean state.
  return <GuideRenderer key={slug} slug={slug} importer={importer} />;
};

const GuideRenderer: React.FC<{ slug: string; importer: () => Promise<unknown> }> = ({ slug, importer }) => {
  const [mod, setMod] = useState<GuideModule | null>(null);
  const [related, setRelated] = useState<(GuideFrontmatter & { slug: string })[]>([]);
  const [toc, setToc] = useState<TocItem[]>([]);
  const bodyRef = useRef<HTMLDivElement>(null);
  const active = useActiveSection(toc.map((t) => t.id));

  useEffect(() => {
    let cancelled = false;
    importer().then((m) => !cancelled && setMod(m as GuideModule));
    // ponytail: loads every other guide chunk for "Ver también"; fine for a handful of guides.
    Promise.all(
      Object.entries(guideModules)
        .filter(([path]) => path !== keyFor(slug))
        .map(async ([path, load]) => ({ ...((await load()) as GuideModule).frontmatter, slug: slugOf(path) }))
    ).then((all) => !cancelled && setRelated(all.sort((a, b) => (a.datePublished < b.datePublished ? 1 : -1))));
    return () => {
      cancelled = true;
    };
  }, [importer, slug]);

  // Contents list from the rendered article (MDX h2/h3 carry ids).
  useEffect(() => {
    if (!mod || !bodyRef.current) return;
    const hs = Array.from(bodyRef.current.querySelectorAll<HTMLElement>("h2[id], h3[id]"));
    setToc(hs.map((h) => ({ id: h.id, text: h.textContent ?? "", level: h.tagName === "H3" ? 3 : 2 })));
  }, [mod]);

  if (!mod) {
    return (
      <div className='flex min-h-[60vh] items-center justify-center bg-white'>
        <div className='h-10 w-10 animate-spin rounded-full border-2 border-gray-200 border-t-bitcoin' />
      </div>
    );
  }

  const { default: Content, frontmatter } = mod;
  const crumbs = [
    { name: "Inicio", url: "/" },
    { name: "Guías", url: "/guias" },
    { name: frontmatter.title, url: `/guias/${slug}` },
  ];

  const tocList = (
    <ul className='toc'>
      {toc.map((t) => (
        <li key={t.id}>
          <a href={`#${t.id}`} aria-current={active === t.id} className={t.level === 3 ? "!pl-6" : undefined}>
            {t.text}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <SEOHead
        title={`${frontmatter.title} · Veintiuno`}
        description={frontmatter.description}
        url={`/guias/${slug}`}
        image={`/og/guide/${slug}.jpg`}
        type='article'
        author={frontmatter.author}
        publishedTime={frontmatter.datePublished}
        modifiedTime={frontmatter.dateModified}
        category={frontmatter.category}
        readTime={frontmatter.readTime}
        keywords={[frontmatter.title.toLowerCase(), "bitcoin latinoamerica", "bitcoin argentina", "veintiuno"]}
        jsonLd={[breadcrumbSchema(crumbs)]}
      />

      <article>
        {/* Compact dark header: article titles are long, so a smaller display size than PageHero */}
        <header className='on-dark relative isolate overflow-hidden bg-ink-950 py-14 md:py-20'>
          <Aurora />
          <div className='wrap'>
            <Breadcrumbs items={crumbs} className='mb-8' />
            <div className='max-w-3xl'>
              {frontmatter.category && <div className='eyebrow mb-5'>{frontmatter.category}</div>}
              <SplitText
                as='h1'
                text={frontmatter.title}
                className='display text-[clamp(2rem,8vw,2.75rem)] text-white md:text-5xl lg:text-6xl'
                stagger={0.03}
              />
              <p className='mt-6 text-lg leading-relaxed text-gray-300 md:text-xl'>{frontmatter.description}</p>
              <dl className='mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/15 pt-5 text-sm text-gray-300'>
                <div className='inline-flex items-center gap-1.5'>
                  <dt>
                    <span className='sr-only'>Fecha</span>
                      <Calendar aria-hidden='true' className='h-4 w-4 text-gray-400' />
                  </dt>
                  <dd>
                    <time dateTime={frontmatter.datePublished}>{formatDate(frontmatter.datePublished)}</time>
                  </dd>
                </div>
                {frontmatter.category && (
                  <div className='inline-flex items-center gap-1.5'>
                    <dt>
                      <span className='sr-only'>Categoría</span>
                      <Tag aria-hidden='true' className='h-4 w-4 text-gray-400' />
                    </dt>
                    <dd>{frontmatter.category}</dd>
                  </div>
                )}
                {frontmatter.readTime && (
                  <div className='inline-flex items-center gap-1.5'>
                    <dt>
                      <span className='sr-only'>Tiempo de lectura</span>
                      <Clock aria-hidden='true' className='h-4 w-4 text-gray-400' />
                    </dt>
                    <dd>{frontmatter.readTime} de lectura</dd>
                  </div>
                )}
                <div className='inline-flex items-center gap-1.5'>
                  <dt className='sr-only'>Autor</dt>
                  <dd>
                    Por <strong className='text-white'>{frontmatter.author}</strong>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </header>

        <div className='bg-white py-12 md:py-16'>
          <div className='wrap grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_14rem] lg:gap-14'>
            <div className='min-w-0'>
              {toc.length > 0 && (
                <details className='card mb-10 p-4 lg:hidden'>
                  <summary className='flex min-h-11 cursor-pointer items-center text-sm font-semibold text-ink-800'>En esta página</summary>
                  <nav aria-label='En esta página' className='mt-2'>
                    {tocList}
                  </nav>
                </details>
              )}

              {/* The guide's own leading h1 duplicates the header, so hide it */}
              <div ref={bodyRef} className='prose max-w-[68ch] [&>h1:first-child]:hidden [&>h2:first-of-type]:mt-0'>
                <Content components={mdxComponents} />
              </div>

              <div className='mt-16 flex max-w-[68ch] flex-col gap-6 border-t border-gray-200 pt-8 sm:flex-row sm:items-center sm:justify-between'>
                <p className='text-sm text-gray-600'>
                  Última actualización: <strong className='font-semibold text-ink-800'>{formatDate(frontmatter.dateModified)}</strong>
                </p>
                <Link to='/guias' className='btn btn-sm btn-secondary self-start'>
                  <ChevronLeft className='h-4 w-4' />
                  Ver todas las guías
                </Link>
              </div>
            </div>

            {toc.length > 0 && (
              <aside className='hidden lg:block'>
                <nav aria-label='En esta página' className='sticky top-28'>
                  <h2 className='eyebrow mb-4'>En esta página</h2>
                  {tocList}
                </nav>
              </aside>
            )}
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby='ver-tambien' className='border-t border-gray-200 bg-gray-50 py-16 md:py-20'>
          <div className='wrap'>
            <h2 id='ver-tambien' className='mb-8 text-3xl font-black tracking-tight text-ink-800'>
              Ver también
            </h2>
            <ul className='grid grid-cols-1 gap-5 md:grid-cols-2'>
              {related.map((g, i) => (
                <li key={g.slug}>
                  <Reveal delay={i * 0.06} distance={20} duration={0.5} className='h-full'>
                    <Link to={`/guias/${g.slug}`} className='card card-hover group flex h-full flex-col p-6'>
                      <div className='flex flex-wrap items-center gap-2'>
                        {g.category && <span className='chip'>{g.category}</span>}
                        {g.readTime && (
                          <span className='inline-flex items-center gap-1 text-sm text-gray-600'>
                            <Clock className='h-3.5 w-3.5' /> {g.readTime}
                          </span>
                        )}
                      </div>
                      <h3 className='mt-4 text-xl font-extrabold leading-snug text-ink-800'>{g.title}</h3>
                      <p className='mt-2 line-clamp-2 flex-1 text-gray-600'>{g.description}</p>
                      <span className='link mt-5 inline-flex items-center gap-1 self-start text-sm'>
                        Leer guía <ArrowRight className='h-4 w-4 transition-transform duration-300 ease-brand group-hover:translate-x-1' />
                      </span>
                    </Link>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
};

export default GuidePage;
