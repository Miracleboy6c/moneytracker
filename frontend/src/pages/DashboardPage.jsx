import { useCallback, useEffect, useState } from 'react'
import { AlertCircle, Plus } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import api from '../services/api'
import { firstErrorMessage } from '../utils/errors'
import Button from '../components/common/Button'
import Spinner from '../components/common/Spinner'
import SummaryCards from '../components/dashboard/SummaryCards'
import MonthlyChart from '../components/dashboard/MonthlyChart'
import CategoryChart from '../components/dashboard/CategoryChart'
import RecentTransactions, {
  RecentTransactionsLink,
} from '../components/dashboard/RecentTransactions'
import TransactionFormModal from '../components/transactions/TransactionFormModal'

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-label="Loading dashboard">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((key) => (
          <div key={key} className="card card-pad">
            <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
            <div className="mt-3 h-7 w-32 animate-pulse rounded bg-slate-200" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card card-pad h-80 animate-pulse bg-slate-100 lg:col-span-2" />
        <div className="card card-pad h-80 animate-pulse bg-slate-100" />
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const currency = user?.currency ?? 'USD'

  const [data, setData] = useState(null)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [formOpen, setFormOpen] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const { data: dashboard } = await api.get('/dashboard')
      setData(dashboard)
    } catch (requestError) {
      setError(firstErrorMessage(requestError, 'Could not load your dashboard.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  // Categories are only needed when the "add transaction" form is opened,
  // so we load them lazily instead of on every dashboard visit.
  useEffect(() => {
    if (!formOpen || categories.length > 0) return

    api
      .get('/categories')
      .then(({ data }) => setCategories(data.data))
      .catch(() => setCategories([]))
  }, [formOpen, categories.length])

  if (loading) {
    return <DashboardSkeleton />
  }

  if (error) {
    return (
      <div className="card card-pad flex flex-col items-center gap-4 py-16 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-expense-soft text-expense">
          <AlertCircle className="size-6" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-ink">Something went wrong</h2>
          <p className="mt-1 text-sm text-muted">{error}</p>
        </div>
        <Button variant="secondary" onClick={load}>
          <Spinner className="size-4" label="Retry" />
          Try again
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </h2>
          <p className="mt-1 text-sm text-muted">Here is your financial overview.</p>
        </div>

        <Button onClick={() => setFormOpen(true)}>
          <Plus className="size-4" aria-hidden="true" />
          Add transaction
        </Button>
      </div>

      <SummaryCards data={data} currency={currency} />

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="card card-pad lg:col-span-2" aria-label="Income vs expenses chart">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-ink">Income vs expenses</h3>
            <p className="text-xs text-muted">Last 6 months</p>
          </div>
          <MonthlyChart monthly={data.monthly} currency={currency} />
        </section>

        <section className="card card-pad" aria-label="Spending by category chart">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-ink">Spending by category</h3>
            <p className="text-xs text-muted">All-time expenses</p>
          </div>
          <CategoryChart categories={data.expense_by_category} currency={currency} />
        </section>
      </div>

      <section className="card overflow-hidden" aria-label="Recent transactions">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h3 className="text-base font-semibold text-ink">Recent transactions</h3>
          <RecentTransactionsLink />
        </div>
        <RecentTransactions transactions={data.recent_transactions} currency={currency} />
      </section>

      <TransactionFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={load}
        categories={categories}
      />
    </div>
  )
}
