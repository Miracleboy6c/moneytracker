import { useEffect, useState } from 'react'
import Modal from '../common/Modal'
import Button from '../common/Button'
import FormField from '../common/FormField'
import Spinner from '../common/Spinner'
import api from '../../services/api'
import { useToast } from '../../hooks/useToast'
import { firstErrorMessage, validationErrors } from '../../utils/errors'
import { CategoryIcon, COLOR_OPTIONS, ICON_NAMES } from '../../utils/icons'

const emptyForm = () => ({
  name: '',
  type: 'expense',
  color: COLOR_OPTIONS[0],
  icon: 'tag',
})

export default function CategoryFormModal({ open, onClose, onSaved, category }) {
  const toast = useToast()
  const editing = Boolean(category)

  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return

    if (category) {
      setForm({
        name: category.name,
        type: category.type,
        color: category.color ?? COLOR_OPTIONS[0],
        icon: category.icon ?? 'tag',
      })
    } else {
      setForm(emptyForm())
    }

    setErrors({})
  }, [open, category])

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setErrors({})

    try {
      if (editing) {
        await api.put(`/categories/${category.id}`, form)
        toast.success('Category updated.')
      } else {
        await api.post('/categories', form)
        toast.success('Category created.')
      }

      onSaved()
      onClose()
    } catch (error) {
      setErrors(validationErrors(error))
      toast.error(firstErrorMessage(error, 'Could not save the category.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit category' : 'New category'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="category-form" disabled={saving}>
            {saving && <Spinner className="size-4" />}
            {editing ? 'Save changes' : 'Create category'}
          </Button>
        </>
      }
    >
      <form id="category-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Live preview */}
        <div className="flex items-center gap-3 rounded-xl border border-line bg-canvas px-4 py-3">
          <span
            className="flex size-10 items-center justify-center rounded-xl text-white"
            style={{ backgroundColor: form.color }}
          >
            <CategoryIcon name={form.icon} className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-ink">{form.name || 'Category name'}</p>
            <p className="text-xs capitalize text-muted">{form.type}</p>
          </div>
        </div>

        <FormField label="Name" htmlFor="category-name" error={errors.name?.[0]}>
          <input
            id="category-name"
            type="text"
            className={`input ${errors.name ? 'input-error' : ''}`}
            placeholder="e.g. Groceries"
            value={form.name}
            onChange={update('name')}
            maxLength={100}
            required
          />
        </FormField>

        <div>
          <span className="label">Type</span>
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-canvas p-1">
            {['expense', 'income'].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setForm((current) => ({ ...current, type }))}
                aria-pressed={form.type === type}
                className={`rounded-lg px-3 py-2 text-sm font-semibold capitalize transition ${
                  form.type === type
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
          {errors.type?.[0] && <p className="field-error">{errors.type[0]}</p>}
        </div>

        <div>
          <span className="label">Color</span>
          <div className="flex flex-wrap items-center gap-2">
            {COLOR_OPTIONS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setForm((current) => ({ ...current, color }))}
                className={`size-8 rounded-full ring-offset-2 transition ${
                  form.color === color ? 'ring-2 ring-ink' : 'ring-1 ring-line'
                }`}
                style={{ backgroundColor: color }}
                aria-label={`Use color ${color}`}
                aria-pressed={form.color === color}
              />
            ))}
            <label className="ml-1 cursor-pointer text-xs font-medium text-muted hover:text-ink">
              Custom
              <input
                type="color"
                className="sr-only"
                value={form.color}
                onChange={update('color')}
              />
            </label>
          </div>
          {errors.color?.[0] && <p className="field-error">{errors.color[0]}</p>}
        </div>

        <div>
          <span className="label">Icon</span>
          <div className="grid grid-cols-7 gap-2">
            {ICON_NAMES.map((icon) => (
              <button
                key={icon}
                type="button"
                onClick={() => setForm((current) => ({ ...current, icon }))}
                className={`flex aspect-square items-center justify-center rounded-lg border transition ${
                  form.icon === icon
                    ? 'border-brand-600 bg-brand-50 text-brand-700'
                    : 'border-line bg-white text-muted hover:bg-slate-50'
                }`}
                aria-label={`Use ${icon} icon`}
                aria-pressed={form.icon === icon}
              >
                <CategoryIcon name={icon} className="size-5" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      </form>
    </Modal>
  )
}
