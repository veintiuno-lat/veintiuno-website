import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Clock } from "lucide-react";

import SEOHead from "../components/seo/SEOHead";
import PageHero from "../components/layout/PageHero";
import { Reveal, Stagger, StaggerItem } from "../components/motion";
import { breadcrumbSchema } from "@/lib/schema";

const guideModules = import.meta.glob("../content/guides/*.mdx");

interface GuideMeta {
  slug: string;
  title: string;
  description: string;
  datePublished: string;
  category?: string;
  readTime?: string;
}

const formatDate = (d: string) => new Date(d).toLocaleDateString("es", { year: "numeric", month: "short", day: "numeric" });

const GuidesIndex: React.FC = () => {
  const [guides, setGuides] = useState<GuideMeta[]>([]);

  useEffect(() => {
    let cancelled = false;
    Promise.all(
      Object.entries(guideModules).map(async ([path, importer]) => {
        const slug = path.replace("../content/guides/", "").replace(/\.mdx$/, "");
        const mod = (await importer()) as { frontmatter: GuideMeta };
        return { ...mod.frontmatter, slug };
      }),
    ).then((all) => {
      if (cancelled) return;
      // Newest first.
      all.sort((a, b) => (a.datePublished < b.datePublished ? 1 : -1));
      setGuides(all);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const crumbs = [
    { name: "Inicio", url: "/" },
    { name: "Guías", url: "/guias" },
  ];

  return (
    <>
      <SEOHead
        title='Guías Bitcoin · Veintiuno'
        description='Guías Bitcoin en español para Latinoamérica: cómo empezar, Lightning Network, auto-custodia, comunidades por país. Producidas por la red Veintiuno.'
        keywords={[
          "guías bitcoin",
          "bitcoin latinoamerica",
          "bitcoin argentina",
          "lightning network español",
          "como empezar bitcoin",
          "veintiuno",
        ]}
        url='/guias'
        type='website'
        jsonLd={[breadcrumbSchema(crumbs)]}
      />

      <PageHero
        crumbs={crumbs}
        badge='Guías'
        title='Guías Bitcoin'
        subtitle='Aprendé Bitcoin desde Latinoamérica, en español.'
      />

      <section className='bg-white py-16 md:py-24'>
        <div className='wrap'>
          <Reveal distance={20} duration={0.5}>
            <p className='lede mb-12 max-w-3xl'>
              Guías escritas por la red <strong className='font-semibold text-ink-800'>Veintiuno</strong> para entender y usar
              Bitcoin desde la realidad latinoamericana. Sin hype, sin altcoins, sin promesas de retorno. Solo Bitcoin, Lightning y
              soberanía financiera.
            </p>
          </Reveal>

          {guides.length === 0 ? (
            <div className='flex justify-center py-12'>
              <div className='h-10 w-10 animate-spin rounded-full border-2 border-gray-200 border-t-bitcoin' />
            </div>
          ) : (
            <Stagger stagger={0.06} className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'>
              {guides.map((g) => (
                <StaggerItem key={g.slug} className='h-full'>
                  <Link to={`/guias/${g.slug}`} className='card card-hover group flex h-full flex-col overflow-hidden'>
                    <div className='aspect-[1200/630] overflow-hidden border-b border-gray-200 bg-gray-100'>
                      <img
                        src={`/images/guides/covers/${g.slug}.svg`}
                        alt=''
                        loading='lazy'
                        decoding='async'
                        className='h-full w-full object-cover transition duration-500 ease-brand group-hover:scale-105'
                      />
                    </div>
                    <article className='flex flex-1 flex-col p-6'>
                      <div className='flex flex-wrap items-center gap-2 text-sm text-gray-600'>
                        {g.category && <span className='chip'>{g.category}</span>}
                        {g.readTime && (
                          <span className='inline-flex items-center gap-1'>
                            <Clock aria-hidden='true' className='h-3.5 w-3.5' />
                            {g.readTime}
                          </span>
                        )}
                        <time dateTime={g.datePublished} className='ml-auto text-gray-500'>
                          {formatDate(g.datePublished)}
                        </time>
                      </div>
                      <h2 className='mt-4 text-xl font-extrabold leading-snug text-ink-800'>{g.title}</h2>
                      <p className='mt-2 flex-1 leading-relaxed text-gray-600'>{g.description}</p>
                      <span className='link mt-6 inline-flex items-center gap-1 self-start text-sm'>
                        Leer guía <ArrowRight className='h-4 w-4 transition-transform duration-300 ease-brand group-hover:translate-x-1' />
                      </span>
                    </article>
                  </Link>
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </div>
      </section>
    </>
  );
};

export default GuidesIndex;
