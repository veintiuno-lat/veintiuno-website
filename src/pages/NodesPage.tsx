import React from "react";
import { Server, Zap, Wallet, Network } from "lucide-react";
import SEOHead from "../components/seo/SEOHead";
import { GuideLayout, GuideSection, MissionHero, StepList, type TocItem } from "../components/mission";
import { CtaBand } from "../components/ui/Section";

const crumbs = [{ name: "Inicio", url: "/" }, { name: "Misión" }, { name: "Nodos" }];
const toc: TocItem[] = [
  { id: "un-nodo-por-comunidad", label: "Un nodo por comunidad" },
  { id: "el-kit", label: "El kit" },
];

const NodesPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title='Misión: Nodos Bitcoin en LATAM · Veintiuno'
        description='Multiplicar nodos Bitcoin en Latinoamérica. Cada comunidad con su propia infraestructura soberana — validación, Lightning y wallet stack.'
        keywords={[
          "nodos bitcoin",
          "nodo bitcoin latinoamerica",
          "infraestructura bitcoin",
          "soberanía bitcoin",
          "lightning network",
          "veintiuno",
        ]}
        url='/mission/nodes'
        type='website'
      />

      <div className='min-h-screen'>
        <MissionHero
          badge='Misión · Nodos'
          title='Nodos'
          subtitle='Multiplicar nodos de Bitcoin en Latinoamérica'
          crumbs={crumbs}
        />

        <GuideLayout toc={toc}>
          <GuideSection id='un-nodo-por-comunidad' eyebrow='El plan' title='Empezamos con 1 nodo por comunidad'>
            <p className='lede max-w-2xl'>
              Comenzando por los líderes de cada comunidad. Y sumando nodos en
              el camino hasta tener una red distribuida en toda la región.
            </p>
          </GuideSection>

          <GuideSection id='el-kit' eyebrow='El kit' title='Cada comunidad recibe'>
            <StepList
              steps={[
                {
                  number: 1,
                  title: "Nodo Bitcoin",
                  description: "Validación soberana de la blockchain",
                  icon: <Server className='w-6 h-6' />,
                },
                {
                  number: 2,
                  title: "Nodo Lightning",
                  description: "Pagos instantáneos en la red Lightning",
                  icon: <Zap className='w-6 h-6' />,
                },
                {
                  number: 3,
                  title: "Alby Hub",
                  description: "Puente entre tu nodo y el mundo via NWC",
                  icon: <Network className='w-6 h-6' />,
                },
                {
                  number: 4,
                  title: "LaWallet Stack",
                  description: "Wallet y experiencia de usuario soberana",
                  icon: <Wallet className='w-6 h-6' />,
                },
              ]}
            />
          </GuideSection>
        </GuideLayout>

        {/* Closing CTA */}
        <CtaBand
          title='Tu nodo. Tu validación. Tu soberanía.'
          description='Seguí la guía paso a paso para armar el stack completo de tu comunidad.'
          action={{ label: "Armá tu stack", href: "/mission/stack" }}
        />
      </div>
    </>
  );
};

export default NodesPage;
