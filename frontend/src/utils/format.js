/**
 * Money formatting. Amounts arrive from the API as decimal strings
 * (e.g. "42.50"). We convert to a number only for display.
 */
export function formatMoney(value, currency = 'USD') {
  const amount = Number(value || 0)

  if (currency === 'KHR') {
    // Riel has no commonly used minor unit.
    return `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(amount)} ៛`
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

/** Always a positive amount (used for lists where the sign is shown separately). */
export function formatAmount(value, currency = 'USD') {
  return formatMoney(Math.abs(Number(value || 0)), currency)
}

/** "2026-12-01" -> "Dec 1, 2026" (timezone-safe: parsed as a local date). */
export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(`${value}T00:00:00`)
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

/** Today's date as "YYYY-MM-DD" in the user's local timezone. */
export function todayInputValue() {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}
