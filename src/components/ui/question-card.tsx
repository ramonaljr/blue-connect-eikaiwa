interface QuestionCardProps {
  position: string
  heading?: string
  question: string
  note?: string
  options: string[]
  onAnswer: (index: number) => void
}

export function QuestionCard({ position, heading, question, note, options, onAnswer }: QuestionCardProps) {
  return (
    <section className="rounded-[2rem] border border-border bg-card p-5 md:p-9">
      <p className="flex justify-between gap-4 text-muted-foreground">
        <span>{heading}</span>
        <span className="tabular-nums">{position}</span>
      </p>
      <h2 className="mt-4 text-xl leading-snug font-bold md:text-2xl md:leading-snug">{question}</h2>
      {note && <p className="mt-2 text-base text-muted-foreground">{note}</p>}
      <div className="mt-6 grid gap-2.5">
        {options.map((option, i) => (
          <button
            key={option}
            type="button"
            onClick={() => onAnswer(i)}
            className="min-h-13 rounded-2xl border border-input px-5 py-3 text-left text-base font-medium outline-none hover:border-primary hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {option}
          </button>
        ))}
      </div>
    </section>
  )
}
