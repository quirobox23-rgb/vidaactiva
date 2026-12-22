import { supabase } from '@/lib/supabase'
import { anioDelSeguro, esSeguro, mesDelPago, periodoDelSeguro } from '@/lib/pagos'

// Utilidades de la pestaña «Club» (libros del club deportivo).
// Las tablas se crean con supabase/club.sql.

export type PagoClub = {
  id: string
  alumno_id: string
  monto: number
  pagado: boolean
  fecha_pago: string
  mes_pagado?: string | null
  concepto?: string | null
  metodo?: string | null
  notas?: string | null
}

export type GastoClub = {
  id: string
  concepto: string
  categoria: string
  monto: number
  fecha: string
}

// La tabla aún no existe: falta ejecutar supabase/club.sql.
export function faltaTablaClub(error: { code?: string; message?: string } | null) {
  return !!error && (error.code === '42P01' || error.code === 'PGRST205' || /does not exist|schema cache/i.test(error.message || ''))
}

export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

export function nombreMes(mes: string) {
  if (!mes) return '—'
  const [y, m] = mes.split('-')
  return `${MESES[Number(m) - 1]} ${y}`
}

export function euros(n: number) {
  return `${n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`
}

// DD/MM/AAAA a partir de AAAA-MM-DD.
export function fechaCorta(f: string | null | undefined) {
  if (!f) return ''
  const [y, m, d] = f.slice(0, 10).split('-')
  return `${d}/${m}/${y}`
}

// ¿Tiene el seguro pagado que cubre esa fecha? Anual = todo el año;
// S1 = enero-junio; S2 = julio-diciembre.
export function seguroCubre(pagosAlumno: PagoClub[], fecha: string) {
  const anio = fecha.slice(0, 4)
  const mes = Number(fecha.slice(5, 7))
  return pagosAlumno.some((p) => {
    if (!p.pagado || !esSeguro(p) || anioDelSeguro(p) !== anio) return false
    const periodo = periodoDelSeguro(p)
    return periodo === 'anual' || (periodo === 'S1' ? mes <= 6 : mes >= 7)
  })
}

// Cuota del mes pagada (cualquier cobro que no sea el seguro).
export function cuotaPagada(pagosAlumno: PagoClub[], mes: string) {
  return pagosAlumno.some((p) => p.pagado && !esSeguro(p) && mesDelPago(p) === mes)
}

export function ultimoMesPagado(pagosAlumno: PagoClub[]) {
  return pagosAlumno
    .filter((p) => p.pagado && !esSeguro(p))
    .map(mesDelPago)
    .filter(Boolean)
    .sort()
    .pop()
}

export function agruparPorAlumno(pagos: PagoClub[]) {
  const r: Record<string, PagoClub[]> = {}
  for (const p of pagos) (r[p.alumno_id] ||= []).push(p)
  return r
}

// Descarga una tabla como CSV (se abre con Excel). Separador «;» para Excel en español.
export function descargarCsv(nombre: string, filas: (string | number | null | undefined)[][]) {
  const texto = filas
    .map((f) =>
      f
        .map((c) => {
          const v = c === null || c === undefined ? '' : typeof c === 'number' ? String(c).replace('.', ',') : c
          return /[;"\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v
        })
        .join(';')
    )
    .join('\r\n')
  const blob = new Blob(['\ufeff' + texto], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nombre
  a.click()
  URL.revokeObjectURL(url)
}

export async function cargarPagosYGastos() {
  const { data: p, error: pErr } = await supabase.from('pagos').select('*')
  const { data: g, error: gErr } = await supabase.from('gastos').select('*')
  return {
    pagos: (p || []) as PagoClub[],
    gastos: (g || []) as GastoClub[],
    error: pErr?.message || gErr?.message || '',
  }
}

// Estilos comunes de los formularios.
export const etiqueta = 'mb-1 block text-xs font-medium text-slate-500'
export const input = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm'
export const tarjeta = 'rounded-xl border border-slate-200 bg-white p-5 shadow-sm'
export const botonRosa = 'rounded-lg bg-pink-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-pink-700 disabled:bg-slate-300'
export const botonGris = 'rounded-lg bg-slate-100 px-3 py-1.5 text-sm text-slate-700 transition hover:bg-slate-200'
