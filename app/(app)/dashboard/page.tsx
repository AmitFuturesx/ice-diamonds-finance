'use client'

import { useEffect, useState } from 'react'
import { useMonth } from '@/lib/month-context'
import { createClient } from '@/lib/supabase'

function fmt(n: number) {
  return '₪' + n.toLocaleString('he-IL', { maximumFractionDigits: 0 })
}

function Card({ title, amount, color, sub }: { title: string; amount: number; color: string; sub?: string }) {
  return (
    <div
      style={{
        background: '#141414',
        border: '1px solid #2a2a2a',
        borderRadius: '12px',
        padding: '20px',
        flex: 1,
        minWidth: '140px',
      }}
    >
      <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px' }}>{title}</div>
      <div style={{ fontSize: '24px', fontWeight: '700', color }}>{fmt(amount)}</div>
      {sub && <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '4px' }}>{sub}</div>}
    </div>
  )
}

export default function DashboardPage() {
  const { selectedMonth } = useMonth()
  const [data, setData] = useState({
    income: 0,
    fixed: 0,
    variable: 0,
    debts: 0,
  })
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

      setData({
        income: (inc.data ?? []).reduce((s, r) => s + Number(r.amount), 0),
        fixed: (fixed.data ?? []).reduce((s, r) => s + Number(r.amount), 0),
        variable: (variable.data ?? []).reduce((s, r) => s + Number(r.amount), 0),
        debts: (debts.data ?? []).reduce((s, r) => s + Number(r.monthly_payment), 0),
      })
    }
    fetch()
  }, [selectedMonth])

  const totalExpenses = data.fixed + data.variable + data.debts
  const balance = data.income - totalExpenses
  const balanceColor = balance >= 0 ? '#22c55e' : '#ef4444'
  const balanceBg = balance >= 0 ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.08)'
  const balanceBorder = balance >= 0 ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'

  return (
    <div style={{ maxWidth: '600px' }}>
      <h1 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '20px', color: '#f0f0f0' }}>
        סיכום חודשי — {selectedMonth?.name}
      </h1>

      {/* Balance card */}
      <div
        style={{
          background: balanceBg,
          border: `1px solid ${balanceBorder}`,
          borderRadius: '16px',
          padding: '28px 24px',
          textAlign: 'center',
          marginBottom: '24px',
        }}
      >
        <div style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '6px' }}>יתרה נטו לחודש</div>
        <div style={{ fontSize: '42px', fontWeight: '800', color: balanceColor }}>{fmt(balance)}</div>
        <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '6px' }}>
          {balance >= 0 ? '✅ חיובי' : '⚠️ גירעון'}
        </div>
      </div>

      {/* Cards row */}
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '24px' }}>
        <Card title="סה״כ הכנסות" amount={data.income} color="#22c55e" />
        <Card title="סה״כ הוצאות" amount={totalExpenses} color="#ef4444" />
      </div>

      {/* Breakdown */}
      <div
        style={{
          background: '#141414',
          border: '1px solid #2a2a2a',
          borderRadius: '12px',
          overflow: 'hidden',
        }}
      >
        <div style={{ padding: '14px 16px', borderBottom: '1px solid #2a2a2a', fontSize: '13px', fontWeight: '600' }}>
          פירוט הוצאות
        </div>
        {[
          { label: 'הוצאות קבועות', amount: data.fixed },
          { label: 'הוצאות משתנות', amount: data.variable },
          { label: 'תשלומי חובות', amount: data.debts },
        ].map(({ label, amount }) => (
          <div
            key={label}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '12px 16px',
              borderBottom: '1px solid #1a1a1a',
              fontSize: '14px',
            }}
          >
            <span style={{ color: '#9ca3af' }}>{label}</span>
            <span style={{ color: '#f0f0f0', fontWeight: '500' }}>{fmt(amount)}</span>
          </div>
        ))}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            padding: '12px 16px',
            fontSize: '14px',
            fontWeight: '600',
          }}
        >
          <span style={{ color: '#9ca3af' }}>סה״כ הוצאות</span>
          <span style={{ color: '#ef4444' }}>{fmt(totalExpenses)}</span>
        </div>
      </div>
    </div>
  )
}
