'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { MonthProvider } from '@/lib/month-context'
import MonthSelector from './MonthSelector'
import SummaryStrip from './SummaryStrip'
import {
  LayoutDashboard,
  Receipt,
  ShoppingCart,
  CreditCard,
  DollarSign,
  Truck,
  LogOut,
} from 'lucide-react'

const NAV = [
  { href: '/dashboard', label: 'לוח בקרה', icon: LayoutDashboard },
  { href: '/income', label: 'הכנסות', icon: DollarSign },
  { href: '/expenses/fixed', label: 'קבועות', icon: Receipt },
  { href: '/expenses/variable', label: 'משתנות', icon: ShoppingCart },
  { href: '/debts', label: 'חובות', icon: CreditCard },
  { href: '/deliveries', label: 'משלוחים', icon: Truck },
]

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <MonthProvider>
      <div style={{ display: 'flex', minHeight: '100vh', background: '#0a0a0a' }}>
        {/* Sidebar — desktop */}
        <aside
          style={{
            width: '200px',
            background: '#141414',
            borderLeft: '1px solid #2a2a2a',
            display: 'flex',
            flexDirection: 'column',
            position: 'fixed',
            top: 0,
            right: 0,
            bottom: 0,
            zIndex: 50,
          }}
          className="hidden md:flex"
        >
          {/* Logo */}
          <div style={{ padding: '20px 16px', borderBottom: '1px solid #2a2a2a' }}>
            <div style={{ fontSize: '18px', fontWeight: '700', color: '#22c55e' }}>
              💎 Ice Diamonds
            </div>
            <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '2px' }}>
              ניהול פיננסי
            </div>
          </div>

          {/* Nav */}
          <nav style={{ flex: 1, padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || pathname.startsWith(href + '/')
              return (
                <Link
                  key={href}
                  href={href}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    fontSize: '14px',
                    color: active ? '#22c55e' : '#9ca3af',
                    background: active ? 'rgba(34,197,94,0.1)' : 'transparent',
                    textDecoration: 'none',
                    transition: 'all 0.15s',
                  }}
                >
                  <Icon size={16} />
                  {label}
                </Link>
              )
            })}
          </nav>

          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '12px 20px',
              borderBottom: 'none',
              borderTop: '1px solid #2a2a2a',
              background: 'transparent',
              color: '#6b7280',
              fontSize: '14px',
              border: 'none',
              width: '100%',
            }}
          >
            <LogOut size={16} />
            יציאה
          </button>
        </aside>

        {/* Main */}
        <div style={{ flex: 1, marginRight: '0px', display: 'flex', flexDirection: 'column' }} className="md:mr-[200px]">
          {/* Top bar */}
          <header
            style={{
              background: '#141414',
              borderBottom: '1px solid #2a2a2a',
              padding: '10px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              position: 'sticky',
              top: 0,
              zIndex: 40,
            }}
          >
            <div style={{ fontSize: '16px', fontWeight: '600', color: '#f0f0f0' }} className="md:hidden">
              💎 Ice Diamonds
            </div>
            <div style={{ marginRight: 'auto' }} className="md:mr-0">
              <MonthSelector />
            </div>
          </header>

          {/* Summary strip */}
          <SummaryStrip />

          {/* Page content */}
          <main style={{ flex: 1, padding: '20px 16px', paddingBottom: '80px' }} className="md:pb-6">
            {children}
          </main>
        </div>

        {/* Bottom nav — mobile */}
        <nav
          className="md:hidden"
          style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            background: '#141414',
            borderTop: '1px solid #2a2a2a',
            display: 'flex',
            zIndex: 50,
          }}
        >
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + '/')
            return (
              <Link
                key={href}
                href={href}
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  padding: '8px 4px',
                  color: active ? '#22c55e' : '#6b7280',
                  textDecoration: 'none',
                  fontSize: '9px',
                  gap: '2px',
                }}
              >
                <Icon size={18} />
                {label}
              </Link>
            )
          })}
        </nav>
      </div>
    </MonthProvider>
  )
}
