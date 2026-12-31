'use client'

import { useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { createCheckoutSession, createCustomerPortalSession, purchaseCredits } from '@/lib/actions/stripe'
import { STRIPE_PLANS, CREDIT_PRODUCTS } from '@/lib/stripe/config'
import type { User } from '@/lib/types/database'

const PLAN_FEATURES = {
  free: ['free1', 'free2'],
  pro: ['pro1', 'pro2', 'pro3'],
  premium: ['premium1', 'premium2', 'premium3'],
} as const

export function SubscriptionSection({ user }: { user: User }) {
  const t = useTranslations('settingsPage')
  const locale = useLocale()
  const [loadingAction, setLoadingAction] = useState<string | null>(null)
  const tier = user.subscription_tier
  const plan = STRIPE_PLANS[tier]

  async function handleUpgrade(targetTier: 'pro' | 'premium') {
    setLoadingAction(`upgrade-${targetTier}`)
    try {
      const result = await createCheckoutSession(targetTier)
      if (result.error) {
        toast.error(t('error'))
        return
      }
      if (result.url) {
        window.location.href = result.url
      }
    } catch {
      toast.error(t('error'))
    } finally {
      setLoadingAction(null)
    }
  }

  async function handleManage() {
    setLoadingAction('manage')
    try {
      const result = await createCustomerPortalSession()
      if (result.error) {
        toast.error(t('error'))
        return
      }
      if (result.url) {
        window.location.href = result.url
      }
    } catch {
      toast.error(t('error'))
    } finally {
      setLoadingAction(null)
    }
  }

  async function handlePurchaseCredits(productKey: string) {
    setLoadingAction(`credits-${productKey}`)
    try {
      const result = await purchaseCredits(productKey)
      if (result.error) {
        toast.error(t('error'))
        return
      }
      if (result.url) {
        window.location.href = result.url
      }
    } catch {
      toast.error(t('error'))
    } finally {
      setLoadingAction(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Current Plan */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <CardTitle className="text-2xl">{plan.name}</CardTitle>
            {user.subscription_status !== 'active' && <Badge variant="destructive">{t(`status.${user.subscription_status}`)}</Badge>}
          </div>
          <CardDescription>
            {plan.price === 0
              ? t('free')
              : t('perMonth', { price: `¥${plan.price.toLocaleString()}` })}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Plan Features */}
          <div>
            <ul className="space-y-1.5 text-base">
              {PLAN_FEATURES[tier].map((feature) => (
                <li key={feature}>{t(`features.${feature}`)}</li>
              ))}
            </ul>
          </div>

          {/* Upgrade / Manage Buttons */}
          <div className="flex flex-wrap gap-3 pt-2">
            {tier === 'free' && (
              <>
                <Button
                  size="lg"
                  onClick={() => handleUpgrade('pro')}
                  disabled={loadingAction !== null}
                >
                  {loadingAction === 'upgrade-pro' ? t('working') : t('choose', { plan: 'Pro' })}
                </Button>
                <Button
                  size="lg"
                  onClick={() => handleUpgrade('premium')}
                  variant="outline"
                  disabled={loadingAction !== null}
                >
                  {loadingAction === 'upgrade-premium' ? t('working') : t('choose', { plan: 'Premium' })}
                </Button>
              </>
            )}
            {tier === 'pro' && (
              <>
                <Button
                  size="lg"
                  onClick={() => handleUpgrade('premium')}
                  disabled={loadingAction !== null}
                >
                  {loadingAction === 'upgrade-premium' ? t('working') : t('choose', { plan: 'Premium' })}
                </Button>
                <Button
                  size="lg"
                  onClick={handleManage}
                  variant="outline"
                  disabled={loadingAction !== null}
                >
                  {loadingAction === 'manage' ? t('working') : t('manage')}
                </Button>
              </>
            )}
            {tier === 'premium' && (
              <Button
                size="lg"
                onClick={handleManage}
                variant="outline"
                disabled={loadingAction !== null}
              >
                {loadingAction === 'manage' ? t('working') : t('manage')}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Credit Purchase */}
      <Card>
        <CardHeader>
          <CardTitle>{t('credits')}</CardTitle>
          <CardDescription>{t('creditsNote')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(CREDIT_PRODUCTS).map(([key, product]) => (
              <div key={key} className="flex items-center justify-between gap-4 border-t border-border pt-4">
                    <div>
                      <p className="font-medium">{locale === 'ja' ? product.name_ja : product.name}</p>
                      <p className="text-sm text-muted-foreground">
                        ¥{product.price.toLocaleString()}
                      </p>
                    </div>
                    <Button
                      onClick={() => handlePurchaseCredits(key)}
                      variant="outline"
                      size="lg"
                      disabled={loadingAction !== null}
                    >
                      {loadingAction === `credits-${key}` ? t('working') : t('buy')}
                    </Button>
                </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
