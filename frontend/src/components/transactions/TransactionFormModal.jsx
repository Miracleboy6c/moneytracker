import { useEffect, useState } from 'react'
import Modal from '../common/Modal'
import Button from '../common/Button'
import FormField from '../common/FormField'
import Spinner from '../common/Spinner'
import api from '../../services/api'
import { useToast } from '../../hooks/useToast'
import { firstErrorMessage, validationErrors } from '../../utils/errors'
import { todayInputValue } from '../../utils/format'

const emptyForm = () => ({
  type: 'expense',
  amount: '',
  category_id: '',
  description: '',
  transaction_date: todayInputValue(),
})

export default function TransactionFormModal({
  open,
  onClose,
  onSaved,
  categories,
  transaction,
}) {
  const toast = useToast()
  const editing = Boolean(transaction)

  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  // Fill the form whenever the modal opens (or a different row is edited).
  useEffect(() => {
    if (!open) return

    if (transaction) {
      setForm({
        type: transaction.type,
        amount: String(transaction.amount),
        category_id: transaction.category_id ? String(transaction.category_id) : '',
        description: transaction.description ?? '',
        transaction_date: transaction.transaction_date,
      })
    } else {
      setForm(emptyForm())
    }

    setErrors({})
  }, [open, transaction])

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
  }

  const selectType = (type) => {
    setForm((current) => ({
      ...current,
      type,
      // Clear a category that no longer matches the chosen type.
      category_id:
        categories.find((category) => String(category.id) === current.category_id)?.type === type
          ? current.category_id
          : '',
    }))
  }

  const categoryOptions = categories.filter((category) => category.type === form.type)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setErrors({})

    const payload = {
      type: form.type,
      amount: form.amount,
      category_id: form.category_id === '' ? null : Number(form.category_id),
      description: form.description.trim() === '' ? null : form.description,
      transaction_date: form.transaction_date,
    }

    try {
      if (editing) {
        await api.put(`/transactions/${transaction.id}`, payload)
        toast.success('Transaction updated.')
      } else {
        await api.post('/transactions', payload)
        toast.success('Transaction added.')
      }

      onSaved()
      onClose()
    } catch (error) {
      setErrors(validationErrors(error))
      toast.error(firstErrorMessage(error, 'Could not save the transaction.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit transaction' : 'Add transaction'}
      description={editing ? 'Update the details below.' : 'Record a new income or expense.'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="transaction-form" disabled={saving}>
            {saving && <Spinner className="size-4" />}
            {editing ? 'Save changes' : 'Add transaction'}
          </Button>
        </>
      }
    >
      <form id="transaction-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Type toggle */}
        <div>
          <span className="label">Type</span>
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-canvas p-1">
            {['expense', 'income'].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => selectType(type)}
                aria-pressed={form.type === type}
                className={`rounded-lg px-3 py-2 text-sm font-semibold capitalize transition ${
                  form.type === type
                    ? type === 'income'
                      ? 'bg-income text-white shadow-sm'
                      : 'bg-expense text-white shadow-sm'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Amount" htmlFor="amount" error={errors.amount?.[0]}>
            <input
              id="amount"
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              className={`input ${errors.amount ? 'input-error' : ''}`}
              placeholder="0.00"
              value={form.amount}
              onChange={update('amount')}
              required
            />
          </FormField>

          <FormField label="Date" htmlFor="transaction_date" error={errors.transaction_date?.[0]}>
            <input
              id="transaction_date"
              type="date"
              className={`input ${errors.transaction_date ? 'input-error' : ''}`}
              value={form.transaction_date}
              onChange={update('transaction_date')}
              required
            />
          </FormField>
        </div>

        <FormField
          label="Category"
          htmlFor="category_id"
          error={errors.category_id?.[0]}
          hint="Optional — leave empty to mark it uncategorized."
        >
          <select
            id="category_id"
            className={`input ${errors.category_id ? 'input-error' : ''}`}
            value={form.category_id}
            onChange={update('category_id')}
          >
            <option value="">Uncategorized</option>
            {categoryOptions.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Description" htmlFor="description" error={errors.description?.[0]}>
          <textarea
            id="description"
            rows={2}
            className={`input resize-none ${errors.description ? 'input-error' : ''}`}
            placeholder="What was this for?"
            value={form.description}
            onChange={update('description')}
          />
        </FormField>
      </form>
    </Modal>
  )
}
