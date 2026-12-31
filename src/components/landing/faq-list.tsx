import { Plus } from 'lucide-react'

export function FaqList({ name, items }: { name: string; items: { question: string; answer: string }[] }) {
  return (
    <div className="border-t border-border">
      {items.map(({ question, answer }) => (
        <details key={question} name={name} className="group border-b border-border">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
            {question}
            <Plus className="size-5 shrink-0 text-primary transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none" aria-hidden="true" />
          </summary>
          <p className="max-w-2xl pb-6 leading-relaxed text-muted-foreground">{answer}</p>
        </details>
      ))}
    </div>
  )
}
