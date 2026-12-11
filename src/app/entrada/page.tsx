import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { Bebas_Neue, Oswald } from 'next/font/google'

// Pantalla de entrada de vidaactiva-kappa.vercel.app: elegir web o reservas.

const bebas = Bebas_Neue({ weight: '400', subsets: ['latin'], variable: '--font-bebas' })
const oswald = Oswald({ subsets: ['latin'], variable: '--font-oswald' })

export const metadata: Metadata = {
  metadataBase: new URL('https://vidaactiva-kappa.vercel.app'),
  title: 'Vida Activa',
  description: 'Entra a la web o reserva la teva classe.',
  openGraph: {
    title: 'Vida Activa',
    description: 'Entra a la web o reserva la teva classe.',
    images: [{ url: '/logopng.png', alt: 'Vida Activa' }],
    locale: 'ca_ES',
    type: 'website',
  },
}

const WEB = 'https://vidaactiva-comunitat.vercel.app'

export default function Entrada() {
  const boto = `font-[family-name:var(--font-bebas)] block w-full text-center text-4xl tracking-wide py-5 rounded-lg transition`
  return (
    <main
      lang="ca"
      className={`${bebas.variable} ${oswald.variable} min-h-screen bg-va-dark text-white flex flex-col items-center justify-center p-6`}
    >
      <div className="w-full max-w-sm text-center">
        <Image src="/logopng.png" alt="Vida Activa" width={180} height={180} className="mx-auto rounded-2xl h-auto" priority />
        <p className="font-[family-name:var(--font-oswald)] uppercase tracking-[0.25em] text-sm text-white/70 mt-4">
          Què vols fer?
        </p>
        <div className="mt-8 flex flex-col gap-4">
          <a href={WEB} className={`${boto} bg-white text-va-dark hover:bg-white/90`}>
            Web
          </a>
          <Link href="/reservar" className={`${boto} bg-va-pink text-white hover:brightness-110`}>
            Reserves
          </Link>
        </div>
        <Link href="/admin" className="inline-block mt-10 text-xs text-white/40 hover:text-white/70">
          Accés gestió
        </Link>
      </div>
    </main>
  )
}
