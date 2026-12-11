import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { Bebas_Neue, Oswald } from 'next/font/google'

// Web pública de Vida Activa (textos al públic en català).
// El panel de gestión sigue en /admin y las reservas en /reservar.

const bebas = Bebas_Neue({ weight: '400', subsets: ['latin'], variable: '--font-bebas' })
const oswald = Oswald({ subsets: ['latin'], variable: '--font-oswald' })

const INSTAGRAM = 'https://www.instagram.com/vidaactiva.comunitat/'
const TIKTOK = 'https://www.tiktok.com/@vidaactiva.comunitat'
const DISCORD = 'https://discord.gg/FE7Wdr2x'

export const metadata: Metadata = {
  metadataBase: new URL('https://vidaactiva-kappa.vercel.app'),
  title: 'Vida Activa · Entrena, supera’t, viu actiu',
  description:
    'Entrenament funcional i de força a l’aire lliure, per a tots els nivells. Classes de dilluns a dijous a les 18:00 i a les 19:00.',
  openGraph: {
    title: 'Vida Activa · Entrena, supera’t, viu actiu',
    description: 'És esport, és salut, és vida — per a tothom.',
    images: [{ url: '/web/portada.jpg', alt: 'Vida Activa' }],
    locale: 'ca_ES',
    type: 'website',
  },
}

const nav = [
  { href: '#qui-som', label: 'Qui som' },
  { href: '#classes', label: 'Classes' },
  { href: '#tarifes', label: 'Tarifes' },
  { href: '#especials', label: 'Especials' },
  { href: '#comunitat', label: 'Comunitat' },
  { href: '#contacte', label: 'Contacte' },
]

const principis = [
  { t: 'Personalitzat', d: 'Expectatives realistes i adaptades al teu punt de partida.' },
  { t: 'Progrés constant', d: 'Avancem pas a pas, sense presses i sense lesions.' },
  { t: 'Escoltar el cos', d: 'Aprenem a entendre què ens demana el cos a cada sessió.' },
  { t: 'Benestar global', d: 'Força, mobilitat i equilibri per guanyar salut i energia.' },
]

const fotos = ['/web/foto1.jpg', '/web/foto2.jpg', '/web/foto3.jpg', '/web/foto4.jpg']

function Titol({ petit, children }: { petit: string; children: React.ReactNode }) {
  return (
    <div className="mb-10">
      <p className="font-[family-name:var(--font-oswald)] uppercase tracking-[0.3em] text-sm text-va-pink">
        {petit}
      </p>
      <div className="h-1 w-16 bg-va-pink mt-3 mb-4" />
      <h2 className="font-[family-name:var(--font-bebas)] text-5xl md:text-6xl leading-none text-white">
        {children}
      </h2>
    </div>
  )
}

function Pinzellada({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`bg-va-pink text-white ${className}`}
      style={{ clipPath: 'polygon(1% 4%, 99% 0, 97% 52%, 100% 96%, 0 100%, 2% 48%)' }}
    >
      {children}
    </div>
  )
}

export default function Home() {
  return (
    <div
      lang="ca"
      className={`${bebas.variable} ${oswald.variable} bg-va-dark text-white min-h-screen`}
    >
      {/* Capçalera */}
      <header className="sticky top-0 z-30 bg-va-dark/90 backdrop-blur border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <a href="#inici" className="flex items-center gap-3 shrink-0">
            <Image src="/logopng.png" alt="Vida Activa" width={44} height={44} className="rounded-md" />
            <span className="font-[family-name:var(--font-bebas)] text-2xl tracking-wide">Vida Activa</span>
          </a>
          <nav className="hidden md:flex gap-6 font-[family-name:var(--font-oswald)] uppercase text-sm tracking-wider">
            {nav.map((n) => (
              <a key={n.href} href={n.href} className="text-white/80 hover:text-va-pink transition">
                {n.label}
              </a>
            ))}
          </nav>
          <Link
            href="/reservar"
            className="font-[family-name:var(--font-oswald)] uppercase text-sm tracking-wider bg-va-pink px-4 py-2 rounded hover:brightness-110 transition"
          >
            Reserva
          </Link>
        </div>
        <nav className="md:hidden flex gap-5 overflow-x-auto px-4 pb-3 font-[family-name:var(--font-oswald)] uppercase text-xs tracking-wider">
          {nav.map((n) => (
            <a key={n.href} href={n.href} className="text-white/70 whitespace-nowrap">
              {n.label}
            </a>
          ))}
        </nav>
      </header>

      {/* Portada */}
      <section id="inici" className="relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 grid md:grid-cols-2 gap-8 items-center py-14 md:py-20">
          <div>
            <p className="font-[family-name:var(--font-oswald)] uppercase tracking-[0.2em] text-white/80 text-sm md:text-base">
              Moviment. Salut. Benestar.
              <br />
              Aire lliure. Qualitat de vida.
            </p>
            <div className="h-1 w-20 bg-va-pink my-6" />
            <h1 className="font-[family-name:var(--font-bebas)] text-7xl md:text-8xl leading-[0.9]">
              Entrena.
              <br />
              Gaudeix.
              <br />
              <span className="text-va-pink">Viu millor.</span>
            </h1>
            <p className="mt-6 text-lg text-white/80 max-w-md">
              Vida Activa és un projecte per moure’s i cuidar-se, per a tothom. Esport proper, adaptat i
              conscient que encaixa en el teu dia a dia.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/reservar"
                className="font-[family-name:var(--font-oswald)] uppercase tracking-wider bg-va-pink px-6 py-3 rounded hover:brightness-110 transition"
              >
                Reserva la teva plaça
              </Link>
              <a
                href="#tarifes"
                className="font-[family-name:var(--font-oswald)] uppercase tracking-wider border border-white/30 px-6 py-3 rounded hover:border-va-pink hover:text-va-pink transition"
              >
                Horaris i tarifes
              </a>
            </div>
          </div>
          <div className="relative aspect-[504/592] w-full max-w-lg mx-auto">
            <Image
              src="/web/portada.jpg"
              alt="Entrenament amb kettlebell a l’aire lliure"
              fill
              priority
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover rounded-lg"
            />
            <div className="absolute inset-0 rounded-lg bg-gradient-to-t from-va-dark/70 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 border border-va-pink/70 bg-va-dark/80 p-4 rounded">
              <p className="font-[family-name:var(--font-bebas)] text-3xl text-va-pink leading-none">Per a adults</p>
              <p className="font-[family-name:var(--font-oswald)] uppercase text-sm mt-2 text-white/90">
                ✓ Tots els nivells &nbsp; ✓ Adaptat a tu
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Tira de fotos */}
      <div className="max-w-6xl mx-auto px-4 grid grid-cols-4 gap-2 md:gap-4">
        {fotos.map((f) => (
          <div key={f} className="relative aspect-[185/204] rounded overflow-hidden">
            <Image src={f} alt="" fill sizes="(min-width: 1152px) 280px, 25vw" className="object-cover" />
          </div>
        ))}
      </div>

      {/* Qui som */}
      <section id="qui-som" className="max-w-6xl mx-auto px-4 py-20 scroll-mt-28">
        <Titol petit="La nostra missió">Qui som</Titol>
        <div className="grid md:grid-cols-2 gap-10 text-white/80 text-lg leading-relaxed">
          <p>
            Volem portar el moviment, la força i el benestar a totes les persones, sigui quin sigui el seu
            punt de partida. Entenem l’esport com una part agradable del dia a dia: sessions a l’aire lliure,
            en entorns naturals, que enforteixen, connecten i milloren la qualitat de vida.
          </p>
          <p>
            Estem especialitzades a treballar amb dones, tenint en compte les seves necessitats, ritmes i
            realitats, però les activitats són obertes a tothom. Un esport accessible, proper i sostenible,
            per conèixer-se, cuidar-se i compartir.
          </p>
        </div>
        <p className="mt-10 font-[family-name:var(--font-bebas)] text-4xl md:text-5xl">
          És esport, és salut, és vida — <span className="text-va-pink">per a tothom.</span>
        </p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-12">
          {principis.map((p) => (
            <div key={p.t} className="border border-white/15 rounded p-5 hover:border-va-pink transition">
              <h3 className="font-[family-name:var(--font-oswald)] uppercase tracking-wider text-va-pink">{p.t}</h3>
              <p className="mt-2 text-white/75">{p.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Classes 2027 */}
      <section id="classes" className="bg-gradient-to-b from-[#1a0711] to-va-dark scroll-mt-28">
        <div className="max-w-6xl mx-auto px-4 py-20">
          <Titol petit="Temporada 2027">Classe Vida Activa</Titol>
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-6">
            <p className="font-[family-name:var(--font-bebas)] text-4xl">De dilluns a dijous</p>
            <p className="font-[family-name:var(--font-bebas)] text-6xl text-va-pink leading-none">
              18:00 <span className="text-white text-3xl">i</span> 19:00
            </p>
          </div>
          <p className="mt-8 font-[family-name:var(--font-oswald)] uppercase tracking-[0.2em] text-sm text-va-pink">
            Tria la teva versió
          </p>
          <div className="grid md:grid-cols-2 gap-6 mt-4">
            <div className="border border-white/15 rounded p-6">
              <h3 className="font-[family-name:var(--font-bebas)] text-4xl">Activa’t</h3>
              <p className="font-[family-name:var(--font-oswald)] uppercase text-white/60 text-sm tracking-wider">
                Entrenament funcional
              </p>
              <p className="mt-4 text-white/80">
                Força, cardio, mobilitat i equilibri amb kettlebells, manuelles, wallball, bandes elàstiques i
                core. Un entrenament complet i adaptat al teu nivell.
              </p>
            </div>
            <div className="border border-white/15 rounded p-6">
              <h3 className="font-[family-name:var(--font-bebas)] text-4xl">Específic de força</h3>
              <p className="font-[family-name:var(--font-oswald)] uppercase text-white/60 text-sm tracking-wider">
                Treball de força
              </p>
              <p className="mt-4 text-white/80">
                Sessions centrades a guanyar força de manera segura i progressiva, amb tècnica i seguiment
                per a més autonomia i més salut.
              </p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="bg-va-pink px-3 py-1 font-[family-name:var(--font-oswald)] uppercase text-sm">+ Extra</span>
            <p className="text-white/85">A cada classe dediquem uns minuts a l’enfortiment i control del sòl pèlvic.</p>
          </div>
        </div>
      </section>

      {/* Tarifes */}
      <section id="tarifes" className="max-w-6xl mx-auto px-4 py-20 scroll-mt-28">
        <Titol petit="Quotes mensuals">Tarifes 2027</Titol>
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { t: '1 dia / setmana', p: '25', s: 'al mes' },
            { t: '2 dies / setmana', p: '40', s: 'al mes', destacat: true },
            { t: 'Classe solta', p: '8', s: 'per sessió' },
          ].map((q) => (
            <div
              key={q.t}
              className={`rounded p-6 text-center border ${
                q.destacat ? 'border-va-pink bg-[#1a0711]' : 'border-white/15'
              }`}
            >
              <p className="font-[family-name:var(--font-oswald)] uppercase tracking-wider text-white/80">{q.t}</p>
              <p className="font-[family-name:var(--font-bebas)] text-7xl mt-2">
                {q.p}
                <span className="text-4xl">€</span>
              </p>
              <p className="text-white/60">{q.s}</p>
            </div>
          ))}
        </div>
        <Pinzellada className="mt-8 px-8 py-6 flex flex-col sm:flex-row sm:items-center gap-4">
          <p className="font-[family-name:var(--font-bebas)] text-7xl leading-none">
            25<span className="text-4xl">€</span>
          </p>
          <div>
            <p className="font-[family-name:var(--font-bebas)] text-3xl">Assegurança anual · Pagament únic</p>
            <p className="text-white/95">
              Per a socis nous o socis que encara no la tinguin. Es paga una sola vegada i cobreix tot l’any
              2027.
            </p>
          </div>
        </Pinzellada>
      </section>

      {/* Activitats especials */}
      <section id="especials" className="bg-gradient-to-b from-[#06121f] to-va-dark scroll-mt-28">
        <div className="max-w-6xl mx-auto px-4 py-20">
          <div className="mb-10">
            <p className="font-[family-name:var(--font-oswald)] uppercase tracking-[0.3em] text-sm text-sky-400">
              Entrenament a mida
            </p>
            <div className="h-1 w-16 bg-sky-500 mt-3 mb-4" />
            <h2 className="font-[family-name:var(--font-bebas)] text-5xl md:text-6xl leading-none">
              Activitats <span className="text-sky-400">especials</span>
            </h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="border border-sky-500/60 rounded p-6">
              <p className="font-[family-name:var(--font-oswald)] uppercase tracking-[0.2em] text-xs text-sky-400">
                A la piscina
              </p>
              <h3 className="font-[family-name:var(--font-bebas)] text-4xl mt-1">Preparació proves de bomber</h3>
              <p className="mt-3 text-white/80">Entrenament específic per superar les proves físiques i aquàtiques.</p>
            </div>
            <div className="border border-sky-500/60 rounded p-6">
              <p className="font-[family-name:var(--font-oswald)] uppercase tracking-[0.2em] text-xs text-sky-400">
                A l’aigua o a l’exterior
              </p>
              <h3 className="font-[family-name:var(--font-bebas)] text-4xl mt-1">Recuperació de lesions</h3>
              <p className="mt-3 text-white/80">Treball progressiu per tornar a moure’t amb seguretat.</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-6 font-[family-name:var(--font-oswald)] uppercase text-center text-sm md:text-base">
            {['Entrenament específic', 'Seguiment', 'Adaptacions'].map((x) => (
              <p key={x} className="border-b-2 border-sky-500 pb-2">
                {x}
              </p>
            ))}
          </div>
          <div
            className="mt-8 bg-sky-500 px-8 py-6 flex flex-col sm:flex-row sm:items-center gap-4"
            style={{ clipPath: 'polygon(1% 4%, 99% 0, 97% 52%, 100% 96%, 0 100%, 2% 48%)' }}
          >
            <p className="font-[family-name:var(--font-bebas)] text-7xl leading-none">
              25<span className="text-4xl">€</span>
            </p>
            <div>
              <p className="font-[family-name:var(--font-bebas)] text-3xl">Per sessió · D’1 a 4 persones</p>
              <p>
                El preu és el mateix si véns sol o amb 3 persones més, com una pista de pàdel. Mateix preu per a
                les dues activitats.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Comunitat */}
      <section id="comunitat" className="max-w-6xl mx-auto px-4 py-20 scroll-mt-28">
        <Titol petit="Entrena, connecta i creix">Comunitat</Titol>
        <div className="grid md:grid-cols-2 gap-10 items-center">
          <p className="text-lg text-white/80 leading-relaxed">
            Vida Activa és molt més que un entrenament: és un espai per cuidar-te i compartir. Reptes, progrés i
            bon ambient amb gent que, com tu, vol viure amb més energia. Uneix-te a la comunitat i assabenta’t de
            tot el que fem.
          </p>
          <div className="flex flex-col gap-3 font-[family-name:var(--font-oswald)] uppercase tracking-wider">
            <a href={DISCORD} target="_blank" rel="noopener noreferrer" className="border border-white/20 rounded px-5 py-4 hover:border-va-pink hover:text-va-pink transition">
              Discord · Uneix-te al grup →
            </a>
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="border border-white/20 rounded px-5 py-4 hover:border-va-pink hover:text-va-pink transition">
              Instagram · @vidaactiva.comunitat →
            </a>
            <a href={TIKTOK} target="_blank" rel="noopener noreferrer" className="border border-white/20 rounded px-5 py-4 hover:border-va-pink hover:text-va-pink transition">
              TikTok · @vidaactiva.comunitat →
            </a>
          </div>
        </div>
      </section>

      {/* Contacte / crida final */}
      <section id="contacte" className="bg-[#1a0711] scroll-mt-28">
        <div className="max-w-6xl mx-auto px-4 py-20 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="font-[family-name:var(--font-bebas)] text-4xl text-white/90">Prova</p>
            <p className="font-[family-name:var(--font-bebas)] text-6xl text-va-pink leading-none">1 sessió gratuïta</p>
            <p className="font-[family-name:var(--font-oswald)] uppercase tracking-wider text-white/70 mt-2">Sense compromís</p>
          </div>
          <div>
            <p className="font-[family-name:var(--font-oswald)] uppercase tracking-wider text-xl">Tu ets el teu millor projecte.</p>
            <p className="font-[family-name:var(--font-bebas)] italic text-7xl text-va-pink -rotate-2">Uneix-te!</p>
            <div className="mt-6 flex flex-wrap gap-4">
              <Link
                href="/reservar"
                className="font-[family-name:var(--font-oswald)] uppercase tracking-wider bg-va-pink px-6 py-3 rounded hover:brightness-110 transition"
              >
                Reserva la teva plaça
              </Link>
              <a
                href={INSTAGRAM}
                target="_blank"
                rel="noopener noreferrer"
                className="font-[family-name:var(--font-oswald)] uppercase tracking-wider border border-white/30 px-6 py-3 rounded hover:border-va-pink hover:text-va-pink transition"
              >
                Escriu-nos
              </a>
            </div>
            <p className="mt-4 text-white/60">Places limitades · Aire lliure i entorns naturals</p>
          </div>
        </div>
      </section>

      {/* Peu */}
      <footer className="border-t border-white/10">
        <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-white/50">
          <div className="flex items-center gap-3">
            <Image src="/logopng.png" alt="" width={32} height={32} className="rounded" />
            <span>
              Vida Activa · <span className="text-va-pink">entrena · supera’t · viu actiu</span>
            </span>
          </div>
          <div className="flex gap-5">
            <span>© Vida Activa</span>
            <Link href="/admin" className="hover:text-white">
              Accés gestió
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
