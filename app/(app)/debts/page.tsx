'use client'

import { useEffect, useState } from 'react'
import { useMonth } from '@/lib/month-context'
import { createClient } from '@/lib/supabase'
import type { Debt } from '@/lib/supabase'
import { Plus, Trash2, Check, X, Pencil } from 'lucide-react'

function fmt(n: number) {
  return '₪' + Number(n).toLocaleString('he-IL', { maximumFractionDigits: 0 })
}

type EditRow = { name: string; monthly_payment: string; current_balance: string; payment_date: string; original_amount: string }
const empty: EditRow = { name: '', monthly_payment: '', current_balance: '', payment_date: '', original_amount: '' }

function ProgressBar({ current, original }: { current: number; original: number }) {
  const paid = Math.max(0, original - current)
  const pct = original > 0 ? Math.min(100, (paid / original) * 100) : 0
  const color = pct >= 75 ? '#22c55e' : pct >= 40 ? '#f59e0b' : '#ef4444'
  return (
    <div style={{ minWidth: '100px' }}>
      <div style={{ height: '7px', background: 'var(--surface2)', borderRadius: '4px', overflow: 'hidden', marginBottom: '4px' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: '4px', transition: 'width 0.4s' }} />
      </div>
      <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '500' }}>{pct.toFixed(0)}% שולם</div>
    </div>
  )
}

export default function DebtsPage() {
  const { selectedMonth } = useMonth()
  const [rows, setRows] = useState<Debt[]>([])
  const [editId, setEditId] = useState<string | null>(null)
  const [editData, setEditData] = useState<EditRow>(empty)
  const [adding, setAdding] = useState(false)
  const [newRow, setNewRow] = useState<EditRow>(empty)
  const supabase = createClient()

  const fetchRows = async () => {
    if (!selectedMonth) return
    const { data } = await supabase.from('debts').select('*').eq('month_id', selectedMonth.id).order('name')
    setRows(data ?? [])
  }

  useEffect(() => { fetchRows() }, [selectedMonth])

  const startEdit = (row: Debt) => {
    setEditId(row.id)
    setEditData({ name: row.name, monthly_payment: String(row.monthly_payment), current_balance: String(row.current_balance), payment_date: row.payment_date ?? '', original_amount: String(row.original_amount) })
  }

  const saveEdit = async () => {
    if (!editId) return
    await supabase.from('debts').update({
      name: editData.name, monthly_payment: parseFloat(editData.monthly_payment) || 0,
      current_balance: parseFloat(editData.current_balance) || 0,
      payment_date: editData.payment_date || null, original_amount: parseFloat(editData.original_amount) || 0,
    }).eq('id', editId)
    setEditId(null); fetchRows()
  }

  const deleteRow = async (id: string) => {
    if (!confirm('למחוק חוב זה?')) return
    await supabase.from('debts').delete().eq('id', id)
    fetchRows()
  }

  const addRow = async () => {
    if (!selectedMonth || !newRow.name) return
    await supabase.from('debts').insert({
      month_id: selectedMonth.id, name: newRow.name,
      monthly_payment: parseFloat(newRow.monthly_payment) || 0,
      current_balance: parseFloat(newRow.current_balance) || 0,
      payment_date: newRow.payment_date || null,
      original_amount: parseFloat(newRow.original_amount) || 0,
    })
    setNewRow(empty); setAdding(false); fetchRows()
  }

  const totalMonthly = rows.reduce((s, r) => s + Number(r.monthly_payment), 0)
  const totalBalance = rows.reduce((s, r) => s + Number(r.current_balance), 0)

  return (
    <div style={{ maxWidth: '900px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 className="page-title" style={{ margin: 0 }}>חובות — {selectedMonth?.name}</h1>
        <button className="btn-primary" onClick={() => { setAdding(true); setEditId(null) }}>
          <Plus size={15} /> הוסף חוב
        </button>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>מקור</th><th>תשלום חודשי</th><th>יתרה</th><th>סכום מקורי</th><th>תאריך תשלום</th><th>התקדמות</th><th style={{ width: '64px' }}></th>
              </tr>
            </thead>
            <tbody>
              {adding && (
                <tr style={{ background: 'var(--green-dim)' }}>
                  <td><input value={newRow.name} onChange={e => setNewRow({ ...newRow, name: e.target.value })} placeholder="שם מקור" autoFocus /></td>
                  <td><input value={newRow.monthly_payment} onChange={e => setNewRow({ ...newRow, monthly_payment: e.target.value })} type="number" dir="ltr" /></td>
                  <td><input value={newRow.current_balance} onChange={e => setNewRow({ ...newRow, current_balance: e.target.value })} type="number" dir="ltr" /></td>
                  <td><input value={newRow.original_amount} onChange={e => setNewRow({ ...newRow, original_amount: e.target.value })} type="number" dir="ltr" /></td>
                  <td><input value={newRow.payment_date} onChange={e => setNewRow({ ...newRow, payment_date: e.target.value })} type="date" dir="ltr" /></td>
                  <td>—</td>
                  <td>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button onClick={addRow} style={{ background: 'none', border: 'none', color: 'var(--green)', padding: '6px' }}><Check size={18} /></button>
                      <button onClick={() => setAdding(false)} style={{ background: 'none', border: 'none', color: 'var(--red)', padding: '6px' }}><X size={18} /></button>
                    </div>
                  </td>
                </tr>
              )}
              {rows.map(row => editId === row.id ? (
                <tr key={row.id} style={{ background: 'var(--green-dim)' }}>
                  <td><input value={editData.name} onChange={e => setEditData({ ...editData, name: e.target.value })} /></td>
                  <td><input value={editData.monthly_payment} onChange={e => setEditData({ ...editData, monthly_payment: e.target.value })} type="number" dir="ltr" /></td>
                  <td><input value={editData.current_balance} onChange={e => setEditData({ ...editData, current_balance: e.target.value })} type="number" dir="ltr" /></td>
                  <td><input value={editData.original_amount} onChange={e => setEditData({ ...editData, original_amount: e.target.value })} type="number" dir="ltr" /></td>
                  <td><input value={editData.payment_date} onChange={e => setEditData({ ...editData, payment_date: e.target.value })} type="date" dir="ltr" /></td>
                  <td><ProgressBar current={parseFloat(editData.current_balance)||0} original={parseFloat(editData.original_amount)||0} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button onClick={saveEdit} style={{ background: 'none', border: 'none', color: 'var(--green)', padding: '6px' }}><Check size={18} /></button>
                      <button onClick={() => setEditId(null)} style={{ background: 'none', border: 'none', color: 'var(--red)', padding: '6px' }}><X size={18} /></button>
                    </div>
                  </td>
                </tr>
              ) : (
                <tr key={row.id}>
                  <td style={{ fontWeight: '600' }}>{row.name}</td>
                  <td style={{ color: 'var(--yellow)', fontWeight: '600' }}>{fmt(row.monthly_payment)}</td>
                  <td className="amount-red">{fmt(row.current_balance)}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{fmt(row.original_amount)}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '13px' }} dir="ltr">{row.payment_date ?? '—'}</td>
                  <td><ProgressBar current={row.current_balance} original={row.original_amount} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: '2px' }}>
                      <button onClick={() => startEdit(row)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', padding: '6px', borderRadius: '6px' }}><Pencil size={14} /></button>
                      <button onClick={() => deleteRow(row.id)} style={{ background: 'none', border: 'none', color: 'var(--text-light)', padding: '6px', borderRadius: '6px' }}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && !adding && (
                <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px' }}>אין חובות לחודש זה</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div style={{ padding: '13px 18px', borderTop: '1.5px solid var(--border)', display: 'flex', gap: '24px', fontSize: '14px', fontWeight: '600', flexWrap: 'wrap' }}>
          <span style={{ color: 'var(--text-muted)' }}>תשלום חודשי: <span style={{ color: 'var(--yellow)' }}>{fmt(totalMonthly)}</span></span>
          <span style={{ color: 'var(--text-muted)' }}>יתרת חוב: <span className="amount-red">{fmt(totalBalance)}</span></span>
        </div>
      </div>
    </div>
  )
}
