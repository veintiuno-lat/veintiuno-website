import React from "react";
import { Store, CreditCard } from "lucide-react";
import SEOHead from "../components/seo/SEOHead";
import { GuideLayout, GuideSection, MissionHero, type TocItem } from "../components/mission";
import { AnimatedCounter, Stagger, StaggerItem } from "../components/motion";
import { CtaBand } from "../components/ui/Section";

const crumbs = [{ name: "Inicio", url: "/" }, { name: "Misión" }, { name: "Comercios" }];
const toc: TocItem[] = [
  { id: "onboarding", label: "Onboarding masivo" },
  { id: "el-kit", label: "El kit" },
  { id: "tarjetas-nfc", label: "Tarjetas NFC" },
];

const MerchantsPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title='Misión: Comercios Bitcoin · Veintiuno'
        description='Onboarding masivo de comercios Bitcoin en Latinoamérica con POS y tarjetas NFC. Que todo comercio acepte sats, en cada ciudad.'
        keywords={[
          "comercios bitcoin",
          "bitcoin pagos",
          "POS bitcoin",
          "NFC bitcoin",
          "tarjetas bitcoin",
          "veintiuno",
        ]}
        url='/mission/merchants'
        type='website'
      />

      <div className='min-h-screen'>
        <MissionHero
          badge='Misión · Comercios'
          title='Comercios'
          subtitle='Multiplicar comercios Bitcoin en Latinoamérica'
          crumbs={crumbs}
        />

        <GuideLayout toc={toc}>
          <GuideSection id='onboarding' eyebrow='El plan' title='Onboarding masivo de comercios'>
            <p className='lede max-w-2xl'>
              Es importante que los comercios se mantengan activos en la red.
              Por eso entregamos las herramientas para que cada negocio pueda
              recibir Bitcoin en segundos.
            </p>
          </GuideSection>

          <GuideSection id='el-kit' eyebrow='El kit' title='Cada comunidad recibe'>
            <Stagger stagger={0.06} className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
              {[
                { icon: Store, value: 15, label: "Puntos de venta (POS)", body: "Para que comercios reciban pagos en Bitcoin sin fricciones." },
                { icon: CreditCard, value: 200, label: "Tarjetas NFC", body: "Coleccionables que circulan y atraen usuarios al comercio." },
              ].map(({ icon: Icon, value, label, body }) => (
                <StaggerItem key={label} className='h-full' distance={20}>
                  <div className='card h-full p-6 md:p-8'>
                    <div className='flex items-start justify-between gap-4'>
                      <div className='font-display text-7xl leading-none text-ink-800'>
                        <AnimatedCounter to={value} />
                      </div>
                      <Icon aria-hidden='true' className='h-6 w-6 shrink-0 text-gray-500' />
                    </div>
                    <div className='mt-4 text-lg font-extrabold tracking-tight text-ink-800'>{label}</div>
                    <p className='mt-1 text-gray-600'>{body}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </GuideSection>

          <GuideSection id='tarjetas-nfc' eyebrow='Incentivos' title='Tarjetas NFC'>
            <p className='max-w-2xl text-lg leading-relaxed text-gray-700'>
              Las tarjetas NFC pueden ser entregadas por los comercios e
              incrementan las chances de recibir usuarios que las
              coleccionan. Esto proporciona un{" "}
              <strong className='font-semibold text-ink-800'>
                incentivo para que el comercio se mantenga activo
              </strong>{" "}
              y tenga un mayor alcance en la red.
            </p>
          </GuideSection>
        </GuideLayout>

        <CtaBand
          title='Que todo comercio acepte sats'
          description='Conocé las tarjetas coleccionables que circulan por los comercios de la red.'
          action={{ label: "Ver tarjetas", href: "/cards" }}
        />
      </div>
    </>
  );
};

export default MerchantsPage;
