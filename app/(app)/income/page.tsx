'use client'

import { useEffect, useState } from 'react'
import { useMonth } from '@/lib/month-context'
import { createClient } from '@/lib/supabase'
import type { IncomeEntry } from '@/lib/supabase'
import { Plus, Trash2, Check, X } from 'lucide-react'

const CHANNELS = ['מקסימוס', 'UPS', 'מזומן', 'העברה בנקאית', 'קארדקום']

function fmt(n: number) {
  return '₪' + Number(n).toLocaleString('he-IL', { maximumFractionDigits: 0 })
}

type EditRow = { source: string; amount: string; channel: string; date: string }
const empty: EditRow = { source: '', amount: '', channel: CHANNELS[0], date: '' }

function getWeek(dateStr: string) {
  const d = new Date(dateStr)
  const day = d.getDate()
  return Math.ceil(day / 7)
}

export default function IncomePage() {
  const { selectedMonth } = useMonth()
  const [rows, setRows] = useState<IncomeEntry[]>([])
  const [editId, setEditId] = useState<string | null>(null)
  const [editData, setEditData] = useState<EditRow>(empty)
  const [adding, setAdding] = useState(false)
  const [newRow, setNewRow] = useState<EditRow>(empty)
  const supabase = createClient()

  const fetchRows = async () => {
    if (!selectedMonth) return
    const { data } = await supabase
      .from('income_entries')
      .select('*')
      .eq('month_id', selectedMonth.id)
      .order('date', { ascending: false })
    setRows(data ?? [])
  }

  useEffect(() => { fetchRows() }, [selectedMonth])

  const saveEdit = async () => {
    if (!editId) return
    await supabase.from('income_entries').update({
      source: editData.source,
      amount: parseFloat(editData.amount) || 0,
      channel: editData.channel,
      date: editData.date,
    }).eq('id', editId)
    setEditId(null)
    fetchRows()
  }

  const deleteRow = async (id: string) => {
    await supabase.from('income_entries').delete().eq('id', id)
    fetchRows()
  }

  const addRow = async () => {
    if (!selectedMonth || !newRow.source) return
    await supabase.from('income_entries').insert({
      month_id: selectedMonth.id,
      source: newRow.source,
      amount: parseFloat(newRow.amount) || 0,
      channel: newRow.channel,
      date: newRow.date,
    })
    setNewRow(empty)
    setAdding(false)
    fetchRows()
  }

  const total = rows.reduce((s, r) => s + Number(r.amount), 0)

  // Weekly breakdown
  const byWeek: Record<number, number> = {}
  rows.forEach((r) => {
    if (r.date) {
      const w = getWeek(r.date)
      byWeek[w] = (byWeek[w] ?? 0) + Number(r.amount)
    }
  })

  // By channel
  const byChannel: Record<string, number> = {}
  rows.forEach((r) => {
    byChannel[r.channel] = (byChannel[r.channel] ?? 0) + Number(r.amount)
  })

  const selectStyle = { padding: '4px 8px', fontSize: '13px' }

  return (
    <div style={{ maxWidth: '800px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ fontSize: '20px', fontWeight: '700', color: '#f0f0f0', margin: 0 }}>
          הכנסות — {selectedMonth?.name}
        </h1>
        <button
          onClick={() => setAdding(true)}
          style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#22c55e', color: '#000', border: 'none', borderRadius: '8px', padding: '8px 14px', fontSize: '13px', fontWeight: '600' }}
        >
          <Plus size={14} /> הוסף
        </button>
      </div>

      {/* Weekly breakdown */}
      {Object.keys(byWeek).length > 0 && (
        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
          {[1, 2, 3, 4, 5].filter((w) => byWeek[w]).map((w) => (
            <div key={w} style={{ background: '#141414', border: '1px solid #2a2a2a', borderRadius: '10px', padding: '12px 16px', minWidth: '100px' }}>
              <div style={{ fontSize: '11px', color: '#6b7280', marginBottom: '4px' }}>שבוע {w}</div>
              <div style={{ fontSize: '18px', fontWeight: '700', color: '#22c55e' }}>{fmt(byWeek[w])}</div>
            </div>
          ))}
        </div>
      )}

      {/* Channel breakdown */}
      {Object.keys(byChannel).length > 0 && (
        <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
          {Object.entries(byChannel).map(([ch, amt]) => (
            <div key={ch} style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: '8px', padding: '6px 12px', fontSize: '12px' }}>
              <span style={{ color: '#6b7280' }}>{ch}: </span>
              <span style={{ color: '#22c55e', fontWeight: '600' }}>{fmt(amt)}</span>
            </div>
          ))}
        </div>
      )}

      <div style={{ background: '#141414', border: '1px solid #2a2a2a', borderRadius: '12px', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>תאריך</th>
                <th>מקור</th>
                <th>ערוץ</th>
                <th>סכום</th>
                <th style={{ width: '60px' }}></th>
              </tr>
            </thead>
            <tbody>
              {adding && (
                <tr style={{ background: 'rgba(34,197,94,0.05)' }}>
                  <td><input value={newRow.date} onChange={(e) => setNewRow({ ...newRow, date: e.target.value })} type="date" dir="ltr" style={selectStyle} autoFocus /></td>
                  <td><input value={newRow.source} onChange={(e) => setNewRow({ ...newRow, source: e.target.value })} placeholder="מקור" style={selectStyle} /></td>
                  <td>
                    <select value={newRow.channel} onChange={(e) => setNewRow({ ...newRow, channel: e.target.value })} style={selectStyle}>
                      {CHANNELS.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </td>
                  <td><input value={newRow.amount} onChange={(e) => setNewRow({ ...newRow, amount: e.target.value })} type="number" dir="ltr" style={selectStyle} /></td>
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
                    <td><input value={editData.date} onChange={(e) => setEditData({ ...editData, date: e.target.value })} type="date" dir="ltr" style={selectStyle} /></td>
                    <td><input value={editData.source} onChange={(e) => setEditData({ ...editData, source: e.target.value })} style={selectStyle} /></td>
                    <td>
                      <select value={editData.channel} onChange={(e) => setEditData({ ...editData, channel: e.target.value })} style={selectStyle}>
                        {CHANNELS.map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </td>
                    <td><input value={editData.amount} onChange={(e) => setEditData({ ...editData, amount: e.target.value })} type="number" dir="ltr" style={selectStyle} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button onClick={saveEdit} style={{ background: 'none', border: 'none', color: '#22c55e', padding: '4px' }}><Check size={16} /></button>
                        <button onClick={() => setEditId(null)} style={{ background: 'none', border: 'none', color: '#ef4444', padding: '4px' }}><X size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <tr key={row.id} onClick={() => { setEditId(row.id); setEditData({ source: row.source, amount: String(row.amount), channel: row.channel, date: row.date }) }} style={{ cursor: 'pointer' }}>
                    <td style={{ color: '#6b7280', fontSize: '12px' }} dir="ltr">{row.date}</td>
                    <td style={{ fontWeight: '500' }}>{row.source}</td>
                    <td>
                      <span style={{ background: 'rgba(34,197,94,0.1)', color: '#22c55e', borderRadius: '12px', padding: '2px 8px', fontSize: '11px' }}>
                        {row.channel}
                      </span>
                    </td>
                    <td style={{ color: '#22c55e', fontWeight: '600' }}>{fmt(row.amount)}</td>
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
          <span style={{ color: '#9ca3af' }}>סה״כ הכנסות</span>
          <span style={{ color: '#22c55e' }}>{fmt(total)}</span>
        </div>
      </div>
    </div>
  )
}
