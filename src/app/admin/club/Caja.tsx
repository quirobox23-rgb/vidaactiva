'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { fechaLocal } from '@/lib/fecha'
import { conceptoDelPago } from '@/lib/pagos'
import {
  botonGris,
  cargarPagosYGastos,
  descargarCsv,
  euros,
  fechaCorta,
  GastoClub,
  MESES,
  nombreMes,
  PagoClub,
  tarjeta,
} from '@/lib/club'
import { Cifra } from './Socios'
import Marcas from './Marcas'

// Libro de caja: todo el dinero que entra y sale, por la fecha en que se
// cobra o se paga. Sale de Finanzas (pagos cobrados y gastos): no hay que
// apuntar nada dos veces.

type Movimiento = {
  fecha: string
  concepto: string
  detalle: string
  ingreso: number
  gasto: number
}

const NOMBRE_INGRESO: Record<string, string> = {
  Mensualidad: 'Cuotas de socios',
  Seguro: 'Seguro deportivo (cobrado)',
}

export const JUSTIFICANTES = [
  ['cuotas', 'Justificantes de cuotas'],
  ['facturas', 'Facturas de compras'],
  ['seguro', 'Recibos del seguro'],
  ['banco', 'Extracto bancario del mes'],
  ['transferencias', 'Justificantes de transferencias'],
] as const

export default function Caja() {
  const hoy = fechaLocal(new Date())
  const [anio, setAnio] = useState(hoy.slice(0, 4))
  const [mes, setMes] = useState(hoy.slice(0, 7))
  const [pagos, setPagos] = useState<PagoClub[]>([])
  const [gastos, setGastos] = useState<GastoClub[]>([])
  const [nombres, setNombres] = useState<Record<string, string>>({})
  const [error, setError] = useState('')

  useEffect(() => {
    ;(async () => {
      const r = await cargarPagosYGastos()
      const { data: a } = await supabase.from('alumnos').select('id, nombre')
      if (r.error) setError('Error al cargar los datos: ' + r.error)
      setPagos(r.pagos)
      setGastos(r.gastos)
      setNombres(Object.fromEntries((a || []).map((x: { id: string; nombre: string }) => [x.id, x.nombre])))
    })()
  }, [])

  const movimientos: Movimiento[] = [
    ...pagos
      .filter((p) => p.pagado && p.fecha_pago)
      .map((p) => {
        const c = conceptoDelPago(p)
        return {
          fecha: p.fecha_pago.slice(0, 10),
          concepto: NOMBRE_INGRESO[c] || c,
          detalle: [nombres[p.alumno_id], p.mes_pagado, p.metodo].filter(Boolean).join(' · '),
          ingreso: Number(p.monto || 0),
          gasto: 0,
        }
      }),
    ...gastos
      .filter((g) => g.fecha)
      .map((g) => ({
        fecha: g.fecha.slice(0, 10),
        concepto: g.categoria || 'Otros gastos',
        detalle: g.concepto,
        ingreso: 0,
        gasto: Number(g.monto || 0),
      })),
  ].sort((a, b) => a.fecha.localeCompare(b.fecha))

  const delAnio = movimientos.filter((m) => m.fecha.startsWith(anio))
  const delMes = movimientos.filter((m) => m.fecha.startsWith(mes))

  // Resumen del mes por concepto (como el ejemplo del libro de caja).
  const porConcepto: Record<string, { ingreso: number; gasto: number }> = {}
  for (const m of delMes) {
    const k = porConcepto[m.concepto] || (porConcepto[m.concepto] = { ingreso: 0, gasto: 0 })
    k.ingreso += m.ingreso
    k.gasto += m.gasto
  }
  const conceptos = Object.entries(porConcepto).sort((a, b) => b[1].ingreso - a[1].ingreso || a[1].gasto - b[1].gasto)
  const totalIngresos = delMes.reduce((s, m) => s + m.ingreso, 0)
  const totalGastos = delMes.reduce((s, m) => s + m.gasto, 0)

  // Saldo anterior: todo lo de antes de este año.
  const saldoInicial = movimientos.filter((m) => m.fecha < `${anio}-01-01`).reduce((s, m) => s + m.ingreso - m.gasto, 0)
  const meses = MESES.map((_, i) => {
    const clave = `${anio}-${String(i + 1).padStart(2, '0')}`
    const ms = delAnio.filter((m) => m.fecha.startsWith(clave))
    const ingresos = ms.reduce((s, m) => s + m.ingreso, 0)
    const gastosMes = ms.reduce((s, m) => s + m.gasto, 0)
    const hastaFin = delAnio.filter((m) => m.fecha.slice(0, 7) <= clave).reduce((s, m) => s + m.ingreso - m.gasto, 0)
    return { clave, ingresos, gastos: gastosMes, saldo: ingresos - gastosMes, acumulado: saldoInicial + hastaFin }
  })
  const acumulado = meses[11].acumulado
  const anios = Array.from(new Set([hoy.slice(0, 4), '2027', ...movimientos.map((m) => m.fecha.slice(0, 4))])).sort()

  function exportar() {
    let saldo = saldoInicial
    const filas: (string | number)[][] = [
      ['Fecha', 'Concepto', 'Detalle', 'Ingresos', 'Gastos', 'Saldo'],
      ['', 'Saldo anterior', '', '', '', saldo],
    ]
    for (const m of delAnio) {
      saldo += m.ingreso - m.gasto
      filas.push([fechaCorta(m.fecha), m.concepto, m.detalle, m.ingreso || '', m.gasto || '', Number(saldo.toFixed(2))])
    }
    descargarCsv(`libro-caja-${anio}.csv`, filas)
  }

  return (
    <div className="space-y-5">
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-700">{error}</div>}

      <p className="text-sm text-slate-600">
        El libro de caja se rellena solo con lo que apuntas en{' '}
        <Link href="/admin/finanzas" className="font-medium text-pink-600 hover:underline">Finanzas</Link>{' '}
        (pagos cobrados y gastos), por la fecha en que entra o sale el dinero.
      </p>

      <div className={tarjeta}>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h2 className="mr-auto text-lg font-semibold text-slate-800">Mes de {nombreMes(mes)}</h2>
          <input type="month" value={mes} onChange={(e) => e.target.value && setMes(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm" />
        </div>

        <div className="mb-5 grid gap-3 sm:grid-cols-3">
          <Cifra titulo="Ingresos" valor={euros(totalIngresos)} />
          <Cifra titulo="Gastos" valor={euros(totalGastos)} />
          <Cifra titulo="Saldo del mes" valor={euros(totalIngresos - totalGastos)} aviso={totalIngresos - totalGastos < 0} />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr><th className="py-2">Concepto</th><th className="py-2 text-right">Ingresos</th><th className="py-2 text-right">Gastos</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {conceptos.length === 0 && <tr><td colSpan={3} className="py-6 text-center text-slate-400">Sin movimientos este mes.</td></tr>}
              {conceptos.map(([c, v]) => (
                <tr key={c}>
                  <td className="py-2">{c}</td>
                  <td className="py-2 text-right text-emerald-700">{v.ingreso ? euros(v.ingreso) : ''}</td>
                  <td className="py-2 text-right text-red-600">{v.gasto ? euros(v.gasto) : ''}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t-2 border-slate-300 font-semibold">
              <tr><td className="py-2">Total</td><td className="py-2 text-right">{euros(totalIngresos)}</td><td className="py-2 text-right">{euros(totalGastos)}</td></tr>
            </tfoot>
          </table>

          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-700">Papeles a guardar de {nombreMes(mes)}</h3>
            <Marcas mes={mes} prefijo="caja" items={JUSTIFICANTES.map(([k, t]): [string, string] => [k, t])} />
          </div>
        </div>

        <details className="mt-5">
          <summary className="cursor-pointer text-sm font-medium text-pink-600">Ver los {delMes.length} movimientos del mes</summary>
          <table className="mt-3 w-full text-left text-sm">
            <tbody className="divide-y divide-slate-100">
              {delMes.map((m, i) => (
                <tr key={i}>
                  <td className="py-1.5 pr-3 text-slate-500">{fechaCorta(m.fecha)}</td>
                  <td className="py-1.5 pr-3">{m.concepto}</td>
                  <td className="py-1.5 pr-3 text-slate-500">{m.detalle}</td>
                  <td className="py-1.5 text-right">
                    {m.ingreso ? <span className="text-emerald-700">+{euros(m.ingreso)}</span> : <span className="text-red-600">−{euros(m.gasto)}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </div>

      <div className={tarjeta}>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h2 className="mr-auto text-lg font-semibold text-slate-800">Resumen del año</h2>
          <select value={anio} onChange={(e) => setAnio(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm">
            {anios.map((a) => <option key={a}>{a}</option>)}
          </select>
          <button onClick={exportar} className={botonGris}>⬇️ Libro de caja {anio} (CSV)</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="py-2">Mes</th>
                <th className="py-2 text-right">Ingresos</th>
                <th className="py-2 text-right">Gastos</th>
                <th className="py-2 text-right">Saldo del mes</th>
                <th className="py-2 text-right">Saldo acumulado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr className="text-slate-500"><td className="py-1.5">Saldo anterior</td><td /><td /><td /><td className="py-1.5 text-right">{euros(saldoInicial)}</td></tr>
              {meses.map((m) => (
                <tr key={m.clave} onClick={() => setMes(m.clave)} className={`cursor-pointer hover:bg-pink-50 ${m.clave === mes ? 'bg-pink-50' : ''}`}>
                  <td className="py-1.5 capitalize">{MESES[Number(m.clave.slice(5)) - 1]}</td>
                  <td className="py-1.5 text-right">{m.ingresos ? euros(m.ingresos) : '—'}</td>
                  <td className="py-1.5 text-right">{m.gastos ? euros(m.gastos) : '—'}</td>
                  <td className={`py-1.5 text-right ${m.saldo < 0 ? 'text-red-600' : ''}`}>{m.ingresos || m.gastos ? euros(m.saldo) : '—'}</td>
                  <td className="py-1.5 text-right font-medium">{euros(m.acumulado)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t-2 border-slate-300 font-semibold">
              <tr>
                <td className="py-2">Total {anio}</td>
                <td className="py-2 text-right">{euros(meses.reduce((s, m) => s + m.ingresos, 0))}</td>
                <td className="py-2 text-right">{euros(meses.reduce((s, m) => s + m.gastos, 0))}</td>
                <td className="py-2 text-right">{euros(meses.reduce((s, m) => s + m.saldo, 0))}</td>
                <td className="py-2 text-right">{euros(acumulado)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  )
}
