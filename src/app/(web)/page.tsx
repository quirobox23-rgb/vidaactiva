import Link from 'next/link'
import Image from 'next/image'
import { Boto, CridaFinal, TiraFotos, Titol, bebas, oswald } from './ui'

const principis = [
  { t: 'Personalitzat', d: 'Expectatives realistes i adaptades al teu punt de partida.' },
  { t: 'Progrés constant', d: 'Avancem pas a pas, sense presses i sense lesions.' },
  { t: 'Escoltar el cos', d: 'Aprenem a entendre què ens demana el cos a cada sessió.' },
  { t: 'Benestar global', d: 'Força, mobilitat i equilibri per guanyar salut i energia.' },
]

const apartats = [
  { href: '/classes', t: 'Classes', d: 'Classe Vida Activa de dilluns a dijous, a les 18:00 i a les 19:00.' },
  { href: '/activitats-especifiques', t: 'Activitats específiques', d: 'Preparació de proves de bomber i recuperació de lesions.' },
  { href: '/tarifes', t: 'Tarifes 2027', d: 'Quotes mensuals, classe solta i assegurança anual.' },
]

export default function Inici() {
  return (
    <>
      {/* Portada */}
      <section>
        <div className="max-w-6xl mx-auto px-4 grid md:grid-cols-2 gap-8 items-center py-14 md:py-20">
          <div>
            <p className={`${oswald} uppercase tracking-[0.2em] text-white/80 text-sm md:text-base`}>
              Moviment. Salut. Benestar.
              <br />
              Aire lliure. Qualitat de vida.
            </p>
            <div className="h-1 w-20 bg-va-pink my-6" />
            <h1 className={`${bebas} text-7xl md:text-8xl leading-[0.9]`}>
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
              <Boto href="/reservar">Reserva la teva plaça</Boto>
              <Boto href="/classes" tipus="linia">
                Horaris i classes
              </Boto>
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
            <div className="absolute bottom-4 left-4 right-4 bg-white text-va-dark p-4 rounded">
              <p className={`${bebas} text-3xl text-va-pink leading-none`}>Per a adults</p>
              <p className={`${oswald} uppercase text-sm mt-2`}>✓ Tots els nivells &nbsp; ✓ Adaptat a tu</p>
            </div>
          </div>
        </div>
      </section>

      <TiraFotos />

      {/* Qui som: bloque claro */}
      <section className="bg-white text-va-dark mt-16">
        <div className="max-w-6xl mx-auto px-4 py-20">
          <Titol petit="La nostra missió" clar>
            Qui som
          </Titol>
          <div className="grid md:grid-cols-2 gap-10 text-lg leading-relaxed text-black/75">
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
          <p className={`mt-10 ${bebas} text-4xl md:text-5xl`}>
            És esport, és salut, és vida — <span className="text-va-pink">per a tothom.</span>
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-12">
            {principis.map((p) => (
              <div key={p.t} className="bg-va-gray rounded p-5 border-t-4 border-va-pink">
                <h3 className={`${oswald} uppercase tracking-wider text-va-pink`}>{p.t}</h3>
                <p className="mt-2 text-black/70">{p.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Accesos a las otras páginas */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <Titol petit="Descobreix">Què fem</Titol>
        <div className="grid md:grid-cols-3 gap-6">
          {apartats.map((a) => (
            <Link
              key={a.href}
              href={a.href}
              className="group bg-white text-va-dark rounded p-6 hover:-translate-y-1 transition"
            >
              <h3 className={`${bebas} text-4xl leading-none group-hover:text-va-pink transition`}>{a.t}</h3>
              <p className="mt-3 text-black/70">{a.d}</p>
              <p className={`${oswald} uppercase tracking-wider text-sm text-va-pink mt-4`}>Més informació →</p>
            </Link>
          ))}
        </div>
      </section>

      <CridaFinal />
    </>
  )
}
