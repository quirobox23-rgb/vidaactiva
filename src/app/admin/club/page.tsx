'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { fechaLocal } from '@/lib/fecha'
import { faltaTablaClub, nombreMes, tarjeta } from '@/lib/club'
import CandadoFinanzas from '../finanzas/Candado'
import Socios from './Socios'
import Caja from './Caja'
import Actas from './Actas'
import Registro from './Registro'
import Marcas from './Marcas'

// Gestión del club deportivo: los libros que hay que llevar (socios, caja,
// actas), el registro de actividades e incidencias y la rutina de cada mes.

const PESTANAS = [
  ['mes', '✅ Este mes'],
  ['socios', '👥 Libro de socios'],
  ['caja', '💶 Libro de caja'],
  ['actas', '📜 Libro de actas'],
  ['registro', '🏋️ Actividades e incidencias'],
] as const
type Pestana = (typeof PESTANAS)[number][0]

export default function ClubPage() {
  const [pestana, setPestana] = useState<Pestana>('mes')
  const [faltaSql, setFaltaSql] = useState(false)

  useEffect(() => {
    const leer = () => {
      const h = window.location.hash.slice(1)
      if (PESTANAS.some(([id]) => id === h)) setPestana(h as Pestana)
    }
    leer()
    window.addEventListener('hashchange', leer)
    supabase.from('socios').select('id', { head: true, count: 'exact' }).then(({ error }) => setFaltaSql(faltaTablaClub(error)))
    return () => window.removeEventListener('hashchange', leer)
  }, [])

  function ir(id: Pestana) {
    setPestana(id)
    history.replaceState(null, '', `#${id}`)
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin" className="text-sm text-slate-500 hover:text-pink-600">← Volver al Dashboard</Link>
      </div>
      <h1 className="text-2xl font-bold text-slate-800">Gestión del club</h1>

      {faltaSql && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <b>Falta un paso en Supabase.</b> Para guardar socios, actas y el registro de actividades, abre Supabase › SQL Editor,
          pega el contenido de <code className="rounded bg-white px-1">supabase/club.sql</code> (desde la primera línea «--», sin la etiqueta «SQL») y pulsa Run.
          Debe salir <code className="rounded bg-white px-1">tablas_club = 4</code>.
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {PESTANAS.map(([id, texto]) => (
          <button
            key={id}
            onClick={() => ir(id)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              pestana === id ? 'bg-pink-600 text-white' : 'bg-white text-slate-700 shadow-sm hover:bg-pink-50'
            }`}
          >
            {texto}
          </button>
        ))}
      </div>

      {pestana === 'mes' && <Rutina ir={ir} />}
      {pestana === 'socios' && <Socios />}
      {pestana === 'caja' && (
        <CandadoFinanzas>
          <Caja />
        </CandadoFinanzas>
      )}
      {pestana === 'actas' && <Actas />}
      {pestana === 'registro' && <Registro />}
    </div>
  )
}

function Rutina({ ir }: { ir: (p: Pestana) => void }) {
  const [mes, setMes] = useState(fechaLocal(new Date()).slice(0, 7))

  const enlace = (p: Pestana, texto: string) => (
    <button onClick={() => ir(p)} className="shrink-0 text-xs font-medium text-pink-600 hover:underline">{texto} →</button>
  )
  const finanzas = (
    <Link href="/admin/finanzas" className="shrink-0 text-xs font-medium text-pink-600 hover:underline">Finanzas →</Link>
  )

  const tareas: [string, string, React.ReactNode][] = [
    ['altas', 'Actualizar las altas y bajas de socios.', enlace('socios', 'Socios')],
    ['cuotas', 'Comprobar quién ha pagado la cuota mensual.', finanzas],
    ['ingresos', 'Registrar todos los ingresos en el libro de caja.', finanzas],
    ['gastos', 'Registrar todos los gastos y guardar las facturas.', finanzas],
    ['banco', 'Revisar los movimientos de la cuenta bancaria.', enlace('caja', 'Caja')],
    ['seguro', 'Guardar los recibos y justificantes del seguro.', enlace('caja', 'Caja')],
    ['sesiones', 'Registrar las sesiones y posibles accidentes.', enlace('registro', 'Registro')],
    ['poliza', 'Comprobar que los participantes están cubiertos por la póliza.', enlace('registro', 'Registro')],
  ]

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className={`${tarjeta} lg:col-span-2`}>
        <div className="mb-1 flex flex-wrap items-center gap-3">
          <h2 className="mr-auto text-lg font-semibold text-slate-800">Rutina de {nombreMes(mes)}</h2>
          <input type="month" value={mes} onChange={(e) => e.target.value && setMes(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm" />
        </div>
        <p className="mb-4 text-sm text-slate-500">Tiempo estimado: 1-2 horas al mes si todo está al día. Cada mes empieza con la lista vacía.</p>
        <Marcas mes={mes} prefijo="rutina" items={tareas} reiniciar />
      </div>

      <div className={`${tarjeta} space-y-3 text-sm text-slate-600`}>
        <h3 className="font-semibold text-slate-800">Qué hay que llevar</h3>
        <p><b>Libro de socios:</b> nombre, DNI, alta, baja, contacto y cuotas. Cada socio pide la admisión y la asamblea la aprueba (art. 6): no basta con venir a entrenar.</p>
        <p><b>Libro de caja:</b> todo lo que entra y sale, con sus justificantes (art. 20).</p>
        <p><b>Libro de actas:</b> reuniones y decisiones importantes. No hace falta un acta por entrenamiento.</p>
        <p><b>Registro de actividades:</b> fecha, actividad, responsable, participantes e incidencias. Muy útil para el seguro.</p>
      </div>
    </div>
  )
}
