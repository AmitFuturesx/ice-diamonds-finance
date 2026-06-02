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
  return Math.ceil(new Date(dateStr).getDate() / 7)
}

const CHANNEL_COLORS: Record<string, string> = {
  'מקסימוס': '#3b82f6', 'UPS': '#8b5cf6', 'מזומן': '#22c55e',
  'העברה בנקאית': '#f59e0b', 'קארדקום': '#ec4899',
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
    const { data } = await supabase.from('income_entries').select('*').eq('month_id', selectedMonth.id).order('date', { ascending: false })
    setRows(data ?? [])
  }

  useEffect(() => { fetchRows() }, [selectedMonth])

  const saveEdit = async () => {
    if (!editId) return
    await supabase.from('income_entries').update({
      source: editData.source, amount: parseFloat(editData.amount) || 0,
      channel: editData.channel, date: editData.date,
    }).eq('id', editId)
    setEditId(null); fetchRows()
  }

  const deleteRow = async (id: string) => {
    if (!confirm('למחוק?')) return
    await supabase.from('income_entries').delete().eq('id', id)
    fetchRows()
  }

  const addRow = async () => {
    if (!selectedMonth || !newRow.source) return
    await supabase.from('income_entries').insert({
      month_id: selectedMonth.id, source: newRow.source,
      amount: parseFloat(newRow.amount) || 0, channel: newRow.channel, date: newRow.date,
    })
    setNewRow(empty); setAdding(false); fetchRows()
  }

  const total = rows.reduce((s, r) => s + Number(r.amount), 0)
  const byWeek: Record<number, number> = {}
  const byChannel: Record<string, number> = {}
  rows.forEach(r => {
    if (r.date) { const w = getWeek(r.date); byWeek[w] = (byWeek[w] ?? 0) + Number(r.amount) }
    byChannel[r.channel] = (byChannel[r.channel] ?? 0) + Number(r.amount)
  })

  return (
    <div style={{ maxWidth: '800px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 className="page-title" style={{ margin: 0 }}>הכנסות — {selectedMonth?.name}</h1>
        <button className="btn-primary" onClick={() => { setAdding(true); setEditId(null) }}>
          <Plus size={15} /> הוסף
        </button>
      </div>

      {/* Weekly breakdown */}
      {Object.keys(byWeek).length > 0 && (
        <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
          {[1,2,3,4,5].filter(w => byWeek[w]).map(w => (
            <div key={w} className="card" style={{ padding: '12px 16px', minWidth: '90px', textAlign: 'center' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: '500' }}>שבוע {w}</div>
              <div style={{ fontSize: '18px', fontWeight: '800', color: 'var(--green)' }}>{fmt(byWeek[w])}</div>
            </div>
          ))}
        </div>
      )}

      {/* Channel breakdown */}
      {Object.keys(byChannel).length > 0 && (
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
          {Object.entries(byChannel).map(([ch, amt]) => {
            const c = CHANNEL_COLORS[ch] ?? 'var(--green)'
            return (
              <div key={ch} style={{ background: `${c}15`, border: `1px solid ${c}40`, borderRadius: '8px', padding: '6px 12px', fontSize: '12px' }}>
                <span style={{ color: 'var(--text-muted)' }}>{ch}: </span>
                <span style={{ color: c, fontWeight: '700' }}>{fmt(amt)}</span>
              </div>
            )
          })}
        </div>
      )}

      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr><th>תאריך</th><th>מקור</th><th>ערוץ</th><th>סכום</th><th style={{ width: '44px' }}></th></tr>
            </thead>
            <tbody>
              {adding && (
                <tr style={{ background: 'var(--green-dim)' }}>
                  <td><input value={newRow.date} onChange={e => setNewRow({ ...newRow, date: e.target.value })} type="date" dir="ltr" autoFocus /></td>
                  <td><input value={newRow.source} onChange={e => setNewRow({ ...newRow, source: e.target.value })} placeholder="מקור" /></td>
                  <td>
                    <select value={newRow.channel} onChange={e => setNewRow({ ...newRow, channel: e.target.value })}>
                      {CHANNELS.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </td>
                  <td><input value={newRow.amount} onChange={e => setNewRow({ ...newRow, amount: e.target.value })} type="number" dir="ltr" /></td>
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
                  <td><input value={editData.source} onChange={e => setEditData({ ...editData, source: e.target.value })} /></td>
                  <td>
                    <select value={editData.channel} onChange={e => setEditData({ ...editData, channel: e.target.value })}>
                      {CHANNELS.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </td>
                  <td><input value={editData.amount} onChange={e => setEditData({ ...editData, amount: e.target.value })} type="number" dir="ltr" /></td>
                  <td>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button onClick={saveEdit} style={{ background: 'none', border: 'none', color: 'var(--green)', padding: '6px' }}><Check size={18} /></button>
                      <button onClick={() => setEditId(null)} style={{ background: 'none', border: 'none', color: 'var(--red)', padding: '6px' }}><X size={18} /></button>
                    </div>
                  </td>
                </tr>
              ) : (
                <tr key={row.id} onClick={() => { setEditId(row.id); setEditData({ source: row.source, amount: String(row.amount), channel: row.channel, date: row.date }) }} style={{ cursor: 'pointer' }}>
                  <td style={{ color: 'var(--text-muted)', fontSize: '13px' }} dir="ltr">{row.date}</td>
                  <td style={{ fontWeight: '500' }}>{row.source}</td>
                  <td>
                    <span style={{ background: `${CHANNEL_COLORS[row.channel] ?? 'var(--green)'}18`, color: CHANNEL_COLORS[row.channel] ?? 'var(--green)', border: `1px solid ${CHANNEL_COLORS[row.channel] ?? 'var(--green)'}40`, borderRadius: '12px', padding: '3px 10px', fontSize: '12px', fontWeight: '600' }}>
                      {row.channel}
                    </span>
                  </td>
                  <td className="amount-green">{fmt(row.amount)}</td>
                  <td onClick={e => e.stopPropagation()}>
                    <button onClick={() => deleteRow(row.id)} style={{ background: 'none', border: 'none', color: 'var(--text-light)', padding: '6px' }}>
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && !adding && (
                <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px' }}>אין הכנסות לחודש זה</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div style={{ padding: '13px 18px', borderTop: '1.5px solid var(--border)', display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: '700', background: '#f0fdf4' }}>
          <span style={{ color: 'var(--text-muted)' }}>סה״כ הכנסות</span>
          <span className="amount-green" style={{ fontSize: '16px' }}>{fmt(total)}</span>
        </div>
      </div>
    </div>
  )
}
