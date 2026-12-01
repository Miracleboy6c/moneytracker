import { Loader2 } from 'lucide-react'

export default function Spinner({ className = 'size-5', label = 'Loading' }) {
  return (
    <span role="status" aria-label={label}>
      <Loader2 className={`animate-spin ${className}`} aria-hidden="true" />
    </span>
  )
}

export function FullPageSpinner() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas">
      <div className="flex flex-col items-center gap-3 text-muted">
        <Spinner className="size-8 text-brand-600" />
        <p className="text-sm">Loading MoneyTrack…</p>
      </div>
    </div>
  )
}
