import type { Metadata } from 'next'
import { Boto, Capcalera, INSTAGRAM, WHATSAPP, TELEFON, bebas, oswald } from '../ui'

export const metadata: Metadata = { title: 'Contacte' }

export default function Contacte() {
  return (
    <>
      <Capcalera
        petit="Vols saber-ne més?"
        titol="Contacte"
        text="Escriu-nos per qualsevol dubte, per demanar una activitat específica o per venir a provar una sessió."
      />

      <section className="max-w-6xl mx-auto px-4 pb-20 grid md:grid-cols-2 gap-6">
        <div className="bg-white text-va-dark rounded-lg p-8">
          <p className={`${oswald} uppercase tracking-[0.2em] text-sm text-va-pink`}>Prova sense compromís</p>
          <h2 className={`${bebas} text-5xl leading-none mt-2`}>1 sessió gratuïta</h2>
          <p className="mt-4 text-black/70 text-lg">
            Tria el dia i l’hora que et va millor i reserva la teva plaça. Places limitades.
          </p>
          <div className="mt-6">
            <Boto href="/reservar">Reserva la teva plaça</Boto>
          </div>
        </div>

        <div className="border border-white/15 rounded-lg p-8">
          <p className={`${oswald} uppercase tracking-[0.2em] text-sm text-va-pink`}>Escriu-nos</p>
          <h2 className={`${bebas} text-5xl leading-none mt-2`}>Parlem</h2>
          <p className="mt-4 text-white/80 text-lg">
            Envia’ns un WhatsApp al {TELEFON} o un missatge per Instagram i et respondrem aviat.
          </p>
          <div className="mt-6 flex flex-wrap gap-4">
            <Boto href={WHATSAPP}>WhatsApp</Boto>
            <Boto href={INSTAGRAM} tipus="linia">
              Instagram
            </Boto>
          </div>
        </div>

        <div className="md:col-span-2 bg-white text-va-dark rounded-lg p-8 grid sm:grid-cols-2 gap-6">
          <div>
            <p className={`${oswald} uppercase tracking-[0.2em] text-sm text-black/50`}>On entrenem</p>
            <p className={`${bebas} text-3xl mt-1`}>Aire lliure · entorns naturals</p>
          </div>
          <div>
            <p className={`${oswald} uppercase tracking-[0.2em] text-sm text-black/50`}>Quan</p>
            <p className={`${bebas} text-3xl mt-1`}>Dilluns a dijous · 18:00 i 19:00</p>
          </div>
        </div>
      </section>
    </>
  )
}
