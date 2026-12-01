import { useState } from 'react'
import { Save } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import FormField from '../components/common/FormField'
import Button from '../components/common/Button'
import Spinner from '../components/common/Spinner'
import { firstErrorMessage, validationErrors } from '../utils/errors'

const CURRENCIES = [
  { code: 'USD', label: 'US Dollar', hint: 'Displayed as $1,234.56' },
  { code: 'KHR', label: 'Cambodian Riel', hint: 'Displayed as 1,234 ៛' },
]

export default function SettingsPage() {
  const { user, updateProfile } = useAuth()
  const toast = useToast()

  const [form, setForm] = useState({
    name: user?.name ?? '',
    currency: user?.currency ?? 'USD',
    password: '',
    password_confirmation: '',
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setErrors({})

    const payload = { name: form.name, currency: form.currency }
    if (form.password) {
      payload.password = form.password
      payload.password_confirmation = form.password_confirmation
    }

    try {
      await updateProfile(payload)
      setForm((current) => ({ ...current, password: '', password_confirmation: '' }))
      toast.success('Settings saved.')
    } catch (error) {
      setErrors(validationErrors(error))
      toast.error(firstErrorMessage(error, 'Could not save your settings.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-ink">Settings</h2>
        <p className="mt-1 text-sm text-muted">Manage your profile and preferences.</p>
      </div>

      <form onSubmit={handleSubmit} className="card card-pad space-y-5" noValidate>
        <FormField label="Email" htmlFor="email">
          <input id="email" type="email" className="input bg-slate-50" value={user?.email ?? ''} disabled />
        </FormField>

        <FormField label="Full name" htmlFor="name" error={errors.name?.[0]}>
          <input
            id="name"
            type="text"
            className={`input ${errors.name ? 'input-error' : ''}`}
            value={form.name}
            onChange={update('name')}
            required
          />
        </FormField>

        <fieldset>
          <legend className="label">Currency</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {CURRENCIES.map((currency) => (
              <label
                key={currency.code}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                  form.currency === currency.code
                    ? 'border-brand-600 bg-brand-50'
                    : 'border-line bg-white hover:border-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="currency"
                  value={currency.code}
                  checked={form.currency === currency.code}
                  onChange={update('currency')}
                  className="mt-1"
                />
                <span>
                  <span className="block text-sm font-semibold text-ink">{currency.label}</span>
                  <span className="block text-xs text-muted">{currency.hint}</span>
                </span>
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">
            This changes how amounts are displayed and entered. It does not convert existing values.
          </p>
        </fieldset>

        <div className="border-t border-line pt-5">
          <h3 className="text-sm font-semibold text-ink">Change password</h3>
          <p className="mb-3 text-xs text-muted">Leave blank to keep your current password.</p>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="New password" htmlFor="password" error={errors.password?.[0]}>
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                className={`input ${errors.password ? 'input-error' : ''}`}
                value={form.password}
                onChange={update('password')}
                placeholder="••••••••"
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
                value={form.password_confirmation}
                onChange={update('password_confirmation')}
                placeholder="••••••••"
              />
            </FormField>
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            {saving ? <Spinner className="size-4" /> : <Save className="size-4" />}
            {saving ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      </form>
    </div>
  )
}
