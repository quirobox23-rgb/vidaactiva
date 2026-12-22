'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { fechaLocal, finDeMes } from '@/lib/fecha'
import {
  agruparPorAlumno,
  botonGris,
  botonRosa,
  descargarCsv,
  etiqueta,
  fechaCorta,
  input,
  nombreMes,
  PagoClub,
  seguroCubre,
  tarjeta,
} from '@/lib/club'
import { Cifra } from './Socios'

// Registro de actividades e incidencias. Cada clase del calendario sale sola
// con quién se apuntó; se añade el responsable y, si hubo, la incidencia.

type Registro = {
  id?: string
  sesion_id: string | null
  fecha: string
  actividad: string | null
  responsable: string | null
  participantes: string | null
  incidencia: string | null
  accidente: boolean
  parte_seguro: boolean
}

type Fila = {
  clave: string
  sesion_id: string | null
  fecha: string
  hora: string | null
  actividad: string
  personas: { id: string; nombre: string; asistio: boolean }[]
  registro?: Registro
}

const RESPONSABLE_KEY = 'club-responsable'

export default function RegistroActividades() {
  const hoy = fechaLocal(new Date())
  const [mes, setMes] = useState(hoy.slice(0, 7))
  const [filas, setFilas] = useState<Fila[]>([])
  const [pagos, setPagos] = useState<Record<string, PagoClub[]>>({})
  const [socios, setSocios] = useState<Set<string>>(new Set())
  const [editando, setEditando] = useState<Registro | null>(null)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    cargar(mes)
  }, [mes])

  async function cargar(m: string) {
    setError('')
    const desde = m + '-01'
    const hasta = finDeMes(m)
    const [s, reg, p, so] = await Promise.all([
      supabase.from('vista_sesiones').select('id, actividad_nombre, fecha, hora').gte('fecha', desde).lte('fecha', hasta).order('fecha').order('hora'),
      supabase.from('registro_actividades').select('*').gte('fecha', desde).lte('fecha', hasta),
      supabase.from('pagos').select('*'),
      supabase.from('socios').select('alumno_id, fecha_baja'),
    ])
    if (s.error) return setError('Error al cargar las clases: ' + s.error.message)
    if (reg.error) setError('Falta ejecutar supabase/club.sql para guardar el registro (' + reg.error.message + ')')
    setPagos(agruparPorAlumno((p.data || []) as PagoClub[]))
    setSocios(new Set((so.data || []).filter((x) => !x.fecha_baja || x.fecha_baja > hoy).map((x) => String(x.alumno_id))))

    const sesiones = (s.data || []) as { id: string; actividad_nombre: string; fecha: string; hora: string | null }[]
    const ids = sesiones.map((x) => x.id)
    const personas: Record<string, Fila['personas']> = {}
    if (ids.length) {
      const { data: r } = await supabase.from('reservas').select('sesion_id, alumno_id, estado, alumnos(nombre)').in('sesion_id', ids).neq('estado', 'cancelado')
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      for (const x of (r || []) as any[]) {
        ;(personas[x.sesion_id] ||= []).push({ id: String(x.alumno_id), nombre: x.alumnos?.nombre || '—', asistio: x.estado === 'asistio' })
      }
    }
    const registros = (reg.data || []) as Registro[]
    const porSesion = Object.fromEntries(registros.filter((x) => x.sesion_id).map((x) => [String(x.sesion_id), x]))

    const lista: Fila[] = sesiones.map((x) => ({
      clave: String(x.id),
      sesion_id: x.id,
      fecha: x.fecha,
      hora: x.hora,
      actividad: x.actividad_nombre,
      personas: (personas[x.id] || []).sort((a, b) => a.nombre.localeCompare(b.nombre)),
      registro: porSesion[String(x.id)],
    }))
    // Actividades apuntadas a mano (sin clase del calendario).
    for (const x of registros.filter((r) => !r.sesion_id)) {
      lista.push({ clave: x.id!, sesion_id: null, fecha: x.fecha, hora: null, actividad: x.actividad || 'Actividad', personas: [], registro: x })
    }
    lista.sort((a, b) => a.fecha.localeCompare(b.fecha) || (a.hora || '').localeCompare(b.hora || ''))
    setFilas(lista)
  }

  function abrir(f: Fila) {
    setMensaje('')
    setEditando(
      f.registro || {
        sesion_id: f.sesion_id,
        fecha: f.fecha,
        actividad: f.actividad,
        responsable: localStorage.getItem(RESPONSABLE_KEY) || '',
        participantes: f.personas.map((p) => p.nombre).join(', '),
        incidencia: '',
        accidente: false,
        parte_seguro: false,
      }
    )
  }

  function nueva() {
    setMensaje('')
    setEditando({
      sesion_id: null,
      fecha: hoy.startsWith(mes) ? hoy : mes + '-01',
      actividad: '',
      responsable: localStorage.getItem(RESPONSABLE_KEY) || '',
      participantes: '',
      incidencia: '',
      accidente: false,
      parte_seguro: false,
    })
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault()
    if (!editando) return
    setGuardando(true)
    setError('')
    const { id, ...datos } = editando
    if (datos.responsable) localStorage.setItem(RESPONSABLE_KEY, datos.responsable)
    const { error: err } = id
      ? await supabase.from('registro_actividades').update(datos).eq('id', id)
      : await supabase.from('registro_actividades').insert(datos)
    setGuardando(false)
    if (err) return setError('No se ha podido guardar: ' + err.message)
    setMensaje('✅ Registro guardado.')
    setEditando(null)
    cargar(mes)
  }

  const pasadas = filas.filter((f) => f.fecha <= hoy)
  const participaciones = pasadas.reduce((s, f) => s + f.personas.length, 0)
  const incidencias = filas.filter((f) => f.registro?.incidencia || f.registro?.accidente)
  const sinSeguro = new Map<string, string>()
  for (const f of pasadas) for (const p of f.personas) if (!seguroCubre(pagos[p.id] || [], f.fecha)) sinSeguro.set(p.id, p.nombre)
  const sinRegistrar = pasadas.filter((f) => f.sesion_id && !f.registro?.responsable)

  function exportar() {
    descargarCsv(`registro-actividades-${mes}.csv`, [
      ['Fecha', 'Hora', 'Actividad', 'Responsable', 'Participantes', 'Nº', 'Incidencia', 'Accidente', 'Parte al seguro'],
      ...filas.map((f) => [
        fechaCorta(f.fecha),
        f.hora?.slice(0, 5) || '',
        f.actividad,
        f.registro?.responsable || '',
        f.registro?.participantes || f.personas.map((p) => p.nombre).join(', '),
        f.personas.length || '',
        f.registro?.incidencia || '',
        f.registro?.accidente ? 'Sí' : '',
        f.registro?.parte_seguro ? 'Sí' : '',
      ]),
    ])
  }

  return (
    <div className="space-y-5">
      {mensaje && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-700">{mensaje}</div>}
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-700">{error}</div>}

      <div className="grid gap-3 sm:grid-cols-4">
        <Cifra titulo="Clases hechas" valor={pasadas.length} />
        <Cifra titulo="Asistencias" valor={participaciones} />
        <Cifra titulo="Incidencias / accidentes" valor={incidencias.length} aviso={incidencias.length > 0} />
        <Cifra titulo="Participantes sin seguro" valor={sinSeguro.size} aviso={sinSeguro.size > 0} />
      </div>

      {sinSeguro.size > 0 && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <b>No constan en la póliza</b> (sin seguro pagado para la fecha de la clase): {Array.from(sinSeguro.values()).sort().join(', ')}.
          <span className="block text-xs text-red-700">Se mira el pago del seguro en Finanzas (anual o del semestre de la clase).</span>
        </div>
      )}

      <div className={tarjeta}>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h2 className="mr-auto text-lg font-semibold text-slate-800">Sesiones de {nombreMes(mes)}</h2>
          <input type="month" value={mes} onChange={(e) => e.target.value && setMes(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm" />
          <button onClick={exportar} className={botonGris}>⬇️ CSV</button>
          <button onClick={nueva} className={botonRosa}>+ Otra actividad</button>
        </div>
        {sinRegistrar.length > 0 && (
          <p className="mb-3 text-sm text-amber-700">Falta poner el responsable en {sinRegistrar.length} {sinRegistrar.length === 1 ? 'clase' : 'clases'}.</p>
        )}

        <div className="divide-y divide-slate-100">
          {filas.length === 0 && <div className="py-8 text-center text-slate-400">No hay clases este mes.</div>}
          {filas.map((f) => {
            const futura = f.fecha > hoy
            return (
              <div key={f.clave} className={`flex flex-wrap items-start gap-3 py-3 ${futura ? 'opacity-50' : ''}`}>
                <div className="w-24 text-sm">
                  <div className="font-medium text-slate-800">{fechaCorta(f.fecha).slice(0, 5)}</div>
                  <div className="text-xs text-slate-500">{f.hora?.slice(0, 5)}</div>
                </div>
                <div className="min-w-[220px] flex-1">
                  <div className="font-medium text-slate-800">
                    {f.actividad}
                    {f.registro?.responsable && <span className="ml-2 text-xs font-normal text-slate-500">· {f.registro.responsable}</span>}
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {f.personas.map((p) => {
                      const cubierto = seguroCubre(pagos[p.id] || [], f.fecha)
                      return (
                        <span
                          key={p.id}
                          title={`${cubierto ? 'Con seguro' : 'SIN seguro'}${socios.has(p.id) ? ' · socio' : ' · no es socio'}`}
                          className={`rounded-full px-2 py-0.5 text-xs ${cubierto ? 'bg-slate-100 text-slate-700' : 'bg-red-100 text-red-700'} ${socios.has(p.id) ? '' : 'italic'}`}
                        >
                          {p.nombre}
                        </span>
                      )
                    })}
                    {!f.sesion_id && f.registro?.participantes && <span className="text-xs text-slate-600">{f.registro.participantes}</span>}
                  </div>
                  {(f.registro?.incidencia || f.registro?.accidente) && (
                    <div className="mt-1 rounded-lg bg-amber-50 px-2 py-1 text-sm text-amber-900">
                      {f.registro.accidente && <b>⚠️ Accidente. </b>}
                      {f.registro.incidencia}
                      {f.registro.accidente && (f.registro.parte_seguro ? ' · ✓ parte enviado' : ' · falta el parte al seguro')}
                    </div>
                  )}
                </div>
                {!futura && (
                  <button onClick={() => abrir(f)} className={botonGris}>{f.registro ? 'Editar' : 'Registrar'}</button>
                )}
              </div>
            )
          })}
        </div>
        <p className="mt-3 text-xs text-slate-500">En rojo: sin seguro pagado. En cursiva: aún no está en el libro de socios.</p>
      </div>

      {editando && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4" onClick={() => setEditando(null)}>
          <form onSubmit={guardar} onClick={(e) => e.stopPropagation()} className="my-6 w-full max-w-xl space-y-4 rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <h2 className="text-xl font-bold text-slate-800">Registro de la sesión</h2>
              <button type="button" onClick={() => setEditando(null)} className="text-2xl leading-none text-slate-400 hover:text-slate-600" aria-label="Cerrar">×</button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><label className={etiqueta}>Fecha</label><input type="date" required disabled={!!editando.sesion_id} value={editando.fecha} onChange={(e) => setEditando({ ...editando, fecha: e.target.value })} className={input} /></div>
              <div><label className={etiqueta}>Actividad realizada</label><input required value={editando.actividad || ''} onChange={(e) => setEditando({ ...editando, actividad: e.target.value })} className={input} /></div>
              <div className="sm:col-span-2"><label className={etiqueta}>Responsable de la sesión</label><input value={editando.responsable || ''} onChange={(e) => setEditando({ ...editando, responsable: e.target.value })} className={input} /></div>
            </div>
            <div><label className={etiqueta}>Participantes</label><textarea rows={2} value={editando.participantes || ''} onChange={(e) => setEditando({ ...editando, participantes: e.target.value })} className={input} /></div>
            <div><label className={etiqueta}>Incidencias (si las hubo)</label><textarea rows={3} value={editando.incidencia || ''} onChange={(e) => setEditando({ ...editando, incidencia: e.target.value })} placeholder="Qué pasó, a quién, qué se hizo…" className={input} /></div>
            <div className="flex flex-wrap gap-5 text-sm text-slate-700">
              <label className="flex items-center gap-2"><input type="checkbox" checked={editando.accidente} onChange={(e) => setEditando({ ...editando, accidente: e.target.checked })} className="h-4 w-4 accent-pink-600" /> Hubo un accidente</label>
              {editando.accidente && (
                <label className="flex items-center gap-2"><input type="checkbox" checked={editando.parte_seguro} onChange={(e) => setEditando({ ...editando, parte_seguro: e.target.checked })} className="h-4 w-4 accent-pink-600" /> Parte enviado al seguro</label>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditando(null)} className={botonGris}>Cancelar</button>
              <button type="submit" disabled={guardando} className={botonRosa}>{guardando ? 'Guardando...' : 'Guardar'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
