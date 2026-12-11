import type { Metadata } from 'next'
import { Capcalera, CridaFinal, TiraFotos, DISCORD, INSTAGRAM, WHATSAPP, TELEFON, bebas, oswald } from '../ui'

export const metadata: Metadata = { title: 'Comunitat' }

const xarxes = [
  { href: DISCORD, t: 'Discord', d: 'Uneix-te al grup i parla amb la resta de la comunitat.' },
  { href: INSTAGRAM, t: 'Instagram', d: '@vidaactiva.comunitat' },
  { href: WHATSAPP, t: 'WhatsApp', d: `Escriu-nos al ${TELEFON}` },
]

const valors = ['Comunitat', 'Reptes', 'Progrés', 'Salut', 'Benestar']

export default function Comunitat() {
  return (
    <>
      <Capcalera
        petit="Entrena, connecta i creix"
        titol="Comunitat"
        text="Vida Activa és molt més que un entrenament: és un espai per cuidar-te i compartir, amb gent que, com tu, vol viure amb més energia."
      />

      <section className="max-w-6xl mx-auto px-4 pb-16">
        <div className="grid md:grid-cols-3 gap-6">
          {xarxes.map((x) => (
            <a
              key={x.t}
              href={x.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-white text-va-dark rounded-lg p-8 hover:-translate-y-1 transition"
            >
              <h2 className={`${bebas} text-5xl leading-none group-hover:text-va-pink transition`}>{x.t}</h2>
              <p className="mt-3 text-black/70">{x.d}</p>
              <p className={`${oswald} uppercase tracking-wider text-sm text-va-pink mt-4`}>Obrir →</p>
            </a>
          ))}
        </div>

        <div className={`mt-12 flex flex-wrap justify-center gap-x-8 gap-y-3 ${oswald} uppercase tracking-[0.2em] text-white/70`}>
          {valors.map((v) => (
            <span key={v}>
              <span className="text-va-pink">♥</span> {v}
            </span>
          ))}
        </div>
      </section>

      <div className="pb-20">
        <TiraFotos />
      </div>

      <CridaFinal />
    </>
  )
}
