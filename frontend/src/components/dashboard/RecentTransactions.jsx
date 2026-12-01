import { Link } from 'react-router-dom'
import { ArrowUpRight, Receipt } from 'lucide-react'
import EmptyState from '../common/EmptyState'
import { formatAmount, formatDate } from '../../utils/format'
import { CategoryIcon } from '../../utils/icons'

export default function RecentTransactions({ transactions, currency }) {
  if (!transactions || transactions.length === 0) {
    return (
      <EmptyState
        icon={Receipt}
        title="No transactions yet"
        description="Your latest transactions will appear here once you add some."
      />
    )
  }

  return (
    <ul className="divide-y divide-line">
      {transactions.map((transaction) => {
        const isIncome = transaction.type === 'income'

        return (
          <li key={transaction.id} className="flex items-center gap-3 px-4 py-3">
            <span
              className="flex size-9 shrink-0 items-center justify-center rounded-lg text-white"
              style={{ backgroundColor: transaction.category?.color || '#94a3b8' }}
            >
              <CategoryIcon
                name={transaction.category?.icon}
                className="size-4"
                aria-hidden="true"
              />
            </span>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink">
                {transaction.description || transaction.category?.name || 'Transaction'}
              </p>
              <p className="truncate text-xs text-muted">
                {transaction.category?.name ?? 'Uncategorized'} ·{' '}
                {formatDate(transaction.transaction_date)}
              </p>
            </div>

            <span
              className={`shrink-0 text-sm font-semibold ${
                isIncome ? 'text-income' : 'text-expense'
              }`}
            >
              {isIncome ? '+' : '−'}
              {formatAmount(transaction.amount, currency)}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

export function RecentTransactionsLink() {
  return (
    <Link
      to="/transactions"
      className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
    >
      View all
      <ArrowUpRight className="size-3.5" aria-hidden="true" />
    </Link>
  )
}
