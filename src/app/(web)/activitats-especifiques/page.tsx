import type { Metadata } from 'next'
import { Boto, Capcalera, CridaFinal, bebas, oswald, pinzellada } from '../ui'

export const metadata: Metadata = { title: 'Activitats específiques' }

const activitats = [
  {
    lloc: 'A la piscina',
    t: 'Preparació proves de bomber',
    d: 'Entrenament específic per superar les proves físiques i aquàtiques.',
  },
  {
    lloc: 'A l’aigua o a l’exterior',
    t: 'Recuperació de lesions',
    d: 'Treball progressiu per tornar a moure’t amb seguretat.',
  },
]

export default function ActivitatsEspecifiques() {
  return (
    <>
      <Capcalera
        petit="Entrenament a mida"
        titol="Activitats"
        accent="específiques"
        color="blue"
        text="Sessions pensades per a un objectiu concret, sol o en grup petit."
      />

      <section className="max-w-6xl mx-auto px-4 pb-20">
        <div className="grid md:grid-cols-2 gap-6">
          {activitats.map((a) => (
            <div key={a.t} className="bg-white text-va-dark rounded-lg p-8 border-t-4 border-sky-500">
              <p className={`${oswald} uppercase tracking-[0.2em] text-xs text-sky-600`}>{a.lloc}</p>
              <h2 className={`${bebas} text-5xl leading-none mt-2`}>{a.t}</h2>
              <p className="mt-4 text-black/70 text-lg">{a.d}</p>
            </div>
          ))}
        </div>

        <p className={`mt-12 ${oswald} uppercase tracking-[0.2em] text-sm text-sky-400`}>Inclou</p>
        <div className={`grid grid-cols-3 gap-4 mt-4 ${oswald} uppercase text-center text-sm md:text-lg`}>
          {['Entrenament específic', 'Seguiment', 'Adaptacions'].map((x) => (
            <p key={x} className="border-b-2 border-sky-500 pb-2">
              {x}
            </p>
          ))}
        </div>

        <div className="mt-10 bg-sky-500 px-8 py-6 flex flex-col sm:flex-row sm:items-center gap-4" style={pinzellada}>
          <p className={`${bebas} text-7xl leading-none`}>
            25<span className="text-4xl">€</span>
          </p>
          <div>
            <p className={`${bebas} text-3xl`}>Per sessió · D’1 a 4 persones</p>
            <p>
              El preu és el mateix si véns sol o amb 3 persones més, com una pista de pàdel. Mateix preu per a
              les dues activitats.
            </p>
          </div>
        </div>

        <div className="mt-10">
          <Boto href="/contacte">Demana la teva sessió</Boto>
        </div>
      </section>

      <CridaFinal />
    </>
  )
}
