'use client'

import { useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import {
  Briefcase, Building2, Coffee, Hotel, MessageCircle, Phone, Plane, ShoppingBag, Stethoscope, UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { ROLEPLAY_SCENARIOS, type ScenarioKey } from '@/lib/ai/system-prompts'

const SCENARIO_ICONS: Record<Exclude<ScenarioKey, 'custom'>, LucideIcon> = {
  small_talk: Coffee,
  restaurant: UtensilsCrossed,
  shopping: ShoppingBag,
  airport: Plane,
  hotel: Hotel,
  doctor: Stethoscope,
  phone_call: Phone,
  business_meeting: Building2,
  job_interview: Briefcase,
}

interface ScenarioPickerProps {
  onSelect: (scenarioKey: ScenarioKey | null, customTopic?: string) => void
}

export function ScenarioPicker({ onSelect }: ScenarioPickerProps) {
  const t = useTranslations('chatPage')
  const locale = useLocale()
  const [customTopic, setCustomTopic] = useState('')

  return (
    <div>
      <button
        type="button"
        onClick={() => onSelect(null)}
        className="flex w-full items-center gap-5 rounded-[2rem] bg-ink p-6 text-left text-ink-foreground outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring motion-reduce:transform-none md:p-8"
      >
        <MessageCircle className="size-9 shrink-0 text-ink-line" aria-hidden="true" />
        <span>
          <span className="block text-2xl font-bold md:text-3xl">{t('free')}</span>
          <span className="mt-1 block text-base text-ink-muted">{t('freeBody')}</span>
        </span>
      </button>

      <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
        {(Object.entries(SCENARIO_ICONS) as [ScenarioKey, LucideIcon][]).map(([key, Icon]) => (
          <li key={key} className="border-b border-border">
            <button
              type="button"
              onClick={() => onSelect(key)}
              className="flex min-h-16 w-full items-center gap-4 text-left text-base font-semibold outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Icon className="size-6 shrink-0 text-primary" aria-hidden="true" />
              {locale === 'ja' ? ROLEPLAY_SCENARIOS[key].name_ja : ROLEPLAY_SCENARIOS[key].name}
            </button>
          </li>
        ))}
      </ul>

      <form
        className="mt-8"
        onSubmit={(event) => {
          event.preventDefault()
          if (customTopic.trim()) onSelect('custom', customTopic.trim())
        }}
      >
        <label htmlFor="custom-topic" className="text-base font-semibold">{t('custom')}</label>
        <div className="mt-2 flex gap-2">
          <Input id="custom-topic" value={customTopic} onChange={(e) => setCustomTopic(e.target.value)} placeholder={t('customPlaceholder')} className="h-12 flex-1 text-base" />
          <Button type="submit" size="xl" disabled={!customTopic.trim()}>{t('start')}</Button>
        </div>
      </form>
    </div>
  )
}
