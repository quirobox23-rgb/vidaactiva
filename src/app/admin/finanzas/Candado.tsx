'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

// Candado extra para Finanzas: además de la sesión del panel, pide una clave
// que elige lola. Se comprueba en Supabase (supabase/candado_finanzas.sql).
const CLAVE_ABIERTO = 'finanzas-abierta-hasta'
const MINUTOS_ABIERTO = 30

type Estado = 'cargando' | 'sin-sql' | 'crear' | 'cerrado' | 'cambiar' | 'abierto'

function funcionNoExiste(error: { code?: string; message?: string } | null) {
  if (!error) return false
  return (
    error.code === 'PGRST202' ||
    error.code === '42883' ||
    /could not find the function/i.test(error.message ?? '')
  )
}

function abiertoTodavia() {
  const hasta = Number(sessionStorage.getItem(CLAVE_ABIERTO) || 0)
  return hasta > Date.now()
}

function marcarAbierto() {
  sessionStorage.setItem(CLAVE_ABIERTO, String(Date.now() + MINUTOS_ABIERTO * 60_000))
}

export function cerrarCandadoFinanzas() {
  sessionStorage.removeItem(CLAVE_ABIERTO)
  window.location.reload()
}

export default function CandadoFinanzas({ children }: { children: React.ReactNode }) {
  const [estado, setEstado] = useState<Estado>('cargando')
  const [clave, setClave] = useState('')
  const [nueva, setNueva] = useState('')
  const [repetir, setRepetir] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    let vivo = true
    ;(async () => {
      if (abiertoTodavia()) {
        if (vivo) setEstado('abierto')
        return
      }
      const { data, error } = await supabase.rpc('hay_clave_finanzas')
      if (!vivo) return
      if (funcionNoExiste(error)) setEstado('sin-sql')
      else if (error) {
        setError('No se ha podido comprobar el candado. Recarga la página.')
        setEstado('cerrado')
      } else setEstado(data ? 'cerrado' : 'crear')
    })()
    return () => {
      vivo = false
    }
  }, [])

  function limpiar() {
    setClave('')
    setNueva('')
    setRepetir('')
    setError('')
  }

  async function abrir(e: React.FormEvent) {
    e.preventDefault()
    setEnviando(true)
    setError('')
    const { data, error } = await supabase.rpc('comprobar_clave_finanzas', { p_clave: clave })
    setEnviando(false)
    if (error) return setError('Error al comprobar la clave: ' + error.message)
    if (!data) {
      setClave('')
      return setError('Clave incorrecta.')
    }
    marcarAbierto()
    limpiar()
    setEstado('abierto')
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault()
    if (nueva.length < 4) return setError('La clave tiene que tener al menos 4 caracteres.')
    if (nueva !== repetir) return setError('Las dos claves nuevas no coinciden.')
    setEnviando(true)
    setError('')
    const { data, error } = await supabase.rpc('poner_clave_finanzas', {
      p_actual: estado === 'cambiar' ? clave : '',
      p_nueva: nueva,
    })
    setEnviando(false)
    if (error) return setError('Error al guardar la clave: ' + error.message)
    if (!data) return setError(estado === 'cambiar' ? 'La clave actual no es correcta.' : 'No se ha podido guardar la clave.')
    marcarAbierto()
    limpiar()
    setEstado('abierto')
  }

  if (estado === 'abierto') return <>{children}</>

  const campo = 'w-full border border-slate-300 rounded-lg px-3 py-2 text-lg tracking-widest'

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-lg border border-slate-200">
        <div className="text-5xl text-center mb-3" aria-hidden>🔒</div>
        <h1 className="font-bold text-xl text-center mb-1">Finanzas</h1>

        {estado === 'cargando' && <p className="text-center text-slate-500">Cargando...</p>}

        {estado === 'sin-sql' && (
          <p className="text-sm text-slate-600 text-center">
            Falta activar el candado: ejecuta <b>supabase/candado_finanzas.sql</b> en Supabase › SQL Editor y
            recarga esta página.
          </p>
        )}

        {estado === 'cerrado' && (
          <form onSubmit={abrir} className="space-y-3">
            <p className="text-sm text-slate-500 text-center">Escribe tu clave de Finanzas</p>
            <input
              type="password"
              autoFocus
              autoComplete="off"
              value={clave}
              onChange={(e) => setClave(e.target.value)}
              className={campo}
              aria-label="Clave de Finanzas"
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              disabled={enviando || !clave}
              className="w-full bg-pink-600 text-white font-semibold rounded-lg py-2 disabled:opacity-50"
            >
              {enviando ? 'Comprobando...' : 'Abrir'}
            </button>
            <button
              type="button"
              onClick={() => {
                limpiar()
                setEstado('cambiar')
              }}
              className="w-full text-sm text-slate-500 underline"
            >
              Cambiar la clave
            </button>
          </form>
        )}

        {(estado === 'crear' || estado === 'cambiar') && (
          <form onSubmit={guardar} className="space-y-3">
            <p className="text-sm text-slate-500 text-center">
              {estado === 'crear'
                ? 'Elige la clave que pedirá Finanzas a partir de ahora.'
                : 'Escribe la clave actual y la nueva.'}
            </p>
            {estado === 'cambiar' && (
              <input
                type="password"
                autoComplete="off"
                placeholder="Clave actual"
                value={clave}
                onChange={(e) => setClave(e.target.value)}
                className={campo}
              />
            )}
            <input
              type="password"
              autoComplete="new-password"
              placeholder="Clave nueva"
              value={nueva}
              onChange={(e) => setNueva(e.target.value)}
              className={campo}
            />
            <input
              type="password"
              autoComplete="new-password"
              placeholder="Repite la clave nueva"
              value={repetir}
              onChange={(e) => setRepetir(e.target.value)}
              className={campo}
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              disabled={enviando}
              className="w-full bg-pink-600 text-white font-semibold rounded-lg py-2 disabled:opacity-50"
            >
              {enviando ? 'Guardando...' : 'Guardar clave'}
            </button>
            {estado === 'cambiar' && (
              <button
                type="button"
                onClick={() => {
                  limpiar()
                  setEstado('cerrado')
                }}
                className="w-full text-sm text-slate-500 underline"
              >
                Volver
              </button>
            )}
          </form>
        )}
      </div>
    </div>
  )
}
