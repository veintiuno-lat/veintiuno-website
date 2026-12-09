import React from "react";
import { Cpu } from "lucide-react";
import SEOHead from "../components/seo/SEOHead";
import { Callout, GuideLayout, GuideSection, MissionHero, StepCard, type TocItem } from "../components/mission";
import { Stagger, StaggerItem } from "../components/motion";
import { CtaBand } from "../components/ui/Section";

const infoBox = "rounded-xl border border-gray-200 bg-gray-50 p-4 md:p-6";
const boxTitle = "mb-4 text-lg font-extrabold tracking-tight text-ink-800";
const steps = "list-decimal space-y-3 pl-6 marker:font-semibold marker:text-orange-text";
const code = "rounded-sm border border-gray-200 bg-gray-100 px-1.5 py-0.5 font-mono text-[0.9em] text-ink-800";

const crumbs = [{ name: "Inicio", url: "/" }, { name: "Misión" }, { name: "Stack" }];
const toc: TocItem[] = [
  { id: "hardware", label: "0 · El hardware" },
  { id: "umbrel", label: "1 · Umbrel" },
  { id: "nodo-bitcoin", label: "2 · Nodo Bitcoin" },
  { id: "nodo-lightning", label: "3 · Nodo Lightning" },
  { id: "alby-hub", label: "4 · Alby Hub" },
  { id: "lawallet", label: "5 · LaWallet" },
  { id: "resultado-final", label: "Resultado final" },
];

const StackPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title='Stack Bitcoin Soberano · Veintiuno'
        description='Guía paso a paso para armar tu nodo Bitcoin: mini PC, Umbrel, Bitcoin Core, Lightning Network, Alby Hub y LaWallet. Soberanía total en español.'
        keywords={[
          "bitcoin node",
          "umbrel",
          "lightning network",
          "alby hub",
          "lawallet",
          "nodo bitcoin",
          "mini pc bitcoin",
          "self custody",
          "soberanía bitcoin",
        ]}
        url='/mission/stack'
        type='website'
      />

      <div className='min-h-screen'>
        <MissionHero
          badge='Misión · Stack'
          title='Stack'
          subtitle='Tu nodo. Tu dinero. Tus reglas.'
          crumbs={crumbs}
        />

        <GuideLayout toc={toc}>
          <div className='flex max-w-2xl flex-col gap-5 text-lg leading-relaxed text-gray-700 md:text-xl'>
            <p>
              Correr tu propio nodo es el acto máximo de soberanía en
              Bitcoin. No dependés de terceros para validar tus
              transacciones, no confiás en nadie —{" "}
              <strong className='font-semibold text-ink-800'>verificás todo vos mismo</strong>.
            </p>
            <p>
              El stack completo son <strong className='font-semibold text-ink-800'>5 pasos</strong>:
              una mini PC como hardware, y 4 aplicaciones que te dan control
              total sobre tu dinero.
            </p>
          </div>

          <StepCard
            step={0}
            id='hardware'
            title='El Hardware'
            logo='/logos/umbrel.png'
            logoAlt='Hardware'
          >
            <p>
              Necesitás una <strong>mini PC</strong> dedicada. No tu laptop,
              no un server en la nube — una computadora física que esté
              siempre prendida en tu casa o espacio.
            </p>
            <div className={infoBox}>
              <div className='flex items-center gap-3 mb-4'>
                <Cpu aria-hidden='true' className='h-5 w-5 text-gray-500' />
                <h3 className='text-lg font-extrabold tracking-tight text-ink-800'>
                  Requerimientos mínimos
                </h3>
              </div>
              <ul className='list-disc space-y-2 pl-6 marker:text-gray-400'>
                <li>
                  <strong>CPU:</strong> Intel N100 / AMD equivalente
                  (cualquier mini PC moderna)
                </li>
                <li>
                  <strong>RAM:</strong> 8 GB mínimo (16 GB recomendado)
                </li>
                <li>
                  <strong>Almacenamiento:</strong> SSD de 1 TB mínimo (la
                  blockchain de Bitcoin ocupa ~600 GB y crece)
                </li>
                <li>
                  <strong>Conexión:</strong> Ethernet (cable) recomendado,
                  WiFi funciona pero es menos estable
                </li>
                <li>
                  <strong>Energía:</strong> Encendida 24/7 — las mini PC
                  consumen entre 6-15W
                </li>
              </ul>
            </div>
            <p className='text-base text-gray-600'>
              Opciones populares: <strong>Beelink Mini S12</strong>,
              Intel NUC, o cualquier mini PC con las specs de arriba.
              Presupuesto: ~USD 150-250.
            </p>
            {/* NOTE: Beelink link (https://www.bee-link.com/collections/mini-s-series) removed - returns 404 */}
          </StepCard>

          <StepCard step={1} id='umbrel' title='Umbrel' logo='/logos/umbrel.png'>
            <p>
              <a
                href='https://umbrel.com'
                target='_blank'
                rel='noopener noreferrer'
                className='link'
              >
                Umbrel
              </a>{" "}
              es el sistema operativo de tu nodo. Lo instalás en la mini PC y
              te da una interfaz web para administrar todo: apps, nodo
              Bitcoin, Lightning, y más.
            </p>
            <div className={infoBox}>
              <h3 className={boxTitle}>
                Instalación
              </h3>
              <ol className={steps}>
                <li>
                  Descargá Umbrel OS desde{" "}
                  <a
                    href='https://umbrel.com/umbrelos'
                    target='_blank'
                    rel='noopener noreferrer'
                    className='link'
                  >
                    umbrel.com/umbrelos
                  </a>
                </li>
                <li>
                  Flasheá la imagen en un USB con{" "}
                  <a
                    href='https://etcher.balena.io'
                    target='_blank'
                    rel='noopener noreferrer'
                    className='link'
                  >
                    Balena Etcher
                  </a>
                </li>
                <li>Conectá el USB a la mini PC y booteá desde ahí</li>
                <li>
                  Seguí las instrucciones en pantalla — creá tu cuenta y
                  contraseña
                </li>
                <li>
                  Accedé desde cualquier dispositivo en tu red local vía{" "}
                  <code className={code}>
                    umbrel.local
                  </code>
                </li>
              </ol>
            </div>
            <p>
              Umbrel funciona como un <strong>app store</strong> para tu
              nodo. Desde ahí vas a instalar las aplicaciones siguientes.
            </p>
          </StepCard>

          <StepCard step={2} id='nodo-bitcoin' title='Nodo Bitcoin' logo='/logos/bitcoin.png'>
            <p>
              <a
                href='https://bitcoin.org/en/bitcoin-core/'
                target='_blank'
                rel='noopener noreferrer'
                className='link'
              >
                Bitcoin Core
              </a>{" "}
              es el software que valida cada transacción y cada bloque.
              Cuando corrés tu propio nodo, dejás de confiar en terceros —
              verificás la cadena completa vos mismo.
            </p>
            <div className={infoBox}>
              <h3 className={boxTitle}>
                Instalación
              </h3>
              <ol className={steps}>
                <li>
                  En Umbrel, andá a la <strong>App Store</strong>
                </li>
                <li>
                  Buscá <strong>"Bitcoin Node"</strong> e instalalo
                </li>
                <li>
                  Esperá la sincronización inicial — puede tardar entre{" "}
                  <strong>2 a 7 días</strong> dependiendo de tu conexión y
                  hardware
                </li>
                <li>
                  Una vez sincronizado, tu nodo valida todas las
                  transacciones de la red
                </li>
              </ol>
            </div>
            <Callout tone='warning' label='Paciencia'>
              La sincronización inicial
              descarga y verifica toda la historia de Bitcoin (~600 GB). No
              apagues la mini PC durante este proceso. Después de la
              primera sincronización, se mantiene actualizado en tiempo
              real.
            </Callout>
          </StepCard>

          <StepCard
            step={3}
            id='nodo-lightning'
            title='Nodo Lightning'
            logo='/logos/lightning.svg'
            logoAlt='Lightning Network (LND)'
          >
            <p>
              <a
                href='https://lightning.network'
                target='_blank'
                rel='noopener noreferrer'
                className='link'
              >
                Lightning Network
              </a>{" "}
              es la capa de pagos instantáneos de Bitcoin. Con tu propio nodo
              Lightning, podés enviar y recibir sats en segundos, abrir
              canales, y participar en la red de pagos.
            </p>
            <div className={infoBox}>
              <h3 className={boxTitle}>
                Instalación
              </h3>
              <ol className={steps}>
                <li>
                  En Umbrel App Store, buscá{" "}
                  <strong>"Lightning Node"</strong> (
                  <a
                    href='https://github.com/lightningnetwork/lnd'
                    target='_blank'
                    rel='noopener noreferrer'
                    className='link'
                  >
                    LND
                  </a>
                  ) e instalalo
                </li>
                <li>
                  Esperá a que se sincronice con tu nodo Bitcoin (necesita
                  que Bitcoin Core esté 100% sincronizado)
                </li>
                <li>Creá una wallet Lightning desde la interfaz</li>
                <li>
                  <strong>Abrí canales</strong> con otros nodos para empezar
                  a rutear pagos
                </li>
              </ol>
            </div>
            <Callout tone='tip' label='Tip'>
              Para abrir canales necesitás sats
              on-chain. Empezá con 1-2 canales hacia nodos bien conectados
              (ej:{" "}
              <a
                href='https://amboss.space'
                target='_blank'
                rel='noopener noreferrer'
                className='link'
              >
                Amboss
              </a>{" "}
              te ayuda a encontrar buenos peers). Con el tiempo podés
              agregar más liquidez.
            </Callout>
          </StepCard>

          <StepCard step={4} id='alby-hub' title='Alby Hub' logo='/logos/alby-hub.png'>
            <p>
              <a
                href='https://getalby.com'
                target='_blank'
                rel='noopener noreferrer'
                className='link'
              >
                Alby Hub
              </a>{" "}
              es la interfaz que conecta tu nodo Lightning con el mundo. Te
              permite usar tu nodo desde el navegador, conectar wallets
              externas vía <strong>NWC (Nostr Wallet Connect)</strong>, y
              recibir pagos con tu propia Lightning Address.
            </p>
            <div className={infoBox}>
              <h3 className={boxTitle}>
                Instalación
              </h3>
              <ol className={steps}>
                <li>
                  En Umbrel App Store, buscá <strong>"Alby Hub"</strong> e
                  instalalo
                </li>
                <li>
                  Conectalo a tu nodo Lightning (LND) — Alby detecta
                  automáticamente tu nodo en Umbrel
                </li>
                <li>
                  Configurá tu <strong>Lightning Address</strong> (ej:{" "}
                  <code className={code}>
                    tunombre@getalby.com
                  </code>
                  )
                </li>
                <li>
                  Instalá la <strong>extensión de Alby</strong>{" "}
                  desde la{" "}
                  <a
                    href='https://getalby.com'
                    target='_blank'
                    rel='noopener noreferrer'
                    className='link'
                  >
                    página principal de Alby
                  </a>{" "}
                  en tu navegador para firmar y pagar desde cualquier sitio
                  web
                </li>
                {/* NOTE: Alby extension link (https://getalby.com/extension) removed - returns 404 */}
                <li>
                  Generá <strong>conexiones NWC</strong> para vincular
                  wallets externas (Amethyst, Damus, etc.) a tu propio nodo
                </li>
              </ol>
              <p className='mt-4'>
                <a
                  href='/guias/alby-hub-en-umbrel'
                  className='link'
                >
                  Ver la guía completa con capturas →
                </a>
              </p>
            </div>
            <Callout tone='note' label='¿Por qué Alby?'>
              Sin Alby, tu nodo
              Lightning solo es accesible desde la interfaz de Umbrel en tu
              red local. Alby te permite usar tu nodo desde cualquier
              lugar, conectar apps externas, y recibir pagos con una
              Lightning Address — todo apuntando a TU nodo, no a un
              custodio.
            </Callout>
          </StepCard>

          <StepCard step={5} id='lawallet' title='LaWallet' logo='/logos/lawallet.jpg'>
            <p>
              <a
                href='https://lawallet.io'
                target='_blank'
                rel='noopener noreferrer'
                className='link'
              >
                LaWallet
              </a>{" "}
              es la wallet de Bitcoin y Lightning diseñada para el uso
              diario. Conecta a tu nodo vía NWC (Nostr Wallet Connect) y te
              da una experiencia de pago simple, rápida y soberana.
            </p>
            <div className={infoBox}>
              <h3 className={boxTitle}>
                Configuración
              </h3>
              <ol className={steps}>
                <li>
                  Descargá LaWallet desde{" "}
                  <a
                    href='https://lawallet.io'
                    target='_blank'
                    rel='noopener noreferrer'
                    className='link'
                  >
                    lawallet.io
                  </a>{" "}
                  (web app o mobile)
                </li>
                <li>
                  Creá tu cuenta con tu clave Nostr (nsec) o generá una nueva
                </li>
                <li>
                  En Alby Hub, generá una <strong>conexión NWC</strong> nueva
                  para LaWallet
                </li>
                <li>
                  En LaWallet, conectá la cadena NWC — ahora tus pagos salen
                  directo de tu nodo
                </li>
                <li>
                  Listo — tenés una wallet mobile/web apuntando a TU
                  infraestructura
                </li>
              </ol>
            </div>
            <Callout tone='note' label='El poder del NWC'>
              LaWallet no custodia
              tus fondos. Se conecta a tu Alby Hub que se conecta a tu nodo
              Lightning que se conecta a tu nodo Bitcoin. Cadena completa
              de soberanía: vos controlás cada eslabón.
            </Callout>
          </StepCard>

          <GuideSection
            id='resultado-final'
            eyebrow='Resultado final'
            title='Tu stack soberano'
          >
            <p className='lede max-w-2xl'>Con estos 5 pasos tenés un stack soberano completo.</p>
            <Stagger stagger={0.06} className='mt-10 flex max-w-md flex-col items-stretch gap-2'>
              {[
                { logo: "/logos/lawallet.jpg", name: "LaWallet", desc: "Tu wallet diaria", connector: "NWC" },
                { logo: "/logos/alby-hub.png", name: "Alby Hub", desc: "Puente al mundo", connector: "↕" },
                { logo: "/logos/lightning.svg", name: "Lightning Node", desc: "Pagos instantáneos", connector: "↕" },
                { logo: "/logos/bitcoin.png", name: "Bitcoin Node", desc: "Validación soberana", connector: "↕" },
                { logo: "/logos/umbrel.png", name: "Umbrel", desc: "Sistema operativo", connector: "↕" },
                { name: "Mini PC", desc: "Tu hardware" },
              ].map((layer, idx) => (
                <React.Fragment key={layer.name}>
                  <StaggerItem distance={20}>
                    <div className='card flex items-center gap-4 px-5 py-4'>
                      {layer.logo ? (
                        <img src={layer.logo} alt={layer.name} loading='lazy' decoding='async' className='h-10 w-10 shrink-0 rounded-lg ring-1 ring-gray-200' />
                      ) : (
                        <span className='flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-600'>
                          <Cpu aria-hidden='true' className='h-5 w-5' />
                        </span>
                      )}
                      <div className='min-w-0'>
                        <div className='font-extrabold tracking-tight text-ink-800'>{layer.name}</div>
                        <div className='text-sm text-gray-600'>{layer.desc}</div>
                      </div>
                      <span aria-hidden='true' className='ml-auto font-display text-2xl leading-none text-gray-300'>
                        {String(5 - idx).padStart(2, "0")}
                      </span>
                    </div>
                  </StaggerItem>
                  {layer.connector && (
                    <StaggerItem distance={20} className='text-center font-mono text-sm text-gray-500'>
                      {layer.connector}
                    </StaggerItem>
                  )}
                </React.Fragment>
              ))}
            </Stagger>
          </GuideSection>
        </GuideLayout>

        <CtaBand
          title="Don't trust, verify"
          description='Tu nodo, tu dinero, tus reglas. Sin intermediarios, sin custodios, sin permiso.'
          action={{ label: "Encontrá tu comunidad", href: "/communities" }}
        />
      </div>
    </>
  );
};

export default StackPage;
