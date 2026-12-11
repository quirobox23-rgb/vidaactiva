import type { Metadata } from 'next'
import Cartell from '../Cartell'
import { Boto, Capcalera, CridaFinal, TiraFotos, bebas, oswald } from '../ui'

export const metadata: Metadata = { title: 'Classes' }

const versions = [
  {
    t: 'Activa’t',
    s: 'Entrenament funcional',
    d: 'Força, cardio, mobilitat i equilibri amb kettlebells, manuelles, wallball, bandes elàstiques i core. Un entrenament complet i adaptat al teu nivell.',
  },
  {
    t: 'Específic de força',
    s: 'Treball de força',
    d: 'Sessions centrades a guanyar força de manera segura i progressiva, amb tècnica i seguiment per a més autonomia i més salut.',
  },
]

export default function Classes() {
  return (
    <>
      <Capcalera
        petit="Temporada 2027"
        titol="Classe"
        accent="Vida Activa"
        text="Una sola classe, dues maneres d’entrenar. Tu tries la versió que et va millor cada dia."
      />

      <section className="max-w-6xl mx-auto px-4 pb-16">
        <Cartell
          src="/web/cartells/tarifes-2027.jpg"
          alt="Cartell Tarifes i activitats 2027"
          className="bg-white text-va-dark rounded-lg p-6 md:p-10 flex flex-wrap items-end justify-between gap-6"
        >
          <div>
            <p className={`${oswald} uppercase tracking-[0.2em] text-sm text-black/50`}>Horari</p>
            <p className={`${bebas} text-5xl leading-none mt-1`}>De dilluns a dijous</p>
            <p className={`${oswald} uppercase tracking-wider text-sm text-va-pink mt-3`}>Veure el cartell →</p>
          </div>
          <p className={`${bebas} text-7xl text-va-pink leading-none`}>
            18:00 <span className="text-va-dark text-4xl">i</span> 19:00
          </p>
        </Cartell>

        <p className={`mt-12 ${oswald} uppercase tracking-[0.2em] text-sm text-va-pink`}>Tria la teva versió</p>
        <div className="grid md:grid-cols-2 gap-6 mt-4">
          {versions.map((v) => (
            <div key={v.t} className="border border-white/15 rounded-lg p-8">
              <h2 className={`${bebas} text-5xl leading-none`}>{v.t}</h2>
              <p className={`${oswald} uppercase text-white/60 text-sm tracking-wider mt-1`}>{v.s}</p>
              <p className="mt-4 text-white/80 text-lg">{v.d}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 bg-white text-va-dark rounded-lg p-6 flex flex-wrap items-center gap-4">
          <span className={`bg-va-pink text-white px-3 py-1 ${oswald} uppercase text-sm`}>+ Extra</span>
          <p className="text-lg">A cada classe dediquem uns minuts a l’enfortiment i control del sòl pèlvic.</p>
        </div>

        <div className="mt-10 flex flex-wrap gap-4">
          <Boto href="/tarifes">Veure tarifes</Boto>
          <Boto href="/reservar" tipus="linia">
            Reserva la teva plaça
          </Boto>
        </div>
      </section>

      <div className="pb-20">
        <TiraFotos />
      </div>

      <CridaFinal />
    </>
  )
}
