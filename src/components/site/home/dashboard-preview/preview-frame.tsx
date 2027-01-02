'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import type { ScreenName } from './screen'

// Loaded in the browser only: the sample dates count from today, and the
// dashboard code stays out of the landing page's first download.
const Screen = dynamic(() => import('./screen').then((m) => m.Screen), { ssr: false })

const desktop = { width: 1120, height: 700 }
const phone = { width: 390, height: 620 }

// Draws a screen at its natural size, then scales it down to fit the card.
// Phones get the phone layout, so the text stays readable.
export function PreviewFrame({ screen, label }: { screen: ScreenName; label: string }) {
  const frame = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState<{ width: number; height: number; scale: number } | null>(null)

  useEffect(() => {
    const el = frame.current
    if (!el) return
    const resize = new ResizeObserver(() => {
      const size = window.matchMedia('(min-width: 768px)').matches ? desktop : phone
      setBox({ ...size, scale: el.clientWidth / size.width })
    })
    resize.observe(el)
    return () => resize.disconnect()
  }, [])

  return (
    <div
      ref={frame}
      role="img"
      aria-label={label}
      className="relative aspect-[390/620] overflow-hidden rounded-[20px] border border-white/15 bg-white md:aspect-[1120/700]"
    >
      {box && (
        <div
          inert
          aria-hidden="true"
          className="dashboard-preview absolute top-0 left-0 origin-top-left"
          style={{ width: box.width, height: box.height, transform: `scale(${box.scale})` }}
        >
          <Screen name={screen} />
        </div>
      )}
    </div>
  )
}
