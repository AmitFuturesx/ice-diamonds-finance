'use client'

import type { PaymentStatus } from '@/lib/supabase'

const STATUS_CYCLE: PaymentStatus[] = ['שולם', 'שולם חלקית', 'לא שולם']

const STATUS_STYLE: Record<PaymentStatus, { bg: string; color: string }> = {
  'שולם': { bg: 'rgba(34,197,94,0.15)', color: '#22c55e' },
  'שולם חלקית': { bg: 'rgba(234,179,8,0.15)', color: '#eab308' },
  'לא שולם': { bg: 'rgba(239,68,68,0.15)', color: '#ef4444' },
}

export default function StatusBadge({
  status,
  onChange,
}: {
  status: PaymentStatus
  onChange: (next: PaymentStatus) => void
}) {
  const style = STATUS_STYLE[status]

  const handleClick = () => {
    const idx = STATUS_CYCLE.indexOf(status)
    const next = STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length]
    onChange(next)
  }

  return (
    <button
      onClick={handleClick}
      style={{
        background: style.bg,
        color: style.color,
        border: `1px solid ${style.color}40`,
        borderRadius: '20px',
        padding: '3px 10px',
        fontSize: '12px',
        fontWeight: '500',
        whiteSpace: 'nowrap',
        transition: 'all 0.15s',
      }}
    >
      {status}
    </button>
  )
}
