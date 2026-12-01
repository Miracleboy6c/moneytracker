import { ArcElement, Chart as ChartJS, Legend, Tooltip } from 'chart.js'
import { Doughnut } from 'react-chartjs-2'
import { PieChart } from 'lucide-react'
import EmptyState from '../common/EmptyState'
import { formatMoney } from '../../utils/format'

ChartJS.register(ArcElement, Tooltip, Legend)

export default function CategoryChart({ categories, currency }) {
  if (!categories || categories.length === 0) {
    return (
      <EmptyState
        icon={PieChart}
        title="No expenses yet"
        description="Add an expense to see how your spending is distributed."
      />
    )
  }

  const data = {
    labels: categories.map((category) => category.name),
    datasets: [
      {
        data: categories.map((category) => Number(category.total)),
        backgroundColor: categories.map((category) => category.color || '#94a3b8'),
        borderColor: '#ffffff',
        borderWidth: 2,
        hoverOffset: 6,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '62%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: { usePointStyle: true, boxWidth: 8, padding: 12, font: { size: 11 } },
      },
      tooltip: {
        callbacks: {
          label: (context) =>
            ` ${context.label}: ${formatMoney(context.parsed, currency)}`,
        },
      },
    },
  }

  return (
    <div className="h-64">
      <Doughnut data={data} options={options} />
    </div>
  )
}
