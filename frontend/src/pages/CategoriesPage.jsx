import { useCallback, useEffect, useMemo, useState } from 'react'
import { AlertCircle, Plus, Tags } from 'lucide-react'
import { useToast } from '../hooks/useToast'
import api from '../services/api'
import { firstErrorMessage } from '../utils/errors'
import Button from '../components/common/Button'
import Spinner from '../components/common/Spinner'
import EmptyState from '../components/common/EmptyState'
import ConfirmDialog from '../components/common/ConfirmDialog'
import CategoryCard from '../components/categories/CategoryCard'
import CategoryFormModal from '../components/categories/CategoryFormModal'

export default function CategoriesPage() {
  const toast = useToast()

  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const { data } = await api.get('/categories')
      setCategories(data.data)
    } catch (requestError) {
      setError(firstErrorMessage(requestError, 'Could not load categories.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const grouped = useMemo(
    () => ({
      expense: categories.filter((category) => category.type === 'expense'),
      income: categories.filter((category) => category.type === 'income'),
    }),
    [categories],
  )

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (category) => {
    setEditing(category)
    setFormOpen(true)
  }

  const confirmDelete = async () => {
    if (!deleting) return
    setDeleteBusy(true)

    try {
      await api.delete(`/categories/${deleting.id}`)
      toast.success('Category deleted. Its transactions were kept as Uncategorized.')
      await load()
    } catch (requestError) {
      toast.error(firstErrorMessage(requestError, 'Could not delete the category.'))
    } finally {
      setDeleteBusy(false)
      setDeleting(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink">Categories</h2>
          <p className="mt-1 text-sm text-muted">
            Organize your transactions with custom categories.
          </p>
        </div>

        <Button onClick={openCreate}>
          <Plus className="size-4" aria-hidden="true" />
          New category
        </Button>
      </div>

      {error ? (
        <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
          <AlertCircle className="size-8 text-expense" aria-hidden="true" />
          <p className="text-sm text-muted">{error}</p>
          <Button variant="secondary" onClick={load}>
            Try again
          </Button>
        </div>
      ) : loading ? (
        <div className="flex items-center justify-center gap-2 py-20 text-muted">
          <Spinner className="size-5 text-brand-600" />
          <span className="text-sm">Loading categories…</span>
        </div>
      ) : categories.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Tags}
            title="No categories yet"
            description="Create categories like Food, Transport or Salary to keep things tidy."
            action={
              <Button onClick={openCreate}>
                <Plus className="size-4" aria-hidden="true" />
                Create category
              </Button>
            }
          />
        </div>
      ) : (
        <div className="space-y-6">
          {['expense', 'income'].map((type) => (
            <section key={type} aria-label={`${type} categories`}>
              <div className="mb-3 flex items-center gap-2">
                <h3 className="text-sm font-semibold tracking-wide text-muted uppercase">
                  {type === 'expense' ? 'Expense categories' : 'Income categories'}
                </h3>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-muted">
                  {grouped[type].length}
                </span>
              </div>

              {grouped[type].length === 0 ? (
                <p className="rounded-xl border border-dashed border-line bg-white px-4 py-6 text-center text-sm text-muted">
                  No {type} categories yet.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {grouped[type].map((category) => (
                    <CategoryCard
                      key={category.id}
                      category={category}
                      onEdit={openEdit}
                      onDelete={setDeleting}
                    />
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      )}

      <CategoryFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={load}
        category={editing}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete category?"
        message={
          deleting
            ? `“${deleting.name}” will be deleted. Its ${deleting.transaction_count ?? 0} transaction(s) will be kept and marked as Uncategorized.`
            : ''
        }
        confirmLabel="Delete category"
        loading={deleteBusy}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  )
}
