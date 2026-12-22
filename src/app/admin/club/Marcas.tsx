'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { botonGris, faltaTablaClub } from '@/lib/club'

// Lista de casillas de un mes (rutina mensual, papeles de caja…). Se guarda en
// la tabla rutina_mensual (mes, tarea). Si aún no existe, en este navegador.

type Item = [clave: string, texto: string, extra?: React.ReactNode]

export default function Marcas({
  mes,
  prefijo,
  items,
  reiniciar,
}: {
  mes: string
  prefijo: string
  items: Item[]
  reiniciar?: boolean
}) {
  const [hechas, setHechas] = useState<Record<string, string>>({})
  const [local, setLocal] = useState(false)
  const [error, setError] = useState('')
  const claveLocal = `rutina-${prefijo}-${mes}`
  const tarea = (k: string) => `${prefijo}:${k}`

  useEffect(() => {
    ;(async () => {
      setError('')
      const { data, error: err } = await supabase
        .from('rutina_mensual')
        .select('tarea, hecha_el')
        .eq('mes', mes)
        .like('tarea', `${prefijo}:%`)
      if (err) {
        if (!faltaTablaClub(err)) setError(err.message)
        setLocal(true)
        setHechas(JSON.parse(localStorage.getItem(claveLocal) || '{}'))
        return
      }
      setLocal(false)
      setHechas(Object.fromEntries((data || []).map((r) => [r.tarea.slice(prefijo.length + 1), r.hecha_el])))
    })()
  }, [mes, prefijo, claveLocal])

  async function cambiar(k: string) {
    const nuevas = { ...hechas }
    const marcar = !nuevas[k]
    if (marcar) nuevas[k] = new Date().toISOString()
    else delete nuevas[k]
    setHechas(nuevas)
    if (local) return localStorage.setItem(claveLocal, JSON.stringify(nuevas))
    const { error: err } = marcar
      ? await supabase.from('rutina_mensual').upsert({ mes, tarea: tarea(k) })
      : await supabase.from('rutina_mensual').delete().eq('mes', mes).eq('tarea', tarea(k))
    if (err) setError('No se ha podido guardar: ' + err.message)
  }

  async function borrarTodo() {
    if (!confirm('¿Desmarcar todas las tareas de este mes?')) return
    setHechas({})
    if (local) return localStorage.removeItem(claveLocal)
    const { error: err } = await supabase.from('rutina_mensual').delete().eq('mes', mes).like('tarea', `${prefijo}:%`)
    if (err) setError('No se ha podido reiniciar: ' + err.message)
  }

  const total = items.filter(([k]) => hechas[k]).length

  return (
    <div>
      {error && <div className="mb-2 text-sm text-red-600">{error}</div>}
      <div className="mb-2 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full bg-emerald-500 transition-all" style={{ width: `${(total / items.length) * 100}%` }} />
        </div>
        <span className="text-sm text-slate-600">{total}/{items.length} completadas</span>
      </div>
      <ul className="divide-y divide-slate-100">
        {items.map(([k, texto, extra]) => (
          <li key={k} className="flex items-start gap-3 py-2">
            <input type="checkbox" checked={!!hechas[k]} onChange={() => cambiar(k)} className="mt-1 h-4 w-4 accent-pink-600" id={`${prefijo}-${k}`} />
            <label htmlFor={`${prefijo}-${k}`} className="flex-1 cursor-pointer">
              <span className={hechas[k] ? 'text-slate-400 line-through' : 'text-slate-800'}>{texto}</span>
              {hechas[k] && (
                <span className="ml-2 text-xs text-slate-400">
                  {new Date(hechas[k]).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
                </span>
              )}
            </label>
            {extra}
          </li>
        ))}
      </ul>
      {reiniciar && (
        <button onClick={borrarTodo} className={`${botonGris} mt-3`}>↺ Reiniciar lista del mes</button>
      )}
      {local && <p className="mt-2 text-xs text-amber-700">Se guarda solo en este navegador hasta que ejecutes supabase/club.sql.</p>}
    </div>
  )
}
