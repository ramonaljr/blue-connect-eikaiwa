'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { mapBookingError } from '@/lib/booking-errors'
import { isFreeCancellation } from '@/lib/cancellation'
import { grantCredits } from '@/lib/credits'
import { captureException } from '@/lib/observability'
import { createServiceClient } from '@/lib/supabase/service'

const RETURNED_CREDIT_VALID_DAYS = 90

export async function bookLesson(formData: {
  tutorId: string
  scheduledAt: string
  durationMinutes: 25 | 50
}) {
  const supabase = await createClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()

  if (!authUser) {
    return { error: 'Unauthorized' }
  }

  // Credit check, double-booking guard, credit decrement, lesson insert, and
  // notifications all run atomically inside the book_lesson RPC. This removes
  // the read-then-write race that could double-spend a credit or let two
  // learners claim the same tutor slot.
  const { data: lessonId, error } = await supabase.rpc('book_lesson', {
    p_tutor_id: formData.tutorId,
    p_scheduled_at: formData.scheduledAt,
    p_duration_minutes: formData.durationMinutes,
  })

  if (error) {
    return { error: mapBookingError(error.message) }
  }

  revalidatePath('/dashboard/lessons')
  return { success: true, lessonId }
}

// Marks a lesson completed (tutor only) and triggers the tutor payout. This is
// the trigger point for the 70% revenue-share transfer; payoutForLesson is
// idempotent and never throws, so completion succeeds even if payout is
// deferred (e.g. tutor not yet onboarded to Stripe Connect).
export async function completeLesson(lessonId: string) {
  const supabase = await createClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()

  if (!authUser) {
    return { error: 'Unauthorized' }
  }

  const { data: lesson } = await supabase
    .from('lessons')
    .select('id, tutor_id, status')
    .eq('id', lessonId)
    .single()

  if (!lesson) {
    return { error: 'Lesson not found' }
  }
  if (lesson.tutor_id !== authUser.id) {
    return { error: 'Unauthorized' }
  }
  if (lesson.status === 'completed') {
    return { success: true }
  }
  if (lesson.status === 'canceled') {
    return { error: 'キャンセル済みのレッスンは完了にできません' }
  }

  const { error } = await supabase
    .from('lessons')
    .update({ status: 'completed' })
    .eq('id', lessonId)
    .eq('tutor_id', authUser.id)

  if (error) {
    return { error: 'レッスンの完了に失敗しました' }
  }

  const { payoutForLesson } = await import('./payouts')
  await payoutForLesson(lessonId)

  revalidatePath('/tutor')
  revalidatePath('/dashboard/lessons')
  return { success: true }
}

export async function cancelLesson(lessonId: string, reason?: string) {
  const supabase = await createClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()

  if (!authUser) {
    return { error: 'Unauthorized' }
  }

  const { data: lesson } = await supabase
    .from('lessons')
    .select('*')
    .eq('id', lessonId)
    .single()

  if (!lesson) {
    return { error: 'Lesson not found' }
  }

  if (lesson.learner_id !== authUser.id && lesson.tutor_id !== authUser.id) {
    return { error: 'Unauthorized' }
  }

  if (lesson.status === 'canceled') {
    return { error: 'このレッスンは既にキャンセルされています' }
  }

  // Students get the lesson back 24 hours or more ahead. If the tutor cancels,
  // the student always gets it back.
  const canceledByTutor = lesson.learner_id !== authUser.id
  const returnsCredit = canceledByTutor || isFreeCancellation(lesson.scheduled_at, Date.now())

  const { data: canceled, error: cancelError } = await supabase
    .from('lessons')
    .update({
      status: 'canceled',
      cancellation_reason: reason ?? null,
      canceled_at: new Date().toISOString(),
      canceled_by: authUser.id,
      credit_refund_amount: returnsCredit ? 1 : 0,
    })
    .eq('id', lessonId)
    // Of two cancellations at once, only the first gets past this.
    .neq('status', 'canceled')
    .select('id')

  if (cancelError) {
    return { error: 'レッスンのキャンセルに失敗しました' }
  }
  if (!canceled?.length) {
    return { error: 'このレッスンは既にキャンセルされています' }
  }

  if (returnsCredit) {
    try {
      const { data: tutor, error: tutorError } = await supabase
        .from('public_profiles')
        .select('role')
        .eq('id', lesson.tutor_id)
        .single()
      if (tutorError) throw new Error(`Could not load the tutor: ${tutorError.message}`)

      await grantCredits(createServiceClient(), {
        reason: `lesson-canceled:${lessonId}`,
        userId: lesson.learner_id,
        type: tutor.role === 'certified_tutor' ? 'lesson_certified' : 'lesson_community',
        amount: 1,
        source: 'subscription',
        validDays: RETURNED_CREDIT_VALID_DAYS,
      })
    } catch (err) {
      captureException(err, { scope: 'cancelLesson', lessonId })
      // Undo the cancellation so the student can try again and loses nothing.
      await supabase
        .from('lessons')
        .update({
          status: lesson.status,
          cancellation_reason: null,
          canceled_at: null,
          canceled_by: null,
          credit_refund_amount: null,
        })
        .eq('id', lessonId)
      return { error: 'レッスンのキャンセルに失敗しました' }
    }
  }

  revalidatePath('/dashboard/lessons')
  return { success: true }
}
