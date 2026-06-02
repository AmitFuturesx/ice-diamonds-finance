'use client'

import { useEffect, useState } from 'react'
import { useMonth } from '@/lib/month-context'
import { createClient } from '@/lib/supabase'
import type { Delivery } from '@/lib/supabase'
import { Plus, Trash2, Check, X, ArrowLeft } from 'lucide-react'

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
    const { data } = await supabase.from('deliveries').select('*').eq('month_id', selectedMonth.id).order('date', { ascending: false })
    setRows(data ?? [])
  }

  useEffect(() => { fetchRows() }, [selectedMonth])

  const saveEdit = async () => {
    if (!editId) return
    await supabase.from('deliveries').update({
      date: editData.date, route_from: editData.route_from, route_to: editData.route_to,
      price: parseFloat(editData.price) || 0, notes: editData.notes,
    }).eq('id', editId)
    setEditId(null); fetchRows()
  }

  const deleteRow = async (id: string) => {
    if (!confirm('למחוק משלוח?')) return
    await supabase.from('deliveries').delete().eq('id', id)
    fetchRows()
  }

  const addRow = async () => {
    if (!selectedMonth) return
    await supabase.from('deliveries').insert({
      month_id: selectedMonth.id, date: newRow.date,
      route_from: newRow.route_from, route_to: newRow.route_to,
      price: parseFloat(newRow.price) || 0, notes: newRow.notes,
    })
    setNewRow(empty); setAdding(false); fetchRows()
  }

  const total = rows.reduce((s, r) => s + Number(r.price), 0)
  const totalWithVat = total * 1.18

  return (
    <div style={{ maxWidth: '800px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 className="page-title" style={{ margin: 0 }}>משלוחים — {selectedMonth?.name}</h1>
        <button className="btn-primary" onClick={() => { setAdding(true); setEditId(null) }}>
          <Plus size={15} /> הוסף
        </button>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>תאריך</th><th>מסלול</th><th>מחיר</th><th>הערות</th><th style={{ width: '44px' }}></th>
              </tr>
            </thead>
            <tbody>
              {adding && (
                <tr style={{ background: 'var(--green-dim)' }}>
                  <td><input value={newRow.date} onChange={e => setNewRow({ ...newRow, date: e.target.value })} type="date" dir="ltr" autoFocus /></td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      <input value={newRow.route_from} onChange={e => setNewRow({ ...newRow, route_from: e.target.value })} placeholder="מוצא" style={{ width: '50%' }} />
                      <ArrowLeft size={14} color="var(--text-muted)" />
                      <input value={newRow.route_to} onChange={e => setNewRow({ ...newRow, route_to: e.target.value })} placeholder="יעד" style={{ width: '50%' }} />
                    </div>
                  </td>
                  <td><input value={newRow.price} onChange={e => setNewRow({ ...newRow, price: e.target.value })} type="number" dir="ltr" /></td>
                  <td><input value={newRow.notes} onChange={e => setNewRow({ ...newRow, notes: e.target.value })} placeholder="הערות" /></td>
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
                  <td>
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      <input value={editData.route_from} onChange={e => setEditData({ ...editData, route_from: e.target.value })} style={{ width: '50%' }} />
                      <ArrowLeft size={14} color="var(--text-muted)" />
                      <input value={editData.route_to} onChange={e => setEditData({ ...editData, route_to: e.target.value })} style={{ width: '50%' }} />
                    </div>
                  </td>
                  <td><input value={editData.price} onChange={e => setEditData({ ...editData, price: e.target.value })} type="number" dir="ltr" /></td>
                  <td><input value={editData.notes} onChange={e => setEditData({ ...editData, notes: e.target.value })} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button onClick={saveEdit} style={{ background: 'none', border: 'none', color: 'var(--green)', padding: '6px' }}><Check size={18} /></button>
                      <button onClick={() => setEditId(null)} style={{ background: 'none', border: 'none', color: 'var(--red)', padding: '6px' }}><X size={18} /></button>
                    </div>
                  </td>
                </tr>
              ) : (
                <tr key={row.id} onClick={() => { setEditId(row.id); setEditData({ date: row.date, route_from: row.route_from, route_to: row.route_to, price: String(row.price), notes: row.notes ?? '' }) }} style={{ cursor: 'pointer' }}>
                  <td style={{ color: 'var(--text-muted)', fontSize: '13px' }} dir="ltr">{row.date}</td>
                  <td>
                    <span style={{ fontWeight: '500' }}>{row.route_from}</span>
                    <span style={{ color: 'var(--text-muted)', margin: '0 6px' }}>←</span>
                    <span style={{ color: 'var(--text-muted)' }}>{row.route_to}</span>
                  </td>
                  <td className="amount-green">{fmt(row.price)}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{row.notes ?? '—'}</td>
                  <td onClick={e => e.stopPropagation()}>
                    <button onClick={() => deleteRow(row.id)} style={{ background: 'none', border: 'none', color: 'var(--text-light)', padding: '6px' }}>
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && !adding && (
                <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px' }}>אין משלוחים לחודש זה</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div style={{ padding: '13px 18px', borderTop: '1.5px solid var(--border)', background: '#f0fdf4' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: '700', marginBottom: '4px' }}>
            <span style={{ color: 'var(--text-muted)' }}>סה״כ (ללא מע״מ)</span>
            <span className="amount-green" style={{ fontSize: '16px' }}>{fmt(total)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
            <span style={{ color: 'var(--text-muted)' }}>כולל מע״מ 18%</span>
            <span style={{ color: 'var(--text-muted)', fontWeight: '500' }}>{fmt(totalWithVat)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
