import { getTranslations } from 'next-intl/server'
import { PageHeading } from '@/components/layout/page-heading'
import { AccountManagementSection } from '@/components/settings/account-management-section'
import { AvatarUpload } from '@/components/settings/avatar-upload'
import { ConnectedAccountsSection } from '@/components/settings/connected-accounts-section'
import { LearningPreferencesForm } from '@/components/settings/learning-preferences-form'
import { ProfileForm } from '@/components/settings/profile-form'
import { SubscriptionSection } from '@/components/settings/subscription-section'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { requireAuth } from '@/lib/auth/guard'

export default async function SettingsPage() {
  const [user, t] = await Promise.all([requireAuth(), getTranslations('settingsPage')])

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeading title={t('title')} />
      <Tabs defaultValue="profile" className="gap-6">
        <TabsList>
          {(['profile', 'learning', 'subscription', 'account'] as const).map((tab) => (
            <TabsTrigger key={tab} value={tab}>{t(`tabs.${tab}`)}</TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="profile" className="space-y-6">
          <AvatarUpload user={user} />
          <ProfileForm user={user} />
        </TabsContent>
        <TabsContent value="learning"><LearningPreferencesForm user={user} /></TabsContent>
        <TabsContent value="subscription"><SubscriptionSection user={user} /></TabsContent>
        <TabsContent value="account" className="space-y-6">
          <ConnectedAccountsSection user={user} />
          <AccountManagementSection user={user} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
