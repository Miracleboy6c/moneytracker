import { ChevronLeft, ChevronRight } from 'lucide-react'

/**
 * Renders the pagination meta returned by Laravel:
 * { current_page, last_page, from, to, total }
 */
export default function Pagination({ meta, onPageChange }) {
  if (!meta || meta.total === 0) return null

  const { current_page: current, last_page: last, from, to, total } = meta
  const canPrev = current > 1
  const canNext = current < last

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-line px-4 py-3 sm:flex-row">
      <p className="text-xs text-muted">
        Showing <span className="font-semibold text-ink">{from}</span>–
        <span className="font-semibold text-ink">{to}</span> of{' '}
        <span className="font-semibold text-ink">{total}</span> transactions
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(current - 1)}
          disabled={!canPrev}
          className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ChevronLeft className="size-4" />
          Prev
        </button>

        <span className="px-1 text-xs font-medium text-muted">
          Page {current} of {last}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(current + 1)}
          disabled={!canNext}
          className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Next
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  )
}
