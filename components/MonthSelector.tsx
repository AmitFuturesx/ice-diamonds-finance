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
        background: 'var(--surface2)',
        border: '1.5px solid var(--border2)',
        color: 'var(--text)',
        borderRadius: '8px',
        padding: '6px 12px',
        fontSize: '14px',
        fontWeight: '600',
        width: 'auto',
        minWidth: '140px',
        cursor: 'pointer',
      }}
    >
      {months.map((m) => (
        <option key={m.id} value={m.id}>{m.name}</option>
      ))}
    </select>
  )
}
