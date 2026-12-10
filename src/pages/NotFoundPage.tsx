import React from "react";
import { Link } from "react-router-dom";
import { Home, ArrowRight } from "lucide-react";
import SEOHead from "../components/seo/SEOHead";
import { Reveal } from "../components/motion";
import { Aurora, Supergraphic21 } from "@/components/brand";

const NotFoundPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title='Página no encontrada'
        description='La página que buscás no existe o fue movida. Volvé al inicio para explorar las comunidades Bitcoin de Latinoamérica.'
        url='/404'
        noindex
      />

      <section className='on-dark relative isolate flex min-h-[calc(100svh-72px)] items-center justify-center overflow-hidden bg-ink-950 px-4 py-20'>
        <Aurora />
        <Supergraphic21 className='inset-x-0 top-[14%] -z-10 mx-auto w-[min(88vw,52rem)]' parallax={false} />

        <div className='relative text-center'>
          <Reveal direction='up' distance={20}>
            <div className='eyebrow mb-8'>Error 404</div>
          </Reveal>

          <Reveal direction='up' delay={0.1}>
            <h1 className='display fire text-[38vw] sm:text-[14rem] md:text-[18rem] lg:text-[22rem]'>404</h1>
          </Reveal>

          <Reveal direction='up' delay={0.2}>
            <p className='mx-auto max-w-xl text-xl leading-snug text-gray-300 md:text-2xl'>
              Esta página no existe. <span className='font-semibold text-bitcoin'>Pero la cruzada continúa.</span>
            </p>
          </Reveal>

          <Reveal direction='up' delay={0.35}>
            <div className='mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row'>
              <Link to='/' className='btn btn-md btn-primary'>
                <Home className='h-4 w-4' />
                Volver al inicio
              </Link>
              <Link to='/communities' className='btn btn-md btn-secondary'>
                Ver comunidades
                <ArrowRight className='h-4 w-4' />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
};

export default NotFoundPage;
