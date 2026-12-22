'use client'

import { useEffect, useMemo, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { fechaLocal } from '@/lib/fecha'
import { AlumnoBasico, esManual, normalizarNombre } from '@/lib/alumnos'
import { cargarFichas, Ficha } from '@/lib/fichas'
import {
  agruparPorAlumno,
  botonGris,
  botonRosa,
  cuotaPagada,
  descargarCsv,
  etiqueta,
  fechaCorta,
  input,
  nombreMes,
  PagoClub,
  seguroCubre,
  tarjeta,
  ultimoMesPagado,
} from '@/lib/club'

export type Socio = {
  id: string
  alumno_id: string
  numero: number | null
  fecha_solicitud: string | null
  fecha_aprobacion: string | null
  acta_aprobacion: string | null
  fecha_alta: string | null
  fecha_baja: string | null
  motivo_baja: string | null
  observaciones: string | null
}

type Filtro = 'activos' | 'bajas' | 'todos'

type Formulario = Omit<Socio, 'id'> & {
  id?: string
  apellidos: string
  dni: string
  email: string
  direccion: string
}

export default function Socios() {
  const hoy = fechaLocal(new Date())
  const mesActual = hoy.slice(0, 7)

  const [socios, setSocios] = useState<Socio[]>([])
  const [alumnos, setAlumnos] = useState<AlumnoBasico[]>([])
  const [fichas, setFichas] = useState<Record<string, Ficha>>({})
  const [pagos, setPagos] = useState<Record<string, PagoClub[]>>({})
  const [actas, setActas] = useState<{ id: string; numero: number | null; fecha: string; tipo: string | null }[]>([])
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [filtro, setFiltro] = useState<Filtro>('activos')
  const [buscar, setBuscar] = useState('')
  const [form, setForm] = useState<Formulario | null>(null)
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    cargar()
  }, [])

  async function cargar() {
    setError('')
    const [s, a, f, p, ac] = await Promise.all([
      supabase.from('socios').select('*').order('numero', { ascending: true, nullsFirst: false }),
      supabase.from('alumnos').select('id, nombre, telefono, origen').order('nombre'),
      cargarFichas(),
      supabase.from('pagos').select('*'),
      supabase.from('actas').select('id, numero, fecha, tipo').order('fecha', { ascending: false }),
    ])
    if (s.error) return setError('Error al cargar los socios: ' + s.error.message)
    if (a.error) return setError('Error al cargar los alumnos: ' + a.error.message)
    setSocios((s.data || []) as Socio[])
    setAlumnos((a.data || []) as AlumnoBasico[])
    setFichas(f.fichas)
    setPagos(agruparPorAlumno((p.data || []) as PagoClub[]))
    setActas(ac.data || [])
  }

  const alumnoPorId = useMemo(() => Object.fromEntries(alumnos.map((a) => [a.id, a])), [alumnos])

  const nombreCompleto = (alumnoId: string) => {
    const a = alumnoPorId[alumnoId]
    const ap = fichas[alumnoId]?.apellidos
    return [a?.nombre, ap].filter(Boolean).join(' ') || '—'
  }

  const esActivo = (s: Socio) => !s.fecha_baja || s.fecha_baja > hoy

  const visibles = socios
    .filter((s) => (filtro === 'todos' ? true : filtro === 'activos' ? esActivo(s) : !esActivo(s)))
    .filter((s) => {
      if (!buscar.trim()) return true
      const q = normalizarNombre(buscar)
      return normalizarNombre(nombreCompleto(s.alumno_id)).includes(q) || (fichas[s.alumno_id]?.dni || '').toLowerCase().includes(q)
    })

  const idsSocios = new Set(socios.map((s) => s.alumno_id))
  const sinFormalizar = alumnos.filter((a) => esManual(a) && !idsSocios.has(a.id))
  const pendientesAprobar = socios.filter((s) => esActivo(s) && !s.fecha_aprobacion)
  const activos = socios.filter(esActivo)
  const sinCuota = activos.filter((s) => !cuotaPagada(pagos[s.alumno_id] || [], mesActual))
  const sinSeguro = activos.filter((s) => !seguroCubre(pagos[s.alumno_id] || [], hoy))

  function siguienteNumero() {
    return socios.reduce((m, s) => Math.max(m, s.numero || 0), 0) + 1
  }

  function abrirNuevo(alumnoId = '') {
    const f = fichas[alumnoId]
    setMensaje('')
    setForm({
      alumno_id: alumnoId,
      numero: siguienteNumero(),
      fecha_solicitud: hoy,
      fecha_aprobacion: null,
      acta_aprobacion: null,
      fecha_alta: f?.fecha_alta || hoy,
      fecha_baja: null,
      motivo_baja: null,
      observaciones: null,
      apellidos: f?.apellidos || '',
      dni: f?.dni || '',
      email: f?.email || '',
      direccion: f?.direccion || '',
    })
  }

  function abrirEditar(s: Socio) {
    const f = fichas[s.alumno_id]
    setMensaje('')
    setForm({
      ...s,
      apellidos: f?.apellidos || '',
      dni: f?.dni || '',
      email: f?.email || '',
      direccion: f?.direccion || '',
    })
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault()
    if (!form) return
    if (!form.alumno_id) return setError('Elige la persona.')
    setGuardando(true)
    setError('')
    const vacio = (v: string | null | undefined) => (v && String(v).trim()) || null

    // Datos personales: a la ficha del alumno (protegida).
    const { error: fErr } = await supabase.from('fichas_alumnos').upsert(
      {
        alumno_id: form.alumno_id,
        apellidos: vacio(form.apellidos),
        dni: vacio(form.dni),
        email: vacio(form.email),
        direccion: vacio(form.direccion),
        actualizado: new Date().toISOString(),
      },
      { onConflict: 'alumno_id' }
    )
    if (fErr) {
      setGuardando(false)
      return setError('No se ha podido guardar la ficha: ' + fErr.message)
    }

    const fila = {
      alumno_id: form.alumno_id,
      numero: form.numero ? Number(form.numero) : null,
      fecha_solicitud: vacio(form.fecha_solicitud),
      fecha_aprobacion: vacio(form.fecha_aprobacion),
      acta_aprobacion: vacio(form.acta_aprobacion),
      fecha_alta: vacio(form.fecha_alta),
      fecha_baja: vacio(form.fecha_baja),
      motivo_baja: vacio(form.motivo_baja),
      observaciones: vacio(form.observaciones),
    }
    const { error: sErr } = form.id
      ? await supabase.from('socios').update(fila).eq('id', form.id)
      : await supabase.from('socios').insert(fila)
    setGuardando(false)
    if (sErr) return setError('No se ha podido guardar el socio: ' + sErr.message)
    setMensaje(form.id ? '✅ Socio actualizado.' : '✅ Socio añadido al libro.')
    setForm(null)
    cargar()
  }

  function exportar() {
    const filas: (string | number | null)[][] = [
      ['Nº', 'Nombre', 'Apellidos', 'DNI/NIE', 'Teléfono', 'Correo', 'Dirección', 'Solicitud', 'Aprobación asamblea', 'Acta', 'Alta', 'Baja', 'Motivo baja', `Cuota ${nombreMes(mesActual)}`, 'Último mes pagado', `Seguro ${hoy.slice(0, 4)}`, 'Observaciones'],
    ]
    for (const s of socios) {
      const a = alumnoPorId[s.alumno_id]
      const f = fichas[s.alumno_id]
      const pa = pagos[s.alumno_id] || []
      filas.push([
        s.numero,
        a?.nombre || '',
        f?.apellidos || '',
        f?.dni || '',
        a?.telefono || '',
        f?.email || '',
        f?.direccion || '',
        fechaCorta(s.fecha_solicitud),
        fechaCorta(s.fecha_aprobacion),
        s.acta_aprobacion || '',
        fechaCorta(s.fecha_alta),
        fechaCorta(s.fecha_baja),
        s.motivo_baja || '',
        cuotaPagada(pa, mesActual) ? 'Pagada' : 'Pendiente',
        ultimoMesPagado(pa) || '',
        seguroCubre(pa, hoy) ? 'Sí' : 'No',
        s.observaciones || '',
      ])
    }
    descargarCsv(`libro-socios-${hoy}.csv`, filas)
  }

  const campo = (k: keyof Formulario) => ({
    value: (form?.[k] as string | number | null) ?? '',
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      form && setForm({ ...form, [k]: e.target.value }),
  })

  return (
    <div className="space-y-5">
      {mensaje && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-700">{mensaje}</div>}
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-700">{error}</div>}

      <div className="grid gap-3 sm:grid-cols-4">
        <Cifra titulo="Socios activos" valor={activos.length} />
        <Cifra titulo="Sin aprobar en asamblea" valor={pendientesAprobar.length} aviso={pendientesAprobar.length > 0} />
        <Cifra titulo={`Cuota de ${nombreMes(mesActual)} pendiente`} valor={sinCuota.length} aviso={sinCuota.length > 0} />
        <Cifra titulo="Sin seguro en vigor" valor={sinSeguro.length} aviso={sinSeguro.length > 0} />
      </div>

      {sinFormalizar.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <h3 className="font-semibold text-amber-900">Entrenan pero aún no son socios ({sinFormalizar.length})</h3>
          <p className="mb-3 text-sm text-amber-800">
            Según los estatutos, cada persona tiene que pedir la admisión y la asamblea aprobarla. Pulsa su nombre para apuntar la solicitud en el libro.
          </p>
          <div className="flex flex-wrap gap-2">
            {sinFormalizar.map((a) => (
              <button key={a.id} onClick={() => abrirNuevo(a.id)} className="rounded-full bg-white px-3 py-1 text-sm text-amber-900 shadow-sm hover:bg-amber-100">
                + {a.nombre}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className={tarjeta}>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h2 className="mr-auto text-lg font-semibold text-slate-800">Libro de socios</h2>
          <input value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Buscar nombre o DNI" className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm" />
          <select value={filtro} onChange={(e) => setFiltro(e.target.value as Filtro)} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm">
            <option value="activos">Activos</option>
            <option value="bajas">Bajas</option>
            <option value="todos">Todos</option>
          </select>
          <button onClick={exportar} className={botonGris}>⬇️ Excel (CSV)</button>
          <button onClick={() => abrirNuevo()} className={botonRosa}>+ Nuevo socio</button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="py-2 pr-3">Nº</th>
                <th className="py-2 pr-3">Nombre y apellidos</th>
                <th className="py-2 pr-3">DNI</th>
                <th className="py-2 pr-3">Contacto</th>
                <th className="py-2 pr-3">Alta / baja</th>
                <th className="py-2 pr-3">Asamblea</th>
                <th className="py-2 pr-3">Cuotas</th>
                <th className="py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibles.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">No hay socios en esta lista.</td>
                </tr>
              )}
              {visibles.map((s) => {
                const a = alumnoPorId[s.alumno_id]
                const f = fichas[s.alumno_id]
                const pa = pagos[s.alumno_id] || []
                const pagada = cuotaPagada(pa, mesActual)
                const seguro = seguroCubre(pa, hoy)
                const ultimo = ultimoMesPagado(pa)
                return (
                  <tr key={s.id} className={esActivo(s) ? '' : 'text-slate-400'}>
                    <td className="py-2 pr-3 font-mono">{s.numero ?? '—'}</td>
                    <td className="py-2 pr-3 font-medium">{nombreCompleto(s.alumno_id)}</td>
                    <td className="py-2 pr-3">{f?.dni || <span className="text-red-500">Falta</span>}</td>
                    <td className="py-2 pr-3 text-xs">
                      <div>{a?.telefono || '—'}</div>
                      {f?.email && <div className="text-slate-500">{f.email}</div>}
                    </td>
                    <td className="py-2 pr-3 text-xs">
                      <div>Alta {fechaCorta(s.fecha_alta) || '—'}</div>
                      {s.fecha_baja && <div className="text-red-500">Baja {fechaCorta(s.fecha_baja)}</div>}
                    </td>
                    <td className="py-2 pr-3 text-xs">
                      {s.fecha_aprobacion ? (
                        <span className="text-emerald-700">✓ {fechaCorta(s.fecha_aprobacion)}</span>
                      ) : (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-800">Pendiente</span>
                      )}
                      {s.acta_aprobacion && <div className="text-slate-500">{s.acta_aprobacion}</div>}
                    </td>
                    <td className="py-2 pr-3 text-xs">
                      <div className={pagada ? 'text-emerald-700' : 'text-red-600'}>
                        {pagada ? '✓' : '✗'} {nombreMes(mesActual)}
                      </div>
                      <div className={seguro ? 'text-emerald-700' : 'text-red-600'}>{seguro ? '✓' : '✗'} Seguro</div>
                      {!pagada && ultimo && <div className="text-slate-500">Último: {nombreMes(ultimo)}</div>}
                    </td>
                    <td className="py-2 text-right">
                      <button onClick={() => abrirEditar(s)} className={botonGris}>Editar</button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {form && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4" onClick={() => setForm(null)}>
          <form onSubmit={guardar} onClick={(e) => e.stopPropagation()} className="my-6 w-full max-w-2xl space-y-5 rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <h2 className="text-xl font-bold text-slate-800">{form.id ? `Socio ${nombreCompleto(form.alumno_id)}` : 'Nuevo socio'}</h2>
              <button type="button" onClick={() => setForm(null)} className="text-2xl leading-none text-slate-400 hover:text-slate-600" aria-label="Cerrar">×</button>
            </div>

            {!form.id && (
              <div>
                <label className={etiqueta}>Persona (de la lista de alumnos)</label>
                <select
                  value={form.alumno_id}
                  onChange={(e) => abrirNuevo(e.target.value)}
                  className={input}
                  required
                >
                  <option value="">Elige...</option>
                  {alumnos
                    .filter((a) => !idsSocios.has(a.id))
                    .map((a) => (
                      <option key={a.id} value={a.id}>{a.nombre}{a.telefono ? ` · ${a.telefono}` : ''}</option>
                    ))}
                </select>
                <p className="mt-1 text-xs text-slate-500">Si no está, primero dala de alta en Alumnos.</p>
              </div>
            )}

            <section className="grid gap-3 sm:grid-cols-2">
              <div><label className={etiqueta}>Apellidos</label><input {...campo('apellidos')} className={input} /></div>
              <div><label className={etiqueta}>DNI / NIE</label><input {...campo('dni')} className={input} /></div>
              <div><label className={etiqueta}>Correo electrónico</label><input type="email" {...campo('email')} className={input} /></div>
              <div><label className={etiqueta}>Dirección</label><input {...campo('direccion')} className={input} /></div>
            </section>
            <p className="-mt-3 text-xs text-slate-500">Estos datos se guardan en la ficha del alumno (los mismos que ves en Alumnos › Ficha).</p>

            <section className="grid gap-3 sm:grid-cols-3">
              <div><label className={etiqueta}>Nº de socio</label><input type="number" min={1} {...campo('numero')} className={input} /></div>
              <div><label className={etiqueta}>Pide la admisión</label><input type="date" {...campo('fecha_solicitud')} className={input} /></div>
              <div><label className={etiqueta}>Aprobado en asamblea</label><input type="date" {...campo('fecha_aprobacion')} className={input} /></div>
              <div className="sm:col-span-3">
                <label className={etiqueta}>Acta donde se aprueba</label>
                <input {...campo('acta_aprobacion')} list="lista-actas" placeholder="p. ej. Acta nº 2 · 15/01/2027" className={input} />
                <datalist id="lista-actas">
                  {actas.map((a) => (
                    <option key={a.id} value={`Acta${a.numero ? ` nº ${a.numero}` : ''} · ${fechaCorta(a.fecha)}`}>{a.tipo || ''}</option>
                  ))}
                </datalist>
              </div>
              <div><label className={etiqueta}>Fecha de alta</label><input type="date" {...campo('fecha_alta')} className={input} /></div>
              <div><label className={etiqueta}>Fecha de baja</label><input type="date" {...campo('fecha_baja')} className={input} /></div>
              <div><label className={etiqueta}>Motivo de la baja</label><input {...campo('motivo_baja')} className={input} /></div>
              <div className="sm:col-span-3"><label className={etiqueta}>Observaciones</label><textarea rows={2} {...campo('observaciones')} className={input} /></div>
            </section>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setForm(null)} className={botonGris}>Cancelar</button>
              <button type="submit" disabled={guardando} className={botonRosa}>{guardando ? 'Guardando...' : 'Guardar'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export function Cifra({ titulo, valor, aviso }: { titulo: string; valor: string | number; aviso?: boolean }) {
  return (
    <div className={`rounded-xl border p-4 ${aviso ? 'border-amber-200 bg-amber-50' : 'border-slate-200 bg-white'}`}>
      <div className="text-xs text-slate-500">{titulo}</div>
      <div className={`text-2xl font-bold ${aviso ? 'text-amber-700' : 'text-slate-800'}`}>{valor}</div>
    </div>
  )
}
