'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { supabase } from '@/lib/supabase'
import { EntrarFichas } from './alumnos/FichaAlumno'

// Todo el panel /admin pide iniciar sesión (mismo usuario de Supabase que las fichas).
export default function Protegido({ children }: { children: React.ReactNode }) {
  const [estado, setEstado] = useState<'cargando' | 'fuera' | 'dentro'>('cargando')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setEstado(data.session ? 'dentro' : 'fuera'))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, sesion) => setEstado(sesion ? 'dentro' : 'fuera'))
    return () => sub.subscription.unsubscribe()
  }, [])

  if (estado === 'cargando') {
    return <div className="min-h-screen bg-slate-100 flex items-center justify-center text-slate-500">Cargando...</div>
  }

  if (estado === 'fuera') {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <Image src="/logopng.png" alt="Vida Activa" width={48} height={48} className="rounded-lg" />
            <div>
              <h1 className="font-bold text-xl">Panel de gestión</h1>
              <p className="text-sm text-slate-500">Entra con tu correo y contraseña</p>
            </div>
          </div>
          <EntrarFichas onEntrar={() => setEstado('dentro')} />
        </div>
      </div>
    )
  }

  return <>{children}</>
}
