import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import AuthShell from '../components/layout/AuthShell'
import FormField from '../components/common/FormField'
import Button from '../components/common/Button'
import Spinner from '../components/common/Spinner'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { firstErrorMessage } from '../utils/errors'

const EMPTY_FORM = {
  name: '',
  email: '',
  password: '',
  password_confirmation: '',
}

export default function RegisterPage() {
  const { register } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState(EMPTY_FORM)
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
      await register(form)
      toast.success('Account created — welcome to MoneyTrack!')
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setErrors(error?.response?.data?.errors ?? {})
      toast.error(firstErrorMessage(error, 'Could not create your account.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start tracking your money in under a minute."
      footer={
        <span>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
            Sign in
          </Link>
        </span>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <FormField label="Full name" htmlFor="name" error={errors.name?.[0]}>
          <input
            id="name"
            type="text"
            autoComplete="name"
            className={`input ${errors.name ? 'input-error' : ''}`}
            placeholder="Jane Doe"
            value={form.name}
            onChange={update('name')}
            required
          />
        </FormField>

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

        <FormField
          label="Password"
          htmlFor="password"
          error={errors.password?.[0]}
          hint="At least 8 characters."
        >
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            className={`input ${errors.password ? 'input-error' : ''}`}
            placeholder="••••••••"
            value={form.password}
            onChange={update('password')}
            required
          />
        </FormField>

        <FormField
          label="Confirm password"
          htmlFor="password_confirmation"
          error={errors.password_confirmation?.[0]}
        >
          <input
            id="password_confirmation"
            type="password"
            autoComplete="new-password"
            className="input"
            placeholder="••••••••"
            value={form.password_confirmation}
            onChange={update('password_confirmation')}
            required
          />
        </FormField>

        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting ? <Spinner className="size-4" /> : <UserPlus className="size-4" />}
          {submitting ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </AuthShell>
  )
}
