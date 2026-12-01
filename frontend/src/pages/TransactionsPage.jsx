import { useCallback, useEffect, useState } from 'react'
import { AlertCircle, Plus, Receipt } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import api from '../services/api'
import { firstErrorMessage } from '../utils/errors'
import Button from '../components/common/Button'
import Spinner from '../components/common/Spinner'
import EmptyState from '../components/common/EmptyState'
import Pagination from '../components/common/Pagination'
import ConfirmDialog from '../components/common/ConfirmDialog'
import TransactionFilters from '../components/transactions/TransactionFilters'
import TransactionsTable from '../components/transactions/TransactionsTable'
import TransactionFormModal from '../components/transactions/TransactionFormModal'

const EMPTY_FILTERS = {
  type: '',
  category_id: '',
  start_date: '',
  end_date: '',
  search: '',
}

export default function TransactionsPage() {
  const { user } = useAuth()
  const toast = useToast()
  const currency = user?.currency ?? 'USD'

  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [page, setPage] = useState(1)

  const [transactions, setTransactions] = useState([])
  const [meta, setMeta] = useState(null)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  // Debounce the search box so we don't fire a request per keystroke.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setFilters((current) => ({ ...current, search }))
      setPage(1)
    }, 350)

    return () => window.clearTimeout(timer)
  }, [search])

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const params = { page, per_page: 10 }
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== '' && value !== null) params[key] = value
      })

      const { data } = await api.get('/transactions', { params })
      setTransactions(data.data)
      setMeta(data.meta)
    } catch (requestError) {
      setError(firstErrorMessage(requestError, 'Could not load transactions.'))
    } finally {
      setLoading(false)
    }
  }, [page, filters])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    api
      .get('/categories')
      .then((response) => setCategories(response.data.data))
      .catch(() => setCategories([]))
  }, [])

  const changeFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }))
    setPage(1)
  }

  const clearFilters = () => {
    setSearch('')
    setFilters(EMPTY_FILTERS)
    setPage(1)
  }

  const hasActiveFilters =
    filters.type !== '' ||
    filters.category_id !== '' ||
    filters.start_date !== '' ||
    filters.end_date !== '' ||
    filters.search !== ''

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (transaction) => {
    setEditing(transaction)
    setFormOpen(true)
  }

  const confirmDelete = async () => {
    if (!deleting) return
    setDeleteBusy(true)

    try {
      await api.delete(`/transactions/${deleting.id}`)
      toast.success('Transaction deleted.')

      // If we just emptied the last page, step back one page.
      if (transactions.length === 1 && page > 1) {
        setPage((current) => current - 1)
      } else {
        await load()
      }
    } catch (requestError) {
      toast.error(firstErrorMessage(requestError, 'Could not delete the transaction.'))
    } finally {
      setDeleteBusy(false)
      setDeleting(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink">Transactions</h2>
          <p className="mt-1 text-sm text-muted">Every income and expense you have recorded.</p>
        </div>

        <Button onClick={openCreate}>
          <Plus className="size-4" aria-hidden="true" />
          Add transaction
        </Button>
      </div>

      <div className="card overflow-hidden">
        <TransactionFilters
          search={search}
          onSearchChange={setSearch}
          filters={filters}
          onFilterChange={changeFilter}
          categories={categories}
          onClear={clearFilters}
          hasActiveFilters={hasActiveFilters}
        />

        {error ? (
          <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <AlertCircle className="size-8 text-expense" aria-hidden="true" />
            <p className="text-sm text-muted">{error}</p>
            <Button variant="secondary" onClick={load}>
              Try again
            </Button>
          </div>
        ) : loading ? (
          <div className="flex items-center justify-center gap-2 px-6 py-20 text-muted">
            <Spinner className="size-5 text-brand-600" />
            <span className="text-sm">Loading transactions…</span>
          </div>
        ) : transactions.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title={hasActiveFilters ? 'No matching transactions' : 'No transactions yet'}
            description={
              hasActiveFilters
                ? 'Try widening your filters or clearing the search.'
                : 'Add your first income or expense to get started.'
            }
            action={
              hasActiveFilters ? (
                <Button variant="secondary" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : (
                <Button onClick={openCreate}>
                  <Plus className="size-4" aria-hidden="true" />
                  Add transaction
                </Button>
              )
            }
          />
        ) : (
          <>
            <TransactionsTable
              transactions={transactions}
              currency={currency}
              onEdit={openEdit}
              onDelete={setDeleting}
            />
            <Pagination meta={meta} onPageChange={setPage} />
          </>
        )}
      </div>

      <TransactionFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={load}
        categories={categories}
        transaction={editing}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete transaction?"
        message={
          deleting
            ? `“${deleting.description || 'This transaction'}” will be permanently removed. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        loading={deleteBusy}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  )
}
