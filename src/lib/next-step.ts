const HOUR = 60 * 60 * 1000

export type NextStep = 'lesson' | 'course' | 'chat' | 'first'

// What the home page puts first. A lesson only takes over in its last 24 hours.
export function chooseNextStep(input: { lessonAt: string | null; hasCourse: boolean; hasConversation: boolean; now: Date }): NextStep {
  if (input.lessonAt && new Date(input.lessonAt).getTime() - input.now.getTime() <= 24 * HOUR) return 'lesson'
  if (input.hasCourse) return 'course'
  if (input.hasConversation) return 'chat'
  return 'first'
}

// The last seven calendar days in the learner's own time zone, oldest first.
export function practiceWeek(practisedAt: string[], timeZone: string, now: Date) {
  const key = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' })
  const practised = new Set(practisedAt.map((date) => key.format(new Date(date))))
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now.getTime() - (6 - i) * 24 * HOUR)
    return { date, done: practised.has(key.format(date)) }
  })
}
