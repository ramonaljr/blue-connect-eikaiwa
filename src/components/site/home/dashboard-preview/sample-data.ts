// Made-up data for the dashboard preview on the landing page. No real
// learners, tutors or results.
import type { CourseItem } from '@/components/courses/course-card'
import type { HomeViewProps } from '@/components/dashboard/home-view'
import type { ProgressData } from '@/lib/progress-data'

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR
const timeZone = 'Asia/Tokyo'

export function sampleData(now: number, locale: string) {
  const say = (en: string, ja: string) => (locale === 'ja' ? ja : en)
  const ago = (ms: number) => new Date(now - ms).toISOString()

  const home: HomeViewProps = {
    name: say('Yuki', 'ゆき'),
    timeZone,
    now: new Date(now),
    xp: 2450,
    streakDays: 6,
    todayXP: 40,
    practisedAt: [0, 1, 2, 3, 4, 5].map((day) => ago(day * DAY)),
    lesson: { id: 'sample-lesson', scheduled_at: new Date(now + 2 * DAY).toISOString(), duration_minutes: 25, tutorName: 'Emma' },
    course: { id: 'daily', title: 'Daily Conversation', title_ja: '日常会話' },
    conversation: { topic: say('Ordering at a restaurant', 'レストランでの注文'), mode: 'text_chat' },
    missions: [
      { id: 'chat', type: 'ai_chat', title: 'Have an AI conversation', title_ja: 'AI英会話を1回する', target: 1, current: 1, xpReward: 25, completed: true, claimed: true },
      { id: 'exercise', type: 'exercise', title: 'Complete 3 exercises', title_ja: '練習問題を3つ解く', target: 3, current: 2, xpReward: 25, completed: false, claimed: false },
      { id: 'phrases', type: 'phrases', title: 'Save 2 new phrases', title_ja: 'フレーズを2つ保存する', target: 2, current: 1, xpReward: 25, completed: false, claimed: false },
    ],
    recommendations: [
      { type: 'ai_chat', title: 'AI Conversation', title_ja: 'AI英会話で実践練習', reason: 'Build your speaking through conversation', reason_ja: '会話練習でスピーキング力を鍛えましょう', href: '/dashboard/ai-chat', priority: 3 },
    ],
  }

  const course = (
    id: string, level: CourseItem['level'], order: number, units: number, percent: number,
    [title, title_ja, description, description_ja]: string[]
  ): CourseItem => ({
    id, level, title, title_ja, description, description_ja,
    category: title,
    thumbnail_url: null,
    is_published: true,
    sort_order: order,
    created_at: ago(100 * DAY),
    updated_at: ago(100 * DAY),
    unitCount: units,
    progress: { status: percent === 100 ? 'completed' : percent ? 'in_progress' : 'not_started', percent },
  })
  const courses = [
    course('foundations', 'A1', 1, 6, 100, ['English Foundations', '英語の基礎', 'Build your core English skills from the ground up.', '基礎から英語力を身につけましょう。']),
    course('daily', 'A2', 2, 6, 50, ['Daily Conversation', '日常会話', 'Practice everyday English for real-life situations.', '日常のシーンで使える英会話を練習しましょう。']),
    course('toeic', 'B1', 3, 8, 0, ['TOEIC Preparation', 'TOEIC対策', 'Strategies and practice for the TOEIC test.', 'TOEICテストの対策と練習をしましょう。']),
  ]

  const conversations = [
    [say('Ordering at a restaurant', 'レストランでの注文'), 3 * HOUR, 8],
    [say('Checking in at a hotel', 'ホテルのチェックイン'), DAY + 2 * HOUR, 12],
    [say('Job interview practice', '面接の練習'), 3 * DAY, 10],
    [say('Asking for directions', '道を尋ねる'), 5 * DAY, 6],
  ].map(([scenario, age, count], i) => ({
    id: `chat-${i}`,
    mode: 'text_chat',
    scenario: scenario as string,
    scenario_key: null,
    created_at: ago(age as number),
    messages: Array.from({ length: count as number }, () => ({ role: 'user' as const, content: '' })),
  }))

  const dayKey = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' })
  const xpByDay: Record<string, number> = {}
  for (let day = 0; day < 60; day++) {
    // The last six days in a row, then a lighter, uneven stretch before them.
    if (day < 6 || (day > 6 && day % 3 !== 0)) xpByDay[dayKey.format(new Date(now - day * DAY))] = [40, 90, 25, 160, 60][day % 5]
  }
  const progress: ProgressData = {
    timeZone,
    xpByDay,
    thisWeek: { days: 6, ai: 5, exercises: 14, lessons: 1 },
    lastWeek: { days: 4, ai: 3, exercises: 9, lessons: 1 },
    recent: [
      { id: 'r1', type: 'chat', title: say('Ordering at a restaurant', 'レストランでの注文'), score: null, at: ago(3 * HOUR) },
      { id: 'r2', type: 'exercise', title: null, score: 80, at: ago(5 * HOUR) },
      { id: 'r3', type: 'lesson', title: null, score: null, at: ago(2 * DAY) },
    ],
    skills: { grammar: 72, vocabulary: 68, listening: 75, pronunciation: 64 },
    achievements: [],
    goals: [],
  }

  // No ratings or lesson counts, so nothing reads as a real review.
  const tutors = [
    ['Emma', 'Everyday conversation with patient, clear feedback.', '日常会話を、わかりやすいフィードバックで。', ['Conversation']],
    ['Daniel', 'Business English for meetings, email and interviews.', '会議・メール・面接のためのビジネス英語。', ['Business']],
    ['Aiko', 'TOEIC study plans, explained in Japanese when needed.', '必要に応じて日本語で解説するTOEIC対策。', ['TOEIC']],
  ].map(([name, bio, bio_ja, specialties], i) => ({
    id: `tutor-${i}`,
    user_id: `tutor-${i}`,
    bio: bio as string,
    bio_ja: bio_ja as string,
    hourly_rate: null,
    specialties: specialties as string[],
    average_rating: 0,
    total_lessons: 0,
    is_available: true,
    certification_status: 'approved',
    user: { display_name: name as string, avatar_url: null, role: 'certified_tutor' },
  }))

  return { home, courses, conversations, progress, tutors }
}
