import { NextRequest, NextResponse } from 'next/server'
import { captureException } from '@/lib/observability'
import { startPlanChange } from '@/lib/stripe/checkout'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { tier } = await request.json() as { tier: string }

  try {
    const result = await startPlanChange(user, tier)
    return NextResponse.json(result, { status: 'error' in result ? 400 : 200 })
  } catch (err) {
    captureException(err, { scope: 'stripe.checkout', userId: user.id })
    return NextResponse.json({ error: 'Checkout failed' }, { status: 500 })
  }
}
