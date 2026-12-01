import { TrendingDown, TrendingUp, Wallet } from 'lucide-react'
import StatCard from '../common/StatCard'
import { formatMoney } from '../../utils/format'

export default function SummaryCards({ data, currency }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <StatCard
        label="Total income"
        value={formatMoney(data.total_income, currency)}
        icon={TrendingUp}
        tone="income"
        helper="All income recorded"
      />
      <StatCard
        label="Total expenses"
        value={formatMoney(data.total_expense, currency)}
        icon={TrendingDown}
        tone="expense"
        helper="All expenses recorded"
      />
      <StatCard
        label="Current balance"
        value={formatMoney(data.balance, currency)}
        icon={Wallet}
        tone="brand"
        helper="Income − expenses"
      />
    </div>
  )
}
