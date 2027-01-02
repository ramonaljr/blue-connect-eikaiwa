'use client'

import { useEffect, useId, useRef } from 'react'

const WIDTH = 1500
const HEIGHT = 300
const AMPLITUDE = 32
const REPEATS = 6

function wave(phase: number, wavelength: number) {
  const points: string[] = []
  for (let x = -200; x <= WIDTH + 200; x += 25) {
    const y = HEIGHT / 2 + AMPLITUDE * Math.sin(((x + phase) / wavelength) * Math.PI * 2)
    points.push(`${x} ${y.toFixed(1)}`)
  }
  return `M${points.join('L')}`
}

// Words running along a slowly waving white ribbon.
export function WavyMarquee({ words, wavelength = 1900 }: { words: string[]; wavelength?: number }) {
  const id = useId()
  const svg = useRef<SVGSVGElement>(null)
  const band = useRef<SVGPathElement>(null)
  const line = useRef<SVGPathElement>(null)
  const text = useRef<SVGTextElement>(null)
  const run = useRef<SVGTextPathElement>(null)
  const phrase = words.map((word) => `${word} ✦ `).join('')

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    let last = 0
    let phase = 0
    let offset = 0
    let length = 0
    let disposed = false

    function measureLength() {
      const measured = text.current?.getComputedTextLength() ?? 0
      if (measured > 0) {
        if (length > 0) offset = offset % (measured / REPEATS)
        length = measured / REPEATS
      }
    }

    function draw(now: number) {
      const seconds = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      phase += 30 * seconds
      if (!length) measureLength()
      if (length) offset = (offset + 40 * seconds) % length
      const d = wave(phase, wavelength)
      band.current?.setAttribute('d', d)
      line.current?.setAttribute('d', d)
      run.current?.setAttribute('startOffset', String(-offset))
      frame = requestAnimationFrame(draw)
    }

    document.fonts?.ready.then(() => {
      if (!disposed) measureLength()
    })

    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      last = 0
      if (entry.isIntersecting) frame = requestAnimationFrame(draw)
    })
    if (svg.current) observer.observe(svg.current)
    return () => {
      disposed = true
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [wavelength])

  return (
    <div className="overflow-hidden">
      <p className="sr-only">{words.join(', ')}</p>
      <svg ref={svg} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true" className="block w-full min-w-[56rem] -translate-x-0 md:min-w-[93.75rem]">
        <path ref={band} d={wave(0, wavelength)} fill="none" stroke="#fff" strokeWidth="131" />
        <path ref={line} id={id} d={wave(0, wavelength)} fill="none" />
        <text ref={text} dy="15" className="fill-ink text-[43px] font-bold" style={{ letterSpacing: '-0.02em', whiteSpace: 'pre' }}>
          <textPath ref={run} href={`#${id}`} startOffset="0">
            {phrase.repeat(REPEATS)}
          </textPath>
        </text>
      </svg>
    </div>
  )
}
