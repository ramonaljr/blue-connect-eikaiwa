// Supabase answers in English; these keys live under `auth` in the messages.
export function authErrorKey(message: string) {
  const text = message.toLowerCase()
  if (text.includes('invalid login credentials')) return 'badCredentials' as const
  if (text.includes('not confirmed')) return 'notConfirmed' as const
  if (text.includes('already registered')) return 'alreadyRegistered' as const
  if (text.includes('rate limit') || text.includes('security purposes')) return 'tooMany' as const
  return 'failed' as const
}
