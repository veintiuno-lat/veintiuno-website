import React from "react";
import { Wallet, Link2, ArrowUpRight, Server, KeyRound } from "lucide-react";
import SEOHead from "../components/seo/SEOHead";
import { GuideLayout, GuideSection, MissionHero, StepList, type TocItem } from "../components/mission";
import { CtaBand } from "../components/ui/Section";

const crumbs = [{ name: "Inicio", url: "/" }, { name: "Misión" }, { name: "Auto custodia" }];
const toc: TocItem[] = [
  { id: "la-experiencia", label: "Empezar por la experiencia" },
  { id: "la-rampa", label: "La rampa progresiva" },
];

const SelfCustodyPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title='Misión: Auto-custodia Bitcoin · Veintiuno'
        description='Rampa progresiva de wallet custodial a nodo propio. Aprendé a tomar control real de tus bitcoins paso a paso, sin terceros.'
        keywords={[
          "auto custodia bitcoin",
          "self custody bitcoin",
          "wallet bitcoin",
          "soberanía bitcoin",
          "no your keys not your coins",
          "veintiuno",
        ]}
        url='/mission/self-custody'
        type='website'
      />

      <div className='min-h-screen'>
        <MissionHero
          badge='Misión · Auto Custodia'
          title='Auto Custodia'
          subtitle='Plan progresivo desde 0 hasta soberanía total'
          crumbs={crumbs}
        />

        <GuideLayout toc={toc}>
          <GuideSection id='la-experiencia' eyebrow='El enfoque' title='Empezamos a través de la experiencia'>
            <p className='lede max-w-2xl'>
              Haciendo una rampa progresiva desde la experiencia, se onboardea
              al usuario con herramientas simples. Cada paso reduce la confianza
              en terceros y aumenta tu soberanía.
            </p>
          </GuideSection>

          <GuideSection id='la-rampa' eyebrow='5 pasos' title='La rampa progresiva'>
            <StepList
              steps={[
                {
                  number: 1,
                  icon: <Wallet className='w-6 h-6' />,
                  title: "Wallet custodial",
                  description:
                    "Primer contacto con Bitcoin sin fricción. Empezás recibiendo pagos en una wallet sencilla.",
                },
                {
                  number: 2,
                  icon: <Link2 className='w-6 h-6' />,
                  title: "NWC como backend",
                  description:
                    "Nostr Wallet Connect te conecta a un nodo remoto. La wallet sigue igual, pero los pagos pasan por infraestructura abierta.",
                },
                {
                  number: 3,
                  icon: <ArrowUpRight className='w-6 h-6' />,
                  title: "Cambiá tu custodia dinámicamente",
                  description:
                    "Probás distintos providers, comparás, elegís. Aprendés que la custodia es una decisión.",
                },
                {
                  number: 4,
                  icon: <KeyRound className='w-6 h-6' />,
                  title: "Alby Hub personalizado",
                  description:
                    "Tu propio Alby Hub corriendo en infraestructura compartida. Llaves tuyas, configuración tuya.",
                },
                {
                  number: 5,
                  icon: <Server className='w-6 h-6' />,
                  title: "Nodo propio",
                  description:
                    "Soberanía completa. Tu hardware, tu software, tu validación. Don't trust, verify.",
                },
              ]}
            />
          </GuideSection>
        </GuideLayout>

        <CtaBand
          title='Cada paso te acerca a la verdadera soberanía'
          description='El último escalón es tu propio nodo. Te mostramos cómo armarlo.'
          action={{ label: "Ver el stack", href: "/mission/stack" }}
        />
      </div>
    </>
  );
};

export default SelfCustodyPage;
