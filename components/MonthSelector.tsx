'use client'

import { useMonth } from '@/lib/month-context'

export default function MonthSelector() {
  const { months, selectedMonth, setSelectedMonth } = useMonth()

  return (
    <select
      value={selectedMonth?.id ?? ''}
      onChange={(e) => {
        const m = months.find((x) => x.id === e.target.value)
        if (m) setSelectedMonth(m)
      }}
      style={{
        background: '#1a1a1a',
        border: '1px solid #2a2a2a',
        color: '#f0f0f0',
        borderRadius: '8px',
        padding: '6px 12px',
        fontSize: '14px',
        width: 'auto',
        minWidth: '140px',
      }}
    >
      {months.map((m) => (
        <option key={m.id} value={m.id}>
          {m.name}
        </option>
      ))}
    </select>
  )
}
