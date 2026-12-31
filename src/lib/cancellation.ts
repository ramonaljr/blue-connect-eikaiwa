export const FREE_CANCELLATION_HOURS = 24

// The one cancellation rule, shared by the dialog and the server so that what
// we promise is what happens.
export function isFreeCancellation(scheduledAt: string, now: number): boolean {
  return new Date(scheduledAt).getTime() - now >= FREE_CANCELLATION_HOURS * 60 * 60 * 1000
}
