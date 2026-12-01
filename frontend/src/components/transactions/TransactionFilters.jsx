import { Search, X } from 'lucide-react'

export default function TransactionFilters({
  search,
  onSearchChange,
  filters,
  onFilterChange,
  categories,
  onClear,
  hasActiveFilters,
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-end">
      <div className="flex-1">
        <label htmlFor="search" className="label">
          Search
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            id="search"
            type="search"
            className="input pl-9"
            placeholder="Search descriptions…"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:w-auto">
        <div>
          <label htmlFor="filter-type" className="label">
            Type
          </label>
          <select
            id="filter-type"
            className="input"
            value={filters.type}
            onChange={(event) => onFilterChange('type', event.target.value)}
          >
            <option value="">All</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-category" className="label">
            Category
          </label>
          <select
            id="filter-category"
            className="input"
            value={filters.category_id}
            onChange={(event) => onFilterChange('category_id', event.target.value)}
          >
            <option value="">All</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-start" className="label">
            From
          </label>
          <input
            id="filter-start"
            type="date"
            className="input"
            value={filters.start_date}
            onChange={(event) => onFilterChange('start_date', event.target.value)}
          />
        </div>

        <div>
          <label htmlFor="filter-end" className="label">
            To
          </label>
          <input
            id="filter-end"
            type="date"
            className="input"
            value={filters.end_date}
            onChange={(event) => onFilterChange('end_date', event.target.value)}
          />
        </div>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1 self-end rounded-lg px-3 py-2.5 text-xs font-semibold text-muted transition hover:bg-slate-100 hover:text-ink lg:self-auto"
        >
          <X className="size-4" aria-hidden="true" />
          Clear
        </button>
      )}
    </div>
  )
}
