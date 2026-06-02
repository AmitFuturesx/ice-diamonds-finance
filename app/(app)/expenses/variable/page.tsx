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
    const { data } = await supabase
      .from('variable_expenses')
      .select('*')
      .eq('month_id', selectedMonth.id)
      .order('date', { ascending: false })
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
      name: editData.name,
      amount: parseFloat(editData.amount) || 0,
      notes: editData.notes,
      date: editData.date || null,
      status: editData.status,
    }).eq('id', editId)
    setEditId(null)
    fetchRows()
  }

  const deleteRow = async (id: string) => {
    await supabase.from('variable_expenses').delete().eq('id', id)
    fetchRows()
  }

  const addRow = async () => {
    if (!selectedMonth || !newRow.name) return
    await supabase.from('variable_expenses').insert({
      month_id: selectedMonth.id,
      name: newRow.name,
      amount: parseFloat(newRow.amount) || 0,
      notes: newRow.notes,
      date: newRow.date || null,
      status: newRow.status,
    })
    setNewRow(empty)
    setAdding(false)
    fetchRows()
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
        <h1 style={{ fontSize: '20px', fontWeight: '700', color: '#f0f0f0', margin: 0 }}>
          הוצאות משתנות — {selectedMonth?.name}
        </h1>
        <button
          onClick={() => setAdding(true)}
          style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            background: '#22c55e', color: '#000', border: 'none',
            borderRadius: '8px', padding: '8px 14px', fontSize: '13px', fontWeight: '600',
          }}
        >
          <Plus size={14} /> הוסף
        </button>
      </div>

      <div style={{ background: '#141414', border: '1px solid #2a2a2a', borderRadius: '12px', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>תאריך</th>
                <th>שם</th>
                <th>סכום</th>
                <th>הערות</th>
                <th>סטטוס</th>
                <th style={{ width: '40px' }}></th>
              </tr>
            </thead>
            <tbody>
              {adding && (
                <tr style={{ background: 'rgba(34,197,94,0.05)' }}>
                  <td><input value={newRow.date} onChange={(e) => setNewRow({ ...newRow, date: e.target.value })} type="date" dir="ltr" autoFocus /></td>
                  <td><input value={newRow.name} onChange={(e) => setNewRow({ ...newRow, name: e.target.value })} placeholder="שם" /></td>
                  <td><input value={newRow.amount} onChange={(e) => setNewRow({ ...newRow, amount: e.target.value })} placeholder="0" type="number" dir="ltr" /></td>
                  <td><input value={newRow.notes} onChange={(e) => setNewRow({ ...newRow, notes: e.target.value })} placeholder="הערות" /></td>
                  <td><StatusBadge status={newRow.status} onChange={(s) => setNewRow({ ...newRow, status: s })} /></td>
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
                    <td><input value={editData.date} onChange={(e) => setEditData({ ...editData, date: e.target.value })} type="date" dir="ltr" /></td>
                    <td><input value={editData.name} onChange={(e) => setEditData({ ...editData, name: e.target.value })} /></td>
                    <td><input value={editData.amount} onChange={(e) => setEditData({ ...editData, amount: e.target.value })} type="number" dir="ltr" /></td>
                    <td><input value={editData.notes} onChange={(e) => setEditData({ ...editData, notes: e.target.value })} /></td>
                    <td><StatusBadge status={editData.status} onChange={(s) => setEditData({ ...editData, status: s })} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button onClick={saveEdit} style={{ background: 'none', border: 'none', color: '#22c55e', padding: '4px' }}><Check size={16} /></button>
                        <button onClick={() => setEditId(null)} style={{ background: 'none', border: 'none', color: '#ef4444', padding: '4px' }}><X size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <tr key={row.id} onClick={() => startEdit(row)} style={{ cursor: 'pointer' }}>
                    <td style={{ color: '#6b7280', fontSize: '12px' }} dir="ltr">{row.date ?? '-'}</td>
                    <td style={{ fontWeight: '500' }}>{row.name}</td>
                    <td style={{ color: '#ef4444', fontWeight: '500' }}>{fmt(row.amount)}</td>
                    <td style={{ color: '#6b7280', fontSize: '12px' }}>{row.notes ?? '-'}</td>
                    <td onClick={(e) => { e.stopPropagation(); toggleStatus(row) }}>
                      <StatusBadge status={row.status} onChange={() => toggleStatus(row)} />
                    </td>
                    <td>
                      <button onClick={(e) => { e.stopPropagation(); deleteRow(row.id) }} style={{ background: 'none', border: 'none', color: '#6b7280', padding: '4px' }}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
        <div style={{ padding: '12px 16px', borderTop: '1px solid #2a2a2a', display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: '600' }}>
          <span style={{ color: '#9ca3af' }}>סה״כ הוצאות משתנות</span>
          <span style={{ color: '#ef4444' }}>{fmt(total)}</span>
        </div>
      </div>
    </div>
  )
}
