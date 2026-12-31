import { AuthShell } from '@/components/auth/auth-shell'
import { SignupForm } from '@/components/auth/signup-form'

export default function SignupPage() {
  return (
    <AuthShell panel="panelSignup">
      <SignupForm />
    </AuthShell>
  )
}
