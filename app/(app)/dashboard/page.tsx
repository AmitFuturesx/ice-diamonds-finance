'use client'

import { useEffect, useState } from 'react'
import { useMonth } from '@/lib/month-context'
import { createClient } from '@/lib/supabase'
import { TrendingUp, TrendingDown, Wallet, ArrowUpCircle, ArrowDownCircle, Layers } from 'lucide-react'

function fmt(n: number) {
  return '₪' + n.toLocaleString('he-IL', { maximumFractionDigits: 0 })
}

function StatCard({ title, amount, color, icon: Icon, bg }: {
  title: string; amount: number; color: string; icon: any; bg: string
}) {
  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: '14px', padding: '18px 20px',
      flex: 1, minWidth: '140px',
      boxShadow: 'var(--shadow)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
        <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: '500' }}>{title}</span>
        <span style={{ background: bg, borderRadius: '8px', padding: '6px', display: 'flex' }}>
          <Icon size={16} color={color} />
        </span>
      </div>
      <div style={{ fontSize: '26px', fontWeight: '800', color }}>{fmt(amount)}</div>
    </div>
  )
}

export default function DashboardPage() {
  const { selectedMonth } = useMonth()
  const [data, setData] = useState({ income: 0, fixed: 0, variable: 0, debts: 0 })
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
  const isPos = balance >= 0

  return (
    <div style={{ maxWidth: '640px' }}>
      <h1 className="page-title">סיכום חודשי — {selectedMonth?.name}</h1>

      {/* Balance hero */}
      <div style={{
        background: isPos
          ? 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)'
          : 'linear-gradient(135deg, #fff1f2 0%, #fee2e2 100%)',
        border: `1.5px solid ${isPos ? '#86efac' : '#fca5a5'}`,
        borderRadius: '18px',
        padding: '28px 24px',
        textAlign: 'center',
        marginBottom: '20px',
        boxShadow: 'var(--shadow)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px' }}>
          {isPos
            ? <TrendingUp size={28} color="#16a34a" />
            : <TrendingDown size={28} color="#dc2626" />}
        </div>
        <div style={{ fontSize: '13px', color: isPos ? '#15803d' : '#b91c1c', marginBottom: '6px', fontWeight: '500' }}>
          יתרה נטו לחודש
        </div>
        <div style={{ fontSize: '44px', fontWeight: '800', color: isPos ? '#15803d' : '#dc2626', lineHeight: 1.1 }}>
          {fmt(balance)}
        </div>
        <div style={{ fontSize: '12px', color: isPos ? '#16a34a' : '#dc2626', marginTop: '8px', fontWeight: '500' }}>
          {isPos ? '✅ מצב חיובי' : '⚠️ גירעון — יש לבדוק הוצאות'}
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '20px' }}>
        <StatCard title="סה״כ הכנסות" amount={data.income} color="#15803d"
          icon={ArrowUpCircle} bg="#dcfce7" />
        <StatCard title="סה״כ הוצאות" amount={totalExpenses} color="#dc2626"
          icon={ArrowDownCircle} bg="#fee2e2" />
      </div>

      {/* Breakdown */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{
          padding: '14px 18px', borderBottom: '1px solid var(--border)',
          fontSize: '14px', fontWeight: '700', color: 'var(--text)',
          display: 'flex', alignItems: 'center', gap: '8px',
        }}>
          <Layers size={16} color="var(--text-muted)" />
          פירוט הוצאות
        </div>
        {[
          { label: 'הוצאות קבועות', amount: data.fixed },
          { label: 'הוצאות משתנות', amount: data.variable },
          { label: 'תשלומי חובות', amount: data.debts },
        ].map(({ label, amount }) => (
          <div key={label} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '13px 18px', borderBottom: '1px solid var(--border)',
            fontSize: '14px',
          }}>
            <span style={{ color: 'var(--text-muted)' }}>{label}</span>
            <span style={{ fontWeight: '600', color: 'var(--text)' }}>{fmt(amount)}</span>
          </div>
        ))}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '13px 18px', fontSize: '14px', fontWeight: '700',
          background: '#fff5f5',
        }}>
          <span style={{ color: 'var(--text-muted)' }}>סה״כ הוצאות</span>
          <span style={{ color: 'var(--red)', fontSize: '16px' }}>{fmt(totalExpenses)}</span>
        </div>
      </div>
    </div>
  )
}
