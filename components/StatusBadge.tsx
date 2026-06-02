'use client'

import type { PaymentStatus } from '@/lib/supabase'

const STATUS_CYCLE: PaymentStatus[] = ['שולם', 'שולם חלקית', 'לא שולם']

const STATUS_STYLE: Record<PaymentStatus, { bg: string; color: string; border: string }> = {
  'שולם':        { bg: '#dcfce7', color: '#15803d', border: '#86efac' },
  'שולם חלקית': { bg: '#fef9c3', color: '#a16207', border: '#fde047' },
  'לא שולם':    { bg: '#fee2e2', color: '#b91c1c', border: '#fca5a5' },
}

export default function StatusBadge({
  status,
  onChange,
}: {
  status: PaymentStatus
  onChange: (next: PaymentStatus) => void
}) {
  const s = STATUS_STYLE[status] ?? STATUS_STYLE['לא שולם']

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        e.preventDefault()
        const idx = STATUS_CYCLE.indexOf(status)
        const next = STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length]
        onChange(next)
      }}
      style={{
        background: s.bg,
        color: s.color,
        border: `1px solid ${s.border}`,
        borderRadius: '20px',
        padding: '4px 12px',
        fontSize: '12px',
        fontWeight: '600',
        whiteSpace: 'nowrap',
        transition: 'opacity 0.15s',
        cursor: 'pointer',
        minHeight: '30px',
        minWidth: '80px',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {status}
    </button>
  )
}
