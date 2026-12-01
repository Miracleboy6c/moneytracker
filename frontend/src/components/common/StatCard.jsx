const TONES = {
  income: { wrap: 'bg-income-soft text-income', value: 'text-ink' },
  expense: { wrap: 'bg-expense-soft text-expense', value: 'text-ink' },
  brand: { wrap: 'bg-brand-50 text-brand-600', value: 'text-ink' },
}

export default function StatCard({ label, value, icon: Icon, tone = 'brand', helper }) {
  const styles = TONES[tone] ?? TONES.brand

  return (
    <div className="card card-pad">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted">{label}</p>
          <p className={`mt-2 truncate text-2xl font-bold tracking-tight ${styles.value}`}>
            {value}
          </p>
          {helper && <p className="mt-1 text-xs text-muted">{helper}</p>}
        </div>

        {Icon && (
          <div className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${styles.wrap}`}>
            <Icon className="size-5" aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  )
}
