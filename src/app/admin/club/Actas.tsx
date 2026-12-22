'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { fechaLocal } from '@/lib/fecha'
import { botonGris, botonRosa, etiqueta, fechaCorta, input, tarjeta } from '@/lib/club'

type Acta = {
  id: string
  numero: number | null
  fecha: string
  organo: string
  tipo: string | null
  lugar: string | null
  asistentes: string | null
  orden_dia: string | null
  acuerdos: string | null
  firmada: boolean
}

const ORGANOS = ['Asamblea general', 'Asamblea general extraordinaria', 'Junta directiva']

// Modelos para empezar: se rellenan y se cambian a mano.
const MODELOS: { tipo: string; organo: string; orden: string; acuerdos: string }[] = [
  {
    tipo: 'Constitución del club',
    organo: 'Asamblea general',
    orden: '1. Constitución del club.\n2. Aprobación de los estatutos.\n3. Elección de la junta directiva.',
    acuerdos: 'Se acuerda constituir el club deportivo VIDA ACTIVA y aprobar sus estatutos.\n',
  },
  {
    tipo: 'Nombramiento de cargos',
    organo: 'Asamblea general',
    orden: '1. Elección de presidente/a.\n2. Elección de secretario/a.\n3. Otros cargos.',
    acuerdos: 'Se nombra presidente/a a ...\nSe nombra secretario/a a ...\n',
  },
  {
    tipo: 'Admisión de socios',
    organo: 'Asamblea general',
    orden: '1. Solicitudes de admisión recibidas.',
    acuerdos: 'Se aprueba la admisión como socios/as de:\n',
  },
  {
    tipo: 'Aprobación de cuotas',
    organo: 'Asamblea general',
    orden: '1. Cuotas para el año.',
    acuerdos: 'Se aprueban las cuotas siguientes:\n- 1 día por semana: 25 €/mes\n- 2 días por semana: 40 €/mes\n- Clase suelta: 8 €\n- Seguro deportivo: 25 € (pago único)\n',
  },
  {
    tipo: 'Aprobación del presupuesto',
    organo: 'Asamblea general',
    orden: '1. Presupuesto del año.',
    acuerdos: 'Se aprueba el presupuesto del año con unos ingresos previstos de ... € y unos gastos previstos de ... €.\n',
  },
  {
    tipo: 'Aprobación de las cuentas anuales',
    organo: 'Asamblea general',
    orden: '1. Cuentas del año anterior (libro de caja).\n2. Memoria de actividades.',
    acuerdos: 'Se aprueban las cuentas del año ... con unos ingresos de ... €, unos gastos de ... € y un saldo de ... €.\n',
  },
  {
    tipo: 'Cambios de funcionamiento',
    organo: 'Junta directiva',
    orden: '1. ...',
    acuerdos: '',
  },
]

const VACIA = (numero: number): Omit<Acta, 'id'> & { id?: string } => ({
  numero,
  fecha: fechaLocal(new Date()),
  organo: 'Asamblea general',
  tipo: '',
  lugar: '',
  asistentes: '',
  orden_dia: '',
  acuerdos: '',
  firmada: false,
})

export default function Actas() {
  const [actas, setActas] = useState<Acta[]>([])
  const [pendientes, setPendientes] = useState<{ id: string; nombre: string }[]>([])
  const [form, setForm] = useState<ReturnType<typeof VACIA> | null>(null)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    cargar()
  }, [])

  async function cargar() {
    const { data, error: err } = await supabase.from('actas').select('*').order('fecha', { ascending: false })
    if (err) return setError('Error al cargar las actas: ' + err.message)
    setActas((data || []) as Acta[])
    const { data: s } = await supabase.from('socios').select('id, fecha_baja, alumnos(nombre)').is('fecha_aprobacion', null)
    setPendientes(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (s || []).filter((x: any) => !x.fecha_baja).map((x: any) => ({ id: x.id, nombre: x.alumnos?.nombre || '' }))
    )
  }

  const siguiente = actas.reduce((m, a) => Math.max(m, a.numero || 0), 0) + 1

  function usarModelo(m: (typeof MODELOS)[number]) {
    const base = form || VACIA(siguiente)
    const acuerdos =
      m.tipo === 'Admisión de socios' && pendientes.length
        ? m.acuerdos + pendientes.map((p) => `- ${p.nombre}`).join('\n')
        : m.acuerdos
    setForm({ ...base, tipo: m.tipo, organo: m.organo, orden_dia: m.orden, acuerdos })
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault()
    if (!form) return
    setGuardando(true)
    setError('')
    const { id, ...fila } = form
    const datos = { ...fila, numero: fila.numero ? Number(fila.numero) : null }
    const { error: err } = id ? await supabase.from('actas').update(datos).eq('id', id) : await supabase.from('actas').insert(datos)
    setGuardando(false)
    if (err) return setError('No se ha podido guardar el acta: ' + err.message)
    setMensaje('✅ Acta guardada.')
    setForm(null)
    cargar()
  }

  async function aprobarPendientes(a: Acta) {
    if (!confirm(`¿Marcar los ${pendientes.length} socios pendientes como aprobados en el acta del ${fechaCorta(a.fecha)}?`)) return
    const { error: err } = await supabase
      .from('socios')
      .update({ fecha_aprobacion: a.fecha, acta_aprobacion: `Acta${a.numero ? ` nº ${a.numero}` : ''} · ${fechaCorta(a.fecha)}` })
      .in('id', pendientes.map((p) => p.id))
    if (err) return setError('No se ha podido actualizar: ' + err.message)
    setMensaje(`✅ ${pendientes.length} socios aprobados.`)
    cargar()
  }

  function imprimir(a: Acta) {
    const w = window.open('', '_blank')
    if (!w) return
    const esc = (t: string | null) => (t || '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!).replace(/\n/g, '<br>')
    w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Acta ${a.numero ?? ''}</title>
      <style>body{font-family:Georgia,serif;max-width:700px;margin:40px auto;line-height:1.6;color:#111}h1{font-size:22px;text-align:center}h2{font-size:15px;margin-top:24px;text-transform:uppercase;letter-spacing:.05em}.firmas{display:flex;justify-content:space-between;margin-top:80px}.firmas div{width:40%;border-top:1px solid #000;padding-top:6px;text-align:center}</style>
      </head><body>
      <h1>CLUB DEPORTIVO VIDA ACTIVA<br>Acta${a.numero ? ` nº ${a.numero}` : ''} · ${esc(a.organo)}</h1>
      <p><b>Fecha:</b> ${fechaCorta(a.fecha)}${a.lugar ? ` · <b>Lugar:</b> ${esc(a.lugar)}` : ''}</p>
      ${a.tipo ? `<p><b>Asunto:</b> ${esc(a.tipo)}</p>` : ''}
      <h2>Asistentes</h2><p>${esc(a.asistentes) || '—'}</p>
      <h2>Orden del día</h2><p>${esc(a.orden_dia) || '—'}</p>
      <h2>Acuerdos</h2><p>${esc(a.acuerdos) || '—'}</p>
      <div class="firmas"><div>El/la secretario/a</div><div>V.º B.º El/la presidente/a</div></div>
      <script>window.print()</script></body></html>`)
    w.document.close()
  }

  const campo = (k: keyof Acta) => ({
    value: (form?.[k] as string | number | null) ?? '',
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => form && setForm({ ...form, [k]: e.target.value }),
  })

  return (
    <div className="space-y-5">
      {mensaje && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-700">{mensaje}</div>}
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-700">{error}</div>}

      <p className="text-sm text-slate-600">
        Aquí van las reuniones y decisiones importantes (constitución, cargos, cuotas, presupuestos, cuentas, admisión de socios…). No hace falta un acta por cada entrenamiento.
      </p>

      <div className={tarjeta}>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h2 className="mr-auto text-lg font-semibold text-slate-800">Libro de actas</h2>
          <button onClick={() => { setMensaje(''); setForm(VACIA(siguiente)) }} className={botonRosa}>+ Nueva acta</button>
        </div>

        <div className="divide-y divide-slate-100">
          {actas.length === 0 && <div className="py-8 text-center text-slate-400">Aún no hay actas.</div>}
          {actas.map((a) => (
            <div key={a.id} className="flex flex-wrap items-start gap-3 py-3">
              <div className="w-14 font-mono text-slate-500">{a.numero ? `nº ${a.numero}` : '—'}</div>
              <div className="min-w-[200px] flex-1">
                <div className="font-medium text-slate-800">{a.tipo || a.organo}</div>
                <div className="text-xs text-slate-500">
                  {fechaCorta(a.fecha)} · {a.organo}
                  {a.firmada ? <span className="ml-2 text-emerald-700">✓ firmada</span> : <span className="ml-2 text-amber-700">sin firmar</span>}
                </div>
                {a.acuerdos && <div className="mt-1 line-clamp-2 whitespace-pre-line text-sm text-slate-600">{a.acuerdos}</div>}
              </div>
              <div className="flex flex-wrap gap-2">
                {a.tipo === 'Admisión de socios' && pendientes.length > 0 && (
                  <button onClick={() => aprobarPendientes(a)} className="rounded-lg bg-emerald-50 px-3 py-1.5 text-sm text-emerald-700 hover:bg-emerald-100">
                    Aprobar {pendientes.length} socios pendientes
                  </button>
                )}
                <button onClick={() => imprimir(a)} className={botonGris}>🖨️ Imprimir</button>
                <button onClick={() => { setMensaje(''); setForm({ ...a }) }} className={botonGris}>Editar</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {form && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4" onClick={() => setForm(null)}>
          <form onSubmit={guardar} onClick={(e) => e.stopPropagation()} className="my-6 w-full max-w-2xl space-y-4 rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <h2 className="text-xl font-bold text-slate-800">{form.id ? 'Editar acta' : 'Nueva acta'}</h2>
              <button type="button" onClick={() => setForm(null)} className="text-2xl leading-none text-slate-400 hover:text-slate-600" aria-label="Cerrar">×</button>
            </div>

            {!form.id && (
              <div>
                <div className={etiqueta}>Empezar con un modelo</div>
                <div className="flex flex-wrap gap-2">
                  {MODELOS.map((m) => (
                    <button type="button" key={m.tipo} onClick={() => usarModelo(m)} className={`rounded-full px-3 py-1 text-xs ${form.tipo === m.tipo ? 'bg-pink-600 text-white' : 'bg-pink-50 text-pink-700 hover:bg-pink-100'}`}>
                      {m.tipo}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-3">
              <div><label className={etiqueta}>Nº de acta</label><input type="number" min={1} {...campo('numero')} className={input} /></div>
              <div><label className={etiqueta}>Fecha</label><input type="date" required {...campo('fecha')} className={input} /></div>
              <div>
                <label className={etiqueta}>Órgano</label>
                <select {...campo('organo')} className={input}>{ORGANOS.map((o) => <option key={o}>{o}</option>)}</select>
              </div>
              <div className="sm:col-span-2"><label className={etiqueta}>Asunto</label><input {...campo('tipo')} className={input} /></div>
              <div><label className={etiqueta}>Lugar</label><input {...campo('lugar')} className={input} /></div>
            </div>
            <div><label className={etiqueta}>Asistentes</label><textarea rows={2} {...campo('asistentes')} className={input} /></div>
            <div><label className={etiqueta}>Orden del día</label><textarea rows={3} {...campo('orden_dia')} className={input} /></div>
            <div><label className={etiqueta}>Acuerdos</label><textarea rows={6} {...campo('acuerdos')} className={input} /></div>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={form.firmada} onChange={(e) => setForm({ ...form, firmada: e.target.checked })} className="h-4 w-4 accent-pink-600" />
              Firmada por secretario/a y presidente/a
            </label>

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
