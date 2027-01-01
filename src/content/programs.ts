import type { StaticImageData } from 'next/image'
import type { DoodleName } from '@/components/site/doodle'
import chat from '@/assets/site/chat.webp'
import daily from '@/assets/site/daily.webp'
import foundations from '@/assets/site/foundations.webp'
import toeic from '@/assets/site/toeic.webp'
import tutor from '@/assets/site/tutor.webp'
import voice from '@/assets/site/voice.webp'

export const programKeys = ['foundations', 'daily', 'toeic', 'chat', 'voice', 'tutor'] as const
export type ProgramKey = (typeof programKeys)[number]

interface Program {
  slug: string
  photo: StaticImageData
  /** Where the subject sits, so wide and tall crops both keep the face. */
  position: string
  /** courses.category in the database, for programs that are courses */
  category?: string
}

export const programs: Record<ProgramKey, Program> = {
  foundations: { slug: 'foundations', photo: foundations, position: 'object-[62%_35%]', category: 'Foundations' },
  daily: { slug: 'daily-conversation', photo: daily, position: 'object-[55%_40%]', category: 'Daily Conversation' },
  toeic: { slug: 'toeic', photo: toeic, position: 'object-[40%_30%]', category: 'TOEIC' },
  chat: { slug: 'ai-chat', photo: chat, position: 'object-[80%_30%]' },
  voice: { slug: 'ai-voice', photo: voice, position: 'object-[50%_30%]' },
  tutor: { slug: 'tutor-lessons', photo: tutor, position: 'object-[50%_30%]' },
}

export const programFacts = [
  { key: 'level', doodle: 'arrowUp' },
  { key: 'format', doodle: 'onlineVideoCall' },
  { key: 'start', doodle: 'chat' },
  { key: 'time', doodle: 'clock' },
] as const satisfies readonly { key: string; doodle: DoodleName }[]

export function programBySlug(slug: string): ProgramKey | undefined {
  return programKeys.find((key) => programs[key].slug === slug)
}
