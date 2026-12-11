import Link from 'next/link'
import Image from 'next/image'

// Piezas comunes de la web pública (textos en catalán).

export const INSTAGRAM = 'https://www.instagram.com/vidaactiva.comunitat/'
export const DISCORD = 'https://discord.gg/FE7Wdr2x'
export const WHATSAPP = 'https://wa.me/34611862732?text=' + encodeURIComponent('Hola! Vull informació de Vida Activa.')
export const TELEFON = '611 86 27 32'

export const bebas = 'font-[family-name:var(--font-bebas)]'
export const oswald = 'font-[family-name:var(--font-oswald)]'

export const fotos = ['/web/foto1.jpg', '/web/foto2.jpg', '/web/foto3.jpg', '/web/foto4.jpg']

// Cabecera de cada página interior: título grande sobre fondo oscuro.
export function Capcalera({
  petit,
  titol,
  accent,
  text,
  color = 'pink',
}: {
  petit: string
  titol: string
  accent?: string
  text?: string
  color?: 'pink' | 'blue'
}) {
  const c = color === 'blue' ? 'text-sky-400' : 'text-va-pink'
  const b = color === 'blue' ? 'bg-sky-500' : 'bg-va-pink'
  const fons = color === 'blue' ? 'from-[#06121f]' : 'from-[#1a0711]'
  return (
    <section className={`bg-gradient-to-b ${fons} to-va-dark`}>
      <div className="max-w-6xl mx-auto px-4 pt-16 pb-12">
        <p className={`${oswald} uppercase tracking-[0.3em] text-sm ${c}`}>{petit}</p>
        <div className={`h-1 w-16 ${b} mt-3 mb-4`} />
        <h1 className={`${bebas} text-6xl md:text-8xl leading-none`}>
          {titol} {accent && <span className={c}>{accent}</span>}
        </h1>
        {text && <p className="mt-6 text-lg text-white/80 max-w-2xl">{text}</p>}
      </div>
    </section>
  )
}

// Título de sección dentro de un bloque claro u oscuro.
export function Titol({
  petit,
  children,
  clar = false,
}: {
  petit: string
  children: React.ReactNode
  clar?: boolean
}) {
  return (
    <div className="mb-8">
      <p className={`${oswald} uppercase tracking-[0.3em] text-sm text-va-pink`}>{petit}</p>
      <div className="h-1 w-16 bg-va-pink mt-3 mb-4" />
      <h2 className={`${bebas} text-5xl md:text-6xl leading-none ${clar ? 'text-va-dark' : 'text-white'}`}>
        {children}
      </h2>
    </div>
  )
}

export const pinzellada = { clipPath: 'polygon(1% 4%, 99% 0, 97% 52%, 100% 96%, 0 100%, 2% 48%)' }

export function Boto({
  href,
  children,
  tipus = 'ple',
}: {
  href: string
  children: React.ReactNode
  tipus?: 'ple' | 'linia' | 'fosc'
}) {
  const estils = {
    ple: 'bg-va-pink text-white hover:brightness-110',
    linia: 'border border-white/30 text-white hover:border-va-pink hover:text-va-pink',
    fosc: 'bg-va-dark text-white hover:bg-black',
  }
  const cls = `${oswald} inline-block uppercase tracking-wider px-6 py-3 rounded transition ${estils[tipus]}`
  if (href.startsWith('http')) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {children}
      </a>
    )
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  )
}

export function TiraFotos() {
  return (
    <div className="max-w-6xl mx-auto px-4 grid grid-cols-4 gap-2 md:gap-4">
      {fotos.map((f) => (
        <div key={f} className="relative aspect-[185/204] rounded overflow-hidden">
          <Image src={f} alt="" fill sizes="(min-width: 1152px) 280px, 25vw" className="object-cover" />
        </div>
      ))}
    </div>
  )
}

// Banda final con llamada a reservar, igual en todas las páginas.
export function CridaFinal() {
  return (
    <section className="bg-va-pink">
      <div className="max-w-6xl mx-auto px-4 py-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <p className={`${oswald} uppercase tracking-wider text-white/90`}>Tu ets el teu millor projecte.</p>
          <p className={`${bebas} text-5xl md:text-6xl leading-none`}>Prova 1 sessió gratuïta</p>
        </div>
        <Boto href="/reservar" tipus="fosc">
          Reserva la teva plaça
        </Boto>
      </div>
    </section>
  )
}
