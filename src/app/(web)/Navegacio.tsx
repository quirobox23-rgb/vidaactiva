'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export const pagines = [
  { href: '/', label: 'Inici' },
  { href: '/classes', label: 'Classes' },
  { href: '/activitats-especifiques', label: 'Específiques' },
  { href: '/tarifes', label: 'Tarifes' },
  { href: '/comunitat', label: 'Comunitat' },
  { href: '/contacte', label: 'Contacte' },
]

export default function Navegacio({ mobil = false }: { mobil?: boolean }) {
  const ruta = usePathname()
  return (
    <>
      {pagines.map((p) => {
        const actiu = ruta === p.href
        return (
          <Link
            key={p.href}
            href={p.href}
            className={`whitespace-nowrap transition ${
              actiu ? 'text-va-pink' : mobil ? 'text-white/70' : 'text-white/80 hover:text-va-pink'
            }`}
          >
            {p.label}
          </Link>
        )
      })}
    </>
  )
}
