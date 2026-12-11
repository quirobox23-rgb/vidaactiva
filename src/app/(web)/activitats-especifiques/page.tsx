import type { Metadata } from 'next'
import Cartell from '../Cartell'
import { Boto, Capcalera, CridaFinal, WHATSAPP, bebas, oswald, pinzellada } from '../ui'

export const metadata: Metadata = { title: 'Activitats específiques' }

const activitats = [
  {
    lloc: 'A la piscina',
    t: 'Preparació proves de bomber',
    d: 'Entrenament específic per superar la prova aquàtica.',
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
            <Cartell
              key={a.t}
              src="/web/cartells/especifiques-2027.jpg"
              alt="Cartell Activitats específiques 2027"
              className="bg-white text-va-dark rounded-lg p-8 border-t-4 border-sky-500"
            >
              <p className={`${oswald} uppercase tracking-[0.2em] text-xs text-sky-600`}>{a.lloc}</p>
              <h2 className={`${bebas} text-5xl leading-none mt-2`}>{a.t}</h2>
              <p className="mt-4 text-black/70 text-lg">{a.d}</p>
              <p className={`${oswald} uppercase tracking-wider text-sm text-sky-600 mt-4`}>Veure el cartell →</p>
            </Cartell>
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
              El preu de la sessió és el mateix si véns sol o acompanyat. Mateix preu per a les dues
              activitats.
            </p>
          </div>
        </div>

        <p className="mt-6 border border-sky-500 rounded-lg px-5 py-4 text-white/85">
          <span className={`${bebas} text-xl bg-sky-500 text-va-dark px-2 mr-2`}>Assegurança 25 €</span>
          Pagament únic per a socis nous o que encara no la tinguin.
        </p>

        <div className="mt-10">
          <Boto href={WHATSAPP}>Demana la teva sessió per WhatsApp</Boto>
        </div>
      </section>

      <CridaFinal />
    </>
  )
}
