'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'
import { updatePassword, exportUserData } from '@/lib/actions/settings'
import { AccountDeletionSection } from '@/components/settings/account-deletion-section'

export function AccountManagementSection({
  deletionScheduledFor,
}: {
  deletionScheduledFor: string | null
}) {
  const t = useTranslations('settingsPage')
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('tabs.account')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <PasswordChangeSection />
        <Separator />
        <DataExportSection />
        <Separator />
        <AccountDeletionSection scheduledFor={deletionScheduledFor} />
      </CardContent>
    </Card>
  )
}

function PasswordChangeSection() {
  const t = useTranslations('settingsPage')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (newPassword !== confirmPassword) {
      toast.error(t('mismatch'))
      return
    }

    if (newPassword.length < 8) {
      toast.error(t('tooShort'))
      return
    }

    setLoading(true)
    try {
      const result = await updatePassword({ newPassword })
      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success(t('passwordSaved'))
        setNewPassword('')
        setConfirmPassword('')
      }
    } catch {
      toast.error(t('error'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium">{t('password')}</h3>
      <form onSubmit={handleSubmit} className="space-y-3 max-w-sm">
        <Input
          type="password"
          placeholder={t('newPassword')}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          required
          minLength={8}
        />
        <Input
          type="password"
          placeholder={t('confirmPassword')}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          minLength={8}
        />
        <Button type="submit" size="sm" disabled={loading || !newPassword || !confirmPassword}>
          {loading ? t('saving') : t('changePassword')}
        </Button>
      </form>
    </div>
  )
}

function DataExportSection() {
  const t = useTranslations('settingsPage')
  const [loading, setLoading] = useState(false)

  async function handleExport() {
    setLoading(true)
    try {
      const result = await exportUserData()
      if (result.error) {
        toast.error(result.error)
        return
      }

      const blob = new Blob([JSON.stringify(result.data, null, 2)], {
        type: 'application/json',
      })
      const url = URL.createObjectURL(blob)
      const date = new Date().toISOString().split('T')[0]
      const a = document.createElement('a')
      a.href = url
      a.download = `blue-connect-export-${date}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)

      toast.success(t('exported'))
    } catch {
      toast.error(t('error'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium">{t('export')}</h3>
      <p className="text-sm text-muted-foreground">
        {t('exportNote')}
      </p>
      <Button variant="outline" size="sm" onClick={handleExport} disabled={loading}>
        {loading ? t('working') : t('exportButton')}
      </Button>
    </div>
  )
}
