import { Plus } from 'lucide-react'
import { Eyebrow } from './tape'

interface FaqProps {
  name: string
  eyebrow: string
  title: string
  body: string
  items: { q: string; a: string }[]
}

export function Faq({ name, eyebrow, title, body, items }: FaqProps) {
  return (
    <section className="site-section">
      <div className="site-wrap grid gap-10 lg:grid-cols-[21.875rem_1fr] lg:gap-16">
        <div className="flex flex-col gap-4 self-start lg:sticky lg:top-28">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2 className="type-h2">{title}</h2>
          <p className="text-muted-foreground">{body}</p>
        </div>
        <div>
          {items.map(({ q, a }, index) => (
            <details key={q} name={name} className="group rounded-[16px] border-b border-border">
              <summary className="flex min-h-18 cursor-pointer list-none items-center gap-4 rounded-[16px] px-4 py-5 outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                <span aria-hidden="true" className="w-7 shrink-0 text-lg font-bold text-[#a9c1f7] tabular-nums">{String(index + 1).padStart(2, '0')}</span>
                <span className="type-card flex-1">{q}</span>
                <Plus className="size-5 shrink-0 text-primary transition-transform duration-300 group-open:rotate-45 motion-reduce:transition-none" aria-hidden="true" />
              </summary>
              <p className="max-w-[38rem] pr-6 pb-6 pl-15 text-muted-foreground">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
