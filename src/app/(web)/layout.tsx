import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { Bebas_Neue, Oswald } from 'next/font/google'
import Navegacio from './Navegacio'
import { INSTAGRAM, DISCORD, WHATSAPP, TELEFON } from './ui'

// Web pública de Vida Activa (en catalán). El panel sigue en /admin y las reservas en /reservar.

const bebas = Bebas_Neue({ weight: '400', subsets: ['latin'], variable: '--font-bebas' })
const oswald = Oswald({ subsets: ['latin'], variable: '--font-oswald' })

export const metadata: Metadata = {
  metadataBase: new URL('https://vidaactiva-comunitat.vercel.app'),
  title: {
    default: 'Vida Activa · Entrena, supera’t, viu actiu',
    template: '%s · Vida Activa',
  },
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

export default function WebLayout({ children }: { children: React.ReactNode }) {
  const xarxa = 'hover:text-va-pink transition'
  return (
    <div lang="ca" className={`${bebas.variable} ${oswald.variable} bg-va-dark text-white min-h-screen flex flex-col`}>
      <header className="sticky top-0 z-30 bg-va-dark/95 backdrop-blur border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <Image src="/logopng.png" alt="Vida Activa" width={44} height={44} className="rounded-md" />
            <span className="font-[family-name:var(--font-bebas)] text-2xl tracking-wide">Vida Activa</span>
          </Link>
          <nav className="hidden md:flex gap-6 font-[family-name:var(--font-oswald)] uppercase text-sm tracking-wider">
            <Navegacio />
          </nav>
          <Link
            href="/reservar"
            className="font-[family-name:var(--font-oswald)] uppercase text-sm tracking-wider bg-va-pink px-4 py-2 rounded hover:brightness-110 transition"
          >
            Reserva
          </Link>
        </div>
        <nav className="md:hidden flex gap-5 overflow-x-auto px-4 pb-3 font-[family-name:var(--font-oswald)] uppercase text-xs tracking-wider">
          <Navegacio mobil />
        </nav>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-white text-va-dark">
        <div className="max-w-6xl mx-auto px-4 py-10 grid gap-8 md:grid-cols-3 text-sm">
          <div className="flex items-start gap-3">
            <Image src="/logopng.png" alt="" width={48} height={48} className="rounded" />
            <div>
              <p className="font-[family-name:var(--font-bebas)] text-2xl leading-none">Vida Activa</p>
              <p className="text-va-pink">entrena · supera’t · viu actiu</p>
            </div>
          </div>
          <div>
            <p className="font-[family-name:var(--font-oswald)] uppercase tracking-wider text-black/50 mb-2">Classes</p>
            <p>De dilluns a dijous, 18:00 i 19:00</p>
            <p>Aire lliure · entorns naturals</p>
          </div>
          <div>
            <p className="font-[family-name:var(--font-oswald)] uppercase tracking-wider text-black/50 mb-2">Segueix-nos</p>
            <div className="flex flex-wrap gap-4">
              <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className={xarxa}>Instagram</a>
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className={xarxa}>WhatsApp {TELEFON}</a>
              <a href={DISCORD} target="_blank" rel="noopener noreferrer" className={xarxa}>Discord</a>
            </div>
          </div>
        </div>
        <div className="border-t border-black/10">
          <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between text-xs text-black/50">
            <span>© Vida Activa</span>
            <Link href="/admin" className="hover:text-black">Accés gestió</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
