'use client'

import { useState } from 'react'
import { useFormatter, useTranslations } from 'next-intl'
import { ScenarioPicker } from '@/components/ai/scenario-picker'
import { ChatInterface } from '@/components/ai/chat-interface'
import { PageHeading } from '@/components/layout/page-heading'
import { Link } from '@/i18n/navigation'
import type { ScenarioKey } from '@/lib/ai/system-prompts'

interface Conversation {
  id: string
  mode: string
  scenario: string | null
  scenario_key: string | null
  created_at: string
  messages: Array<{ role: 'user' | 'assistant'; content: string; timestamp?: string }>
}

interface AIChatPageContentProps {
  conversations: Conversation[]
  usageRemaining: number // -1 means unlimited
  tier: string
}

type Session =
  | { scenario: { key: ScenarioKey | null; customTopic?: string } }
  | { conversation: Conversation }

export function AIChatPageContent({ conversations, usageRemaining, tier }: AIChatPageContentProps) {
  const t = useTranslations('chatPage')
  const format = useFormatter()
  const [session, setSession] = useState<Session | null>(null)

  if (session) {
    return (
      <ChatInterface
        onBack={() => setSession(null)}
        initialScenario={'scenario' in session ? session.scenario : null}
        initialConversation={
          'conversation' in session
            ? {
                id: session.conversation.id,
                messages: session.conversation.messages.map((m) => ({ ...m, timestamp: m.timestamp ?? '' })),
                scenario: session.conversation.scenario ?? undefined,
              }
            : null
        }
      />
    )
  }

  return (
    <>
      <PageHeading title={t('title')}>
        {tier === 'free' && (
          <p className="text-muted-foreground">
            {t('remaining', { count: usageRemaining })}
            <Link href="/dashboard/settings" className="ml-3 inline-block py-2 font-semibold text-primary underline-offset-4 hover:underline">
              {t('unlimited')}
            </Link>
          </p>
        )}
      </PageHeading>

      <div className="grid gap-10 pb-8 lg:grid-cols-[1fr_18rem]">
        <ScenarioPicker onSelect={(key, customTopic) => setSession({ scenario: { key, customTopic } })} />

        <section>
          <h2 className="text-lg font-bold">{t('history')}</h2>
          {conversations.length === 0 ? (
            <p className="mt-2 text-muted-foreground">{t('noHistory')}</p>
          ) : (
            <ul className="mt-2 divide-y divide-border border-y border-border">
              {conversations.map((conversation) => (
                <li key={conversation.id}>
                  <button
                    type="button"
                    onClick={() => setSession({ conversation })}
                    className="block w-full py-3 text-left outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <span className="block truncate font-semibold">{conversation.scenario || t('freeTalk')}</span>
                    <span className="text-sm text-muted-foreground">
                      {format.dateTime(new Date(conversation.created_at), { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      <span className="ml-3">{t('messages', { count: conversation.messages?.length ?? 0 })}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  )
}
