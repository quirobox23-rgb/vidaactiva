import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// En la dirección antigua (vidaactiva-kappa.vercel.app) la portada enseña
// una pantalla con dos botones: «Web» y «Reserves». En vidaactiva-comunitat
// la portada es la web pública.
export function proxy(request: NextRequest) {
  const host = request.headers.get('host') ?? ''
  if (host.startsWith('vidaactiva-kappa.')) {
    return NextResponse.rewrite(new URL('/entrada', request.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: '/',
}
