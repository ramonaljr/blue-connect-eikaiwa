import Anthropic from '@anthropic-ai/sdk'
import type { VoiceSession } from './session'

let _anthropic: Anthropic | null = null

function getAnthropic(): Anthropic {
  if (!_anthropic) {
    _anthropic = new Anthropic({ timeout: 20_000, maxRetries: 1 })
  }
  return _anthropic
}

const PERSONALITIES: Record<string, string> = {
  friendly: 'Be warm and encouraging.',
  strict: 'Be precise and correct all errors.',
  balanced: 'Balance encouragement with corrections.',
}

function buildSystemPrompt(session: VoiceSession): string {
  let prompt = `You are an English tutor for Japanese learners in a voice conversation.
Student: ${session.name}, CEFR Level: ${session.level}
${PERSONALITIES[session.personality] ?? PERSONALITIES.friendly}
Keep responses to 1-3 sentences (voice mode).
Correct errors gently by restating naturally.`

  if (session.mode === 'voice_immersive' && session.scenario) {
    prompt += `\n\nScenario: ${session.scenario}\nStay in character. Do not break character unless the learner is confused or asks for help.`
  }
  return prompt
}

/** Does not change the session: the caller stores the turn once it succeeded. */
export async function generateResponse(session: VoiceSession, userText: string): Promise<string> {
  const response = await getAnthropic().messages.create({
    model: 'claude-sonnet-4-6', // same model as the text chat
    max_tokens: 256,
    system: buildSystemPrompt(session),
    messages: [
      ...session.messages.map(({ role, content }) => ({ role, content })),
      { role: 'user' as const, content: userText },
    ],
  })

  const text = response.content
    .filter((c) => c.type === 'text')
    .map((c) => c.text)
    .join('')
  if (!text) throw new Error(`Claude returned no text (${response.stop_reason})`)
  return text
}
