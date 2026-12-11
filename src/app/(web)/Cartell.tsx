'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { createPortal } from 'react-dom'

// Envuelve una tarjeta: al tocarla se abre el cartel en grande.
// Se cierra tocando fuera, con la ✕ o con la tecla Esc.
export default function Cartell({
  src,
  alt,
  className = '',
  children,
}: {
  src: string
  alt: string
  className?: string
  children: React.ReactNode
}) {
  const [obert, setObert] = useState(false)

  useEffect(() => {
    if (!obert) return
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && setObert(false)
    window.addEventListener('keydown', tecla)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', tecla)
      document.body.style.overflow = ''
    }
  }, [obert])

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={() => setObert(true)}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setObert(true)}
        className={`text-left w-full cursor-pointer hover:-translate-y-1 transition ${className}`}
      >
        {children}
      </div>
      {obert &&
        createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          onClick={() => setObert(false)}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="Tancar"
            className="absolute top-4 right-4 text-white text-3xl leading-none w-10 h-10 rounded-full bg-white/10 hover:bg-white/20"
          >
            ✕
          </button>
          <Image
            src={src}
            alt={alt}
            width={1080}
            height={1350}
            sizes="(min-width: 768px) 640px, 100vw"
            className="max-h-[90vh] w-auto h-auto rounded-lg shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>,
          document.body,
        )}
    </>
  )
}
