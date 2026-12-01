import { Wallet } from 'lucide-react'

const CURRENT_YEAR = new Date().getFullYear()

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel (desktop only) */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-brand-700 p-10 text-white lg:flex">
        <div
          className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-brand-500/40 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-white/15">
            <Wallet className="size-5" aria-hidden="true" />
          </div>
          <span className="text-lg font-bold">MoneyTrack</span>
        </div>

        <div className="relative max-w-sm">
          <h2 className="text-3xl font-bold leading-tight">
            Know where your money goes.
          </h2>
          <p className="mt-3 text-sm text-brand-100">
            Record income and expenses, organize them by category, and watch your balance
            update in real time.
          </p>
          <ul className="mt-6 space-y-2 text-sm text-brand-100">
            <li>• Clear income / expense dashboard</li>
            <li>• Monthly trends and category breakdowns</li>
            <li>• Secure, private, per-user data</li>
          </ul>
        </div>

        <p className="relative text-xs text-brand-200">
          © {CURRENT_YEAR} MoneyTrack · Portfolio project
        </p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center bg-canvas px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex size-10 items-center justify-center rounded-xl bg-brand-600 text-white">
              <Wallet className="size-5" aria-hidden="true" />
            </div>
            <span className="text-lg font-bold text-ink">MoneyTrack</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-ink">{title}</h1>
          {subtitle && <p className="mt-1.5 text-sm text-muted">{subtitle}</p>}

          <div className="mt-8">{children}</div>

          {footer && <div className="mt-6 text-sm text-muted">{footer}</div>}
        </div>
      </div>
    </div>
  )
}
