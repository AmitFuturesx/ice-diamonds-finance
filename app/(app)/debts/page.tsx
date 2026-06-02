'use client'

import { useEffect, useState } from 'react'
import { useMonth } from '@/lib/month-context'
import { createClient } from '@/lib/supabase'
import type { Debt } from '@/lib/supabase'
import { Plus, Trash2, Check, X, Pencil } from 'lucide-react'

function fmt(n: number) {
  return '₪' + Number(n).toLocaleString('he-IL', { maximumFractionDigits: 0 })
}

type EditRow = {
  name: string
  monthly_payment: string
  current_balance: string
  payment_date: string
  original_amount: string
}
const empty: EditRow = { name: '', monthly_payment: '', current_balance: '', payment_date: '', original_amount: '' }

function ProgressBar({ current, original }: { current: number; original: number }) {
  const paid = Math.max(0, original - current)
  const pct = original > 0 ? Math.min(100, (paid / original) * 100) : 0
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '100px' }}>
      <div style={{ height: '6px', background: '#2a2a2a', borderRadius: '3px', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: '#22c55e', borderRadius: '3px', transition: 'width 0.3s' }} />
      </div>
      <div style={{ fontSize: '10px', color: '#6b7280' }}>{pct.toFixed(0)}% שולם</div>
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
    const { data } = await supabase
      .from('debts')
      .select('*')
      .eq('month_id', selectedMonth.id)
      .order('name')
    setRows(data ?? [])
  }

  useEffect(() => { fetchRows() }, [selectedMonth])

  const startEdit = (row: Debt) => {
    setEditId(row.id)
    setEditData({
      name: row.name,
      monthly_payment: String(row.monthly_payment),
      current_balance: String(row.current_balance),
      payment_date: row.payment_date ?? '',
      original_amount: String(row.original_amount),
    })
  }

  const saveEdit = async () => {
    if (!editId) return
    await supabase.from('debts').update({
      name: editData.name,
      monthly_payment: parseFloat(editData.monthly_payment) || 0,
      current_balance: parseFloat(editData.current_balance) || 0,
      payment_date: editData.payment_date || null,
      original_amount: parseFloat(editData.original_amount) || 0,
    }).eq('id', editId)
    setEditId(null)
    fetchRows()
  }

  const deleteRow = async (id: string) => {
    await supabase.from('debts').delete().eq('id', id)
    fetchRows()
  }

  const addRow = async () => {
    if (!selectedMonth || !newRow.name) return
    await supabase.from('debts').insert({
      month_id: selectedMonth.id,
      name: newRow.name,
      monthly_payment: parseFloat(newRow.monthly_payment) || 0,
      current_balance: parseFloat(newRow.current_balance) || 0,
      payment_date: newRow.payment_date || null,
      original_amount: parseFloat(newRow.original_amount) || 0,
    })
    setNewRow(empty)
    setAdding(false)
    fetchRows()
  }

  const totalMonthly = rows.reduce((s, r) => s + Number(r.monthly_payment), 0)
  const totalBalance = rows.reduce((s, r) => s + Number(r.current_balance), 0)

  const inputStyle = { padding: '4px 8px', fontSize: '13px' }

  return (
    <div style={{ maxWidth: '900px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ fontSize: '20px', fontWeight: '700', color: '#f0f0f0', margin: 0 }}>
          חובות — {selectedMonth?.name}
        </h1>
        <button
          onClick={() => setAdding(true)}
          style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#22c55e', color: '#000', border: 'none', borderRadius: '8px', padding: '8px 14px', fontSize: '13px', fontWeight: '600' }}
        >
          <Plus size={14} /> הוסף חוב
        </button>
      </div>

      <div style={{ background: '#141414', border: '1px solid #2a2a2a', borderRadius: '12px', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>מקור</th>
                <th>תשלום חודשי</th>
                <th>יתרה נוכחית</th>
                <th>סכום מקורי</th>
                <th>תאריך תשלום</th>
                <th>התקדמות</th>
                <th style={{ width: '60px' }}></th>
              </tr>
            </thead>
            <tbody>
              {adding && (
                <tr style={{ background: 'rgba(34,197,94,0.05)' }}>
                  <td><input value={newRow.name} onChange={(e) => setNewRow({ ...newRow, name: e.target.value })} placeholder="שם מקור" style={inputStyle} autoFocus /></td>
                  <td><input value={newRow.monthly_payment} onChange={(e) => setNewRow({ ...newRow, monthly_payment: e.target.value })} type="number" dir="ltr" style={inputStyle} /></td>
                  <td><input value={newRow.current_balance} onChange={(e) => setNewRow({ ...newRow, current_balance: e.target.value })} type="number" dir="ltr" style={inputStyle} /></td>
                  <td><input value={newRow.original_amount} onChange={(e) => setNewRow({ ...newRow, original_amount: e.target.value })} type="number" dir="ltr" style={inputStyle} /></td>
                  <td><input value={newRow.payment_date} onChange={(e) => setNewRow({ ...newRow, payment_date: e.target.value })} type="date" dir="ltr" style={inputStyle} /></td>
                  <td>-</td>
                  <td>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button onClick={addRow} style={{ background: 'none', border: 'none', color: '#22c55e', padding: '4px' }}><Check size={16} /></button>
                      <button onClick={() => setAdding(false)} style={{ background: 'none', border: 'none', color: '#ef4444', padding: '4px' }}><X size={16} /></button>
                    </div>
                  </td>
                </tr>
              )}
              {rows.map((row) =>
                editId === row.id ? (
                  <tr key={row.id} style={{ background: 'rgba(34,197,94,0.05)' }}>
                    <td><input value={editData.name} onChange={(e) => setEditData({ ...editData, name: e.target.value })} style={inputStyle} /></td>
                    <td><input value={editData.monthly_payment} onChange={(e) => setEditData({ ...editData, monthly_payment: e.target.value })} type="number" dir="ltr" style={inputStyle} /></td>
                    <td><input value={editData.current_balance} onChange={(e) => setEditData({ ...editData, current_balance: e.target.value })} type="number" dir="ltr" style={inputStyle} /></td>
                    <td><input value={editData.original_amount} onChange={(e) => setEditData({ ...editData, original_amount: e.target.value })} type="number" dir="ltr" style={inputStyle} /></td>
                    <td><input value={editData.payment_date} onChange={(e) => setEditData({ ...editData, payment_date: e.target.value })} type="date" dir="ltr" style={inputStyle} /></td>
                    <td><ProgressBar current={parseFloat(editData.current_balance) || 0} original={parseFloat(editData.original_amount) || 0} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button onClick={saveEdit} style={{ background: 'none', border: 'none', color: '#22c55e', padding: '4px' }}><Check size={16} /></button>
                        <button onClick={() => setEditId(null)} style={{ background: 'none', border: 'none', color: '#ef4444', padding: '4px' }}><X size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <tr key={row.id}>
                    <td style={{ fontWeight: '500' }}>{row.name}</td>
                    <td style={{ color: '#eab308', fontWeight: '500' }}>{fmt(row.monthly_payment)}</td>
                    <td style={{ color: '#ef4444' }}>{fmt(row.current_balance)}</td>
                    <td style={{ color: '#6b7280' }}>{fmt(row.original_amount)}</td>
                    <td style={{ color: '#6b7280', fontSize: '12px' }} dir="ltr">{row.payment_date ?? '-'}</td>
                    <td><ProgressBar current={row.current_balance} original={row.original_amount} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button onClick={() => startEdit(row)} style={{ background: 'none', border: 'none', color: '#6b7280', padding: '4px' }}><Pencil size={14} /></button>
                        <button onClick={() => deleteRow(row.id)} style={{ background: 'none', border: 'none', color: '#6b7280', padding: '4px' }}><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>

        <div style={{ padding: '12px 16px', borderTop: '1px solid #2a2a2a', display: 'flex', gap: '24px', fontSize: '14px', fontWeight: '600' }}>
          <span style={{ color: '#9ca3af' }}>
            תשלום חודשי: <span style={{ color: '#eab308' }}>{fmt(totalMonthly)}</span>
          </span>
          <span style={{ color: '#9ca3af' }}>
            יתרת חוב כוללת: <span style={{ color: '#ef4444' }}>{fmt(totalBalance)}</span>
          </span>
        </div>
      </div>
    </div>
  )
}
