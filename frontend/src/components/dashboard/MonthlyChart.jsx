import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js'
import { Bar } from 'react-chartjs-2'
import { formatMoney } from '../../utils/format'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend)

export default function MonthlyChart({ monthly, currency }) {
  const labels = monthly.map((month) => month.label)

  const data = {
    labels,
    datasets: [
      {
        label: 'Income',
        data: monthly.map((month) => month.income),
        backgroundColor: '#16a34a',
        borderRadius: 6,
        maxBarThickness: 26,
      },
      {
        label: 'Expenses',
        data: monthly.map((month) => month.expense),
        backgroundColor: '#dc2626',
        borderRadius: 6,
        maxBarThickness: 26,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { usePointStyle: true, boxWidth: 8, padding: 16, font: { size: 12 } },
      },
      tooltip: {
        callbacks: {
          label: (context) => ` ${context.dataset.label}: ${formatMoney(context.parsed.y, currency)}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#64748b', font: { size: 11 } },
      },
      y: {
        beginAtZero: true,
        grid: { color: '#e2e8f0' },
        ticks: {
          color: '#64748b',
          font: { size: 11 },
          callback: (value) =>
            currency === 'KHR'
              ? new Intl.NumberFormat('en-US', { notation: 'compact' }).format(value)
              : `$${new Intl.NumberFormat('en-US', { notation: 'compact' }).format(value)}`,
        },
      },
    },
  }

  return (
    <div className="h-64">
      <Bar data={data} options={options} />
    </div>
  )
}
