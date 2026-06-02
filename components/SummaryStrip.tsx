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
      setIncome((inc.data ?? []).reduce((s, r) => s + Number(r.amount), 0))
      setExpenses(
        (fixed.data ?? []).reduce((s, r) => s + Number(r.amount), 0) +
        (variable.data ?? []).reduce((s, r) => s + Number(r.amount), 0) +
        (debts.data ?? []).reduce((s, r) => s + Number(r.monthly_payment), 0)
      )
    }
    fetch()
  }, [selectedMonth])

  const balance = income - expenses
  const isPos = balance >= 0

  return (
    <div style={{
      background: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      padding: '8px 16px',
      display: 'flex',
      gap: '6px',
      alignItems: 'center',
      fontSize: '13px',
      overflowX: 'auto',
      flexWrap: 'nowrap',
    }}>
      <Chip label="חודש" value={selectedMonth?.name ?? '-'} color="var(--text)" />
      <Sep />
      <Chip label="הכנסות" value={fmt(income)} color="var(--green)" />
      <Sep />
      <Chip label="הוצאות" value={fmt(expenses)} color="var(--red)" />
      <Sep />
      <Chip
        label="יתרה"
        value={fmt(balance)}
        color={isPos ? 'var(--green)' : 'var(--red)'}
        bold
        bg={isPos ? 'var(--green-dim)' : 'var(--red-dim)'}
      />
    </div>
  )
}

function Sep() {
  return <span style={{ color: 'var(--border2)', fontWeight: 300 }}>|</span>
}

function Chip({ label, value, color, bold, bg }: {
  label: string; value: string; color: string; bold?: boolean; bg?: string
}) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '4px',
      padding: bg ? '3px 8px' : '0',
      borderRadius: '20px',
      background: bg ?? 'transparent',
      whiteSpace: 'nowrap',
    }}>
      <span style={{ color: 'var(--text-muted)' }}>{label}:</span>
      <strong style={{ color, fontWeight: bold ? 700 : 600 }}>{value}</strong>
    </span>
  )
}
