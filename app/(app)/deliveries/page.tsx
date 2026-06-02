'use client'

import { useEffect, useState } from 'react'
import { useMonth } from '@/lib/month-context'
import { createClient } from '@/lib/supabase'
import type { Delivery } from '@/lib/supabase'
import { Plus, Trash2, Check, X } from 'lucide-react'

function fmt(n: number) {
  return '₪' + Number(n).toLocaleString('he-IL', { maximumFractionDigits: 0 })
}

type EditRow = { date: string; route_from: string; route_to: string; price: string; notes: string }
const empty: EditRow = { date: '', route_from: '', route_to: '', price: '', notes: '' }

export default function DeliveriesPage() {
  const { selectedMonth } = useMonth()
  const [rows, setRows] = useState<Delivery[]>([])
  const [editId, setEditId] = useState<string | null>(null)
  const [editData, setEditData] = useState<EditRow>(empty)
  const [adding, setAdding] = useState(false)
  const [newRow, setNewRow] = useState<EditRow>(empty)
  const supabase = createClient()

  const fetchRows = async () => {
    if (!selectedMonth) return
    const { data } = await supabase
      .from('deliveries')
      .select('*')
      .eq('month_id', selectedMonth.id)
      .order('date', { ascending: false })
    setRows(data ?? [])
  }

  useEffect(() => { fetchRows() }, [selectedMonth])

  const saveEdit = async () => {
    if (!editId) return
    await supabase.from('deliveries').update({
      date: editData.date,
      route_from: editData.route_from,
      route_to: editData.route_to,
      price: parseFloat(editData.price) || 0,
      notes: editData.notes,
    }).eq('id', editId)
    setEditId(null)
    fetchRows()
  }

  const deleteRow = async (id: string) => {
    await supabase.from('deliveries').delete().eq('id', id)
    fetchRows()
  }

  const addRow = async () => {
    if (!selectedMonth) return
    await supabase.from('deliveries').insert({
      month_id: selectedMonth.id,
      date: newRow.date,
      route_from: newRow.route_from,
      route_to: newRow.route_to,
      price: parseFloat(newRow.price) || 0,
      notes: newRow.notes,
    })
    setNewRow(empty)
    setAdding(false)
    fetchRows()
  }

  const total = rows.reduce((s, r) => s + Number(r.price), 0)
  const totalWithVat = total * 1.18

  return (
    <div style={{ maxWidth: '800px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ fontSize: '20px', fontWeight: '700', color: '#f0f0f0', margin: 0 }}>
          משלוחים — {selectedMonth?.name}
        </h1>
        <button
          onClick={() => setAdding(true)}
          style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#22c55e', color: '#000', border: 'none', borderRadius: '8px', padding: '8px 14px', fontSize: '13px', fontWeight: '600' }}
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
                <th>מוצא</th>
                <th>יעד</th>
                <th>מחיר</th>
                <th>הערות</th>
                <th style={{ width: '60px' }}></th>
              </tr>
            </thead>
            <tbody>
              {adding && (
                <tr style={{ background: 'rgba(34,197,94,0.05)' }}>
                  <td><input value={newRow.date} onChange={(e) => setNewRow({ ...newRow, date: e.target.value })} type="date" dir="ltr" autoFocus /></td>
                  <td><input value={newRow.route_from} onChange={(e) => setNewRow({ ...newRow, route_from: e.target.value })} placeholder="מוצא" /></td>
                  <td><input value={newRow.route_to} onChange={(e) => setNewRow({ ...newRow, route_to: e.target.value })} placeholder="יעד" /></td>
                  <td><input value={newRow.price} onChange={(e) => setNewRow({ ...newRow, price: e.target.value })} type="number" dir="ltr" /></td>
                  <td><input value={newRow.notes} onChange={(e) => setNewRow({ ...newRow, notes: e.target.value })} placeholder="הערות" /></td>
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
                    <td><input value={editData.route_from} onChange={(e) => setEditData({ ...editData, route_from: e.target.value })} /></td>
                    <td><input value={editData.route_to} onChange={(e) => setEditData({ ...editData, route_to: e.target.value })} /></td>
                    <td><input value={editData.price} onChange={(e) => setEditData({ ...editData, price: e.target.value })} type="number" dir="ltr" /></td>
                    <td><input value={editData.notes} onChange={(e) => setEditData({ ...editData, notes: e.target.value })} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button onClick={saveEdit} style={{ background: 'none', border: 'none', color: '#22c55e', padding: '4px' }}><Check size={16} /></button>
                        <button onClick={() => setEditId(null)} style={{ background: 'none', border: 'none', color: '#ef4444', padding: '4px' }}><X size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <tr key={row.id} onClick={() => { setEditId(row.id); setEditData({ date: row.date, route_from: row.route_from, route_to: row.route_to, price: String(row.price), notes: row.notes ?? '' }) }} style={{ cursor: 'pointer' }}>
                    <td style={{ color: '#6b7280', fontSize: '12px' }} dir="ltr">{row.date}</td>
                    <td style={{ fontWeight: '500' }}>{row.route_from}</td>
                    <td style={{ color: '#9ca3af' }}>← {row.route_to}</td>
                    <td style={{ color: '#22c55e', fontWeight: '600' }}>{fmt(row.price)}</td>
                    <td style={{ color: '#6b7280', fontSize: '12px' }}>{row.notes ?? '-'}</td>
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

        {/* Totals */}
        <div style={{ padding: '12px 16px', borderTop: '1px solid #2a2a2a' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: '600', marginBottom: '4px' }}>
            <span style={{ color: '#9ca3af' }}>סה״כ (ללא מע״מ)</span>
            <span style={{ color: '#22c55e' }}>{fmt(total)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
            <span style={{ color: '#6b7280' }}>סה״כ כולל מע״מ 18%</span>
            <span style={{ color: '#9ca3af' }}>{fmt(totalWithVat)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
