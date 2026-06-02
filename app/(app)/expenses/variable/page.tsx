'use client'

import { useEffect, useState } from 'react'
import { useMonth } from '@/lib/month-context'
import { createClient } from '@/lib/supabase'
import StatusBadge from '@/components/StatusBadge'
import type { VariableExpense, PaymentStatus } from '@/lib/supabase'
import { Plus, Trash2, Check, X } from 'lucide-react'

function fmt(n: number) {
  return '₪' + Number(n).toLocaleString('he-IL', { maximumFractionDigits: 0 })
}

type EditRow = { name: string; amount: string; notes: string; date: string; status: PaymentStatus }
const empty: EditRow = { name: '', amount: '', notes: '', date: '', status: 'לא שולם' }

export default function VariableExpensesPage() {
  const { selectedMonth } = useMonth()
  const [rows, setRows] = useState<VariableExpense[]>([])
  const [editId, setEditId] = useState<string | null>(null)
  const [editData, setEditData] = useState<EditRow>(empty)
  const [adding, setAdding] = useState(false)
  const [newRow, setNewRow] = useState<EditRow>(empty)
  const supabase = createClient()

  const fetchRows = async () => {
    if (!selectedMonth) return
    const { data } = await supabase.from('variable_expenses').select('*').eq('month_id', selectedMonth.id).order('date', { ascending: false })
    setRows(data ?? [])
  }

  useEffect(() => { fetchRows() }, [selectedMonth])

  const startEdit = (row: VariableExpense) => {
    setEditId(row.id)
    setEditData({ name: row.name, amount: String(row.amount), notes: row.notes ?? '', date: row.date ?? '', status: row.status })
  }

  const saveEdit = async () => {
    if (!editId) return
    await supabase.from('variable_expenses').update({
      name: editData.name, amount: parseFloat(editData.amount) || 0,
      notes: editData.notes, date: editData.date || null, status: editData.status,
    }).eq('id', editId)
    setEditId(null); fetchRows()
  }

  const deleteRow = async (id: string) => {
    if (!confirm('למחוק?')) return
    await supabase.from('variable_expenses').delete().eq('id', id)
    fetchRows()
  }

  const addRow = async () => {
    if (!selectedMonth || !newRow.name) return
    await supabase.from('variable_expenses').insert({
      month_id: selectedMonth.id, name: newRow.name,
      amount: parseFloat(newRow.amount) || 0, notes: newRow.notes,
      date: newRow.date || null, status: newRow.status,
    })
    setNewRow(empty); setAdding(false); fetchRows()
  }

  const toggleStatus = async (row: VariableExpense) => {
    const cycle: PaymentStatus[] = ['שולם', 'שולם חלקית', 'לא שולם']
    const next = cycle[(cycle.indexOf(row.status) + 1) % cycle.length]
    await supabase.from('variable_expenses').update({ status: next }).eq('id', row.id)
    fetchRows()
  }

  const total = rows.reduce((s, r) => s + Number(r.amount), 0)

  return (
    <div style={{ maxWidth: '800px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 className="page-title" style={{ margin: 0 }}>הוצאות משתנות — {selectedMonth?.name}</h1>
        <button className="btn-primary" onClick={() => { setAdding(true); setEditId(null) }}>
          <Plus size={15} /> הוסף
        </button>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>תאריך</th><th>שם</th><th>סכום</th><th>הערות</th><th>סטטוס</th><th style={{ width: '44px' }}></th>
              </tr>
            </thead>
            <tbody>
              {adding && (
                <tr style={{ background: 'var(--green-dim)' }}>
                  <td><input value={newRow.date} onChange={e => setNewRow({ ...newRow, date: e.target.value })} type="date" dir="ltr" autoFocus /></td>
                  <td><input value={newRow.name} onChange={e => setNewRow({ ...newRow, name: e.target.value })} placeholder="שם" /></td>
                  <td><input value={newRow.amount} onChange={e => setNewRow({ ...newRow, amount: e.target.value })} type="number" dir="ltr" /></td>
                  <td><input value={newRow.notes} onChange={e => setNewRow({ ...newRow, notes: e.target.value })} placeholder="הערות" /></td>
                  <td><StatusBadge status={newRow.status} onChange={s => setNewRow({ ...newRow, status: s })} /></td>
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
                  <td><input value={editData.date} onChange={e => setEditData({ ...editData, date: e.target.value })} type="date" dir="ltr" /></td>
                  <td><input value={editData.name} onChange={e => setEditData({ ...editData, name: e.target.value })} /></td>
                  <td><input value={editData.amount} onChange={e => setEditData({ ...editData, amount: e.target.value })} type="number" dir="ltr" /></td>
                  <td><input value={editData.notes} onChange={e => setEditData({ ...editData, notes: e.target.value })} /></td>
                  <td><StatusBadge status={editData.status} onChange={s => setEditData({ ...editData, status: s })} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button onClick={saveEdit} style={{ background: 'none', border: 'none', color: 'var(--green)', padding: '6px' }}><Check size={18} /></button>
                      <button onClick={() => setEditId(null)} style={{ background: 'none', border: 'none', color: 'var(--red)', padding: '6px' }}><X size={18} /></button>
                    </div>
                  </td>
                </tr>
              ) : (
                <tr key={row.id} onClick={() => startEdit(row)} style={{ cursor: 'pointer' }}>
                  <td style={{ color: 'var(--text-muted)', fontSize: '13px' }} dir="ltr">{row.date ?? '—'}</td>
                  <td style={{ fontWeight: '500' }}>{row.name}</td>
                  <td className="amount-red">{fmt(row.amount)}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{row.notes ?? '—'}</td>
                  <td onClick={e => e.stopPropagation()} style={{ minWidth: '110px' }}>
                    <StatusBadge status={row.status} onChange={() => toggleStatus(row)} />
                  </td>
                  <td onClick={e => e.stopPropagation()}>
                    <button onClick={() => deleteRow(row.id)} style={{ background: 'none', border: 'none', color: 'var(--text-light)', padding: '6px' }}>
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && !adding && (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px' }}>אין הוצאות משתנות לחודש זה</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div style={{ padding: '13px 18px', borderTop: '1.5px solid var(--border)', display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: '700', background: '#fff5f5' }}>
          <span style={{ color: 'var(--text-muted)' }}>סה״כ הוצאות משתנות</span>
          <span className="amount-red" style={{ fontSize: '16px' }}>{fmt(total)}</span>
        </div>
      </div>
    </div>
  )
}
