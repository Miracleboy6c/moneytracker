import { Pencil, Trash2 } from 'lucide-react'
import { formatAmount, formatDate } from '../../utils/format'
import { CategoryIcon } from '../../utils/icons'

export default function TransactionsTable({ transactions, currency, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-line">
        <thead className="bg-canvas">
          <tr>
            <th className="table-th">Date</th>
            <th className="table-th">Category</th>
            <th className="table-th">Description</th>
            <th className="table-th">Type</th>
            <th className="table-th text-right">Amount</th>
            <th className="table-th text-right">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-line bg-white">
          {transactions.map((transaction) => {
            const isIncome = transaction.type === 'income'

            return (
              <tr key={transaction.id} className="hover:bg-canvas/60">
                <td className="table-td whitespace-nowrap text-muted">
                  {formatDate(transaction.transaction_date)}
                </td>

                <td className="table-td whitespace-nowrap">
                  <span className="inline-flex items-center gap-2">
                    <span
                      className="flex size-7 items-center justify-center rounded-lg text-white"
                      style={{ backgroundColor: transaction.category?.color || '#94a3b8' }}
                    >
                      <CategoryIcon
                        name={transaction.category?.icon}
                        className="size-3.5"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="font-medium text-ink">
                      {transaction.category?.name ?? 'Uncategorized'}
                    </span>
                  </span>
                </td>

                <td className="table-td max-w-[220px] truncate text-muted">
                  {transaction.description || '—'}
                </td>

                <td className="table-td">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                      isIncome
                        ? 'bg-income-soft text-income'
                        : 'bg-expense-soft text-expense'
                    }`}
                  >
                    {transaction.type}
                  </span>
                </td>

                <td
                  className={`table-td whitespace-nowrap text-right font-semibold ${
                    isIncome ? 'text-income' : 'text-expense'
                  }`}
                >
                  {isIncome ? '+' : '−'}
                  {formatAmount(transaction.amount, currency)}
                </td>

                <td className="table-td">
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(transaction)}
                      className="rounded-lg p-2 text-muted transition hover:bg-brand-50 hover:text-brand-700"
                      aria-label={`Edit transaction ${transaction.description ?? transaction.id}`}
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(transaction)}
                      className="rounded-lg p-2 text-muted transition hover:bg-expense-soft hover:text-expense"
                      aria-label={`Delete transaction ${transaction.description ?? transaction.id}`}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
