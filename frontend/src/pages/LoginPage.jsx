import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import AuthShell from '../components/layout/AuthShell'
import FormField from '../components/common/FormField'
import Button from '../components/common/Button'
import Spinner from '../components/common/Spinner'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { firstErrorMessage } from '../utils/errors'

export default function LoginPage() {
  const { login } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setErrors({})

    try {
      await login(form.email, form.password)
      toast.success('Welcome back!')
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setErrors(error?.response?.data?.errors ?? {})
      toast.error(firstErrorMessage(error, 'Invalid email or password.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      title="Sign in"
      subtitle="Welcome back. Enter your details to continue."
      footer={
        <span>
          New to MoneyTrack?{' '}
          <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">
            Create an account
          </Link>
        </span>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <FormField label="Email" htmlFor="email" error={errors.email?.[0]}>
          <input
            id="email"
            type="email"
            autoComplete="email"
            className={`input ${errors.email ? 'input-error' : ''}`}
            placeholder="you@example.com"
            value={form.email}
            onChange={update('email')}
            required
          />
        </FormField>

        <FormField label="Password" htmlFor="password" error={errors.password?.[0]}>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            className={`input ${errors.password ? 'input-error' : ''}`}
            placeholder="••••••••"
            value={form.password}
            onChange={update('password')}
            required
          />
        </FormField>

        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting ? <Spinner className="size-4" /> : <ArrowRight className="size-4" />}
          {submitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      <div className="mt-6 rounded-xl border border-line bg-white px-4 py-3 text-xs text-muted">
        <p className="font-semibold text-ink">Demo account</p>
        <p className="mt-1">
          demo@moneytrack.test · password: <span className="font-mono">password</span>
        </p>
      </div>
    </AuthShell>
  )
}
