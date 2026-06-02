'use client'

import { useEffect, useState } from 'react'
import { useMonth } from '@/lib/month-context'
import { createClient } from '@/lib/supabase'

function fmt(n: number) {
  return '₪' + n.toLocaleString('he-IL', { maximumFractionDigits: 0 })
}

export default function SummaryStrip() {
  const { selectedMonth } = useMonth()
  const [income, setIncome] = useState(0)
  const [expenses, setExpenses] = useState(0)
  const supabase = createClient()

  useEffect(() => {
    if (!selectedMonth) return
    const mid = selectedMonth.id

    const fetch = async () => {
      const [inc, fixed, variable, debts] = await Promise.all([
        supabase.from('income_entries').select('amount').eq('month_id', mid),
        supabase.from('fixed_expenses').select('amount').eq('month_id', mid),
        supabase.from('variable_expenses').select('amount').eq('month_id', mid),
        supabase.from('debts').select('monthly_payment').eq('month_id', mid),
      ])

      const totalInc = (inc.data ?? []).reduce((s, r) => s + Number(r.amount), 0)
      const totalExp =
        (fixed.data ?? []).reduce((s, r) => s + Number(r.amount), 0) +
        (variable.data ?? []).reduce((s, r) => s + Number(r.amount), 0) +
        (debts.data ?? []).reduce((s, r) => s + Number(r.monthly_payment), 0)

      setIncome(totalInc)
      setExpenses(totalExp)
    }
    fetch()
  }, [selectedMonth])

  const balance = income - expenses
  const balanceColor = balance >= 0 ? '#22c55e' : '#ef4444'

  return (
    <div
      style={{
        background: '#141414',
        borderBottom: '1px solid #2a2a2a',
        padding: '8px 16px',
        display: 'flex',
        gap: '20px',
        alignItems: 'center',
        fontSize: '13px',
        overflowX: 'auto',
        flexWrap: 'wrap',
      }}
    >
      <span style={{ color: '#6b7280' }}>
        חודש: <strong style={{ color: '#f0f0f0' }}>{selectedMonth?.name ?? '-'}</strong>
      </span>
      <span style={{ color: '#6b7280' }}>
        הכנסות: <strong style={{ color: '#22c55e' }}>{fmt(income)}</strong>
      </span>
      <span style={{ color: '#6b7280' }}>
        הוצאות: <strong style={{ color: '#ef4444' }}>{fmt(expenses)}</strong>
      </span>
      <span style={{ color: '#6b7280' }}>
        יתרה: <strong style={{ color: balanceColor }}>{fmt(balance)}</strong>
      </span>
    </div>
  )
}
