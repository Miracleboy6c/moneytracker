import { Pencil, Trash2 } from 'lucide-react'
import { CategoryIcon } from '../../utils/icons'

export default function CategoryCard({ category, onEdit, onDelete }) {
  const count = category.transaction_count ?? 0

  return (
    <div className="card flex items-center gap-3 p-4">
      <span
        className="flex size-11 shrink-0 items-center justify-center rounded-xl text-white"
        style={{ backgroundColor: category.color || '#94a3b8' }}
      >
        <CategoryIcon name={category.icon} className="size-5" aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink">{category.name}</p>
        <p className="text-xs text-muted">
          {count} {count === 1 ? 'transaction' : 'transactions'}
        </p>
      </div>

      <div className="flex shrink-0 gap-1">
        <button
          type="button"
          onClick={() => onEdit(category)}
          className="rounded-lg p-2 text-muted transition hover:bg-brand-50 hover:text-brand-700"
          aria-label={`Edit ${category.name}`}
        >
          <Pencil className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(category)}
          className="rounded-lg p-2 text-muted transition hover:bg-expense-soft hover:text-expense"
          aria-label={`Delete ${category.name}`}
        >
          <Trash2 className="size-4" />
        </button>
      </div>
    </div>
  )
}
