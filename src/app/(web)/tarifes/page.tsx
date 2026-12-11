import type { Metadata } from 'next'
import Link from 'next/link'
import { Capcalera, CridaFinal, bebas, oswald, pinzellada } from '../ui'

export const metadata: Metadata = { title: 'Tarifes 2027' }

const quotes = [
  { t: '1 dia / setmana', p: '25', s: 'al mes' },
  { t: '2 dies / setmana', p: '40', s: 'al mes', destacat: true },
  { t: 'Classe solta', p: '8', s: 'per sessió' },
]

export default function Tarifes() {
  return (
    <>
      <Capcalera petit="Quotes mensuals" titol="Tarifes" accent="2027" text="Classe Vida Activa, de dilluns a dijous a les 18:00 i a les 19:00." />

      <section className="max-w-6xl mx-auto px-4 pb-20">
        <div className="grid sm:grid-cols-3 gap-4">
          {quotes.map((q) => (
            <div
              key={q.t}
              className={`rounded-lg p-8 text-center ${
                q.destacat ? 'bg-va-pink text-white' : 'bg-white text-va-dark'
              }`}
            >
              <p className={`${oswald} uppercase tracking-wider ${q.destacat ? 'text-white/90' : 'text-black/60'}`}>
                {q.t}
              </p>
              <p className={`${bebas} text-8xl leading-none mt-3`}>
                {q.p}
                <span className="text-5xl">€</span>
              </p>
              <p className={q.destacat ? 'text-white/85' : 'text-black/60'}>{q.s}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 bg-va-pink px-8 py-6 flex flex-col sm:flex-row sm:items-center gap-4" style={pinzellada}>
          <p className={`${bebas} text-7xl leading-none`}>
            25<span className="text-4xl">€</span>
          </p>
          <div>
            <p className={`${bebas} text-3xl`}>Assegurança anual · Pagament únic</p>
            <p className="text-white/95">
              Per a socis nous o socis que encara no la tinguin. Es paga una sola vegada i cobreix tot l’any 2027.
            </p>
          </div>
        </div>

        <div className="mt-10 border border-sky-500/60 rounded-lg p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className={`${oswald} uppercase tracking-[0.2em] text-xs text-sky-400`}>Activitats específiques</p>
            <p className={`${bebas} text-3xl mt-1`}>25 € per sessió · d’1 a 4 persones</p>
          </div>
          <Link href="/activitats-especifiques" className={`${oswald} uppercase tracking-wider text-sky-400 hover:text-sky-300`}>
            Més informació →
          </Link>
        </div>
      </section>

      <CridaFinal />
    </>
  )
}
