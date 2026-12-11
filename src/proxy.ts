import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// La portada de la web pública solo sale en vidaactiva-comunitat.vercel.app.
// En cualquier otra dirección del proyecto (vidaactiva-kappa y las que Vercel
// crea solas) la portada es la pantalla con dos botones: «Web» y «Reserves».
export function proxy(request: NextRequest) {
  const host = request.headers.get('host') ?? ''
  if (host.startsWith('vidaactiva-comunitat.') || host.startsWith('localhost')) {
    return NextResponse.next()
  }
  return NextResponse.rewrite(new URL('/entrada', request.url))
}

export const config = {
  matcher: '/',
}
