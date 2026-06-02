'use client'

import { useState } from 'react'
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
  Menu,
  X,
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
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const closeMenu = () => setMenuOpen(false)

  return (
    <MonthProvider>
      <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>

        {/* ── Overlay (mobile only) ── */}
        {menuOpen && (
          <div
            onClick={closeMenu}
            style={{
              position: 'fixed', inset: 0,
              background: 'rgba(0,0,0,0.35)',
              zIndex: 60,
            }}
          />
        )}

        {/* ── Sidebar ── */}
        <aside
          style={{
            width: '220px',
            background: 'var(--surface)',
            borderLeft: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            position: 'fixed',
            top: 0,
            right: 0,
            bottom: 0,
            zIndex: 70,
            boxShadow: menuOpen ? 'var(--shadow-md)' : 'none',
            // On desktop: always visible. On mobile: slide in/out
            transform: menuOpen ? 'translateX(0)' : 'translateX(100%)',
            transition: 'transform 0.25s cubic-bezier(0.4,0,0.2,1)',
          }}
          // On desktop override — always show
          id="app-sidebar"
        >
          {/* Logo */}
          <div style={{
            padding: '20px 16px 16px',
            borderBottom: '1px solid var(--border)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div>
              <div style={{ fontSize: '17px', fontWeight: '800', color: 'var(--green)' }}>
                💎 Ice Diamonds
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                ניהול פיננסי
              </div>
            </div>
            {/* Close on mobile */}
            <button
              onClick={closeMenu}
              style={{
                background: 'none', border: 'none',
                color: 'var(--text-muted)', padding: '4px',
                display: 'flex', alignItems: 'center',
              }}
              className="md-hide-close"
            >
              <X size={18} />
            </button>
          </div>

          {/* Nav */}
          <nav style={{ flex: 1, padding: '10px 8px', display: 'flex', flexDirection: 'column', gap: '2px', overflowY: 'auto' }}>
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || pathname.startsWith(href + '/')
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={closeMenu}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    fontSize: '14px',
                    fontWeight: active ? '600' : '400',
                    color: active ? 'var(--green)' : 'var(--text-muted)',
                    background: active ? 'var(--green-dim)' : 'transparent',
                    textDecoration: 'none',
                    transition: 'all 0.15s',
                  }}
                >
                  <Icon size={17} strokeWidth={active ? 2.5 : 1.8} />
                  {label}
                </Link>
              )
            })}
          </nav>

          <button
            onClick={handleLogout}
            style={{
              display: 'flex', alignItems: 'center', gap: '10px',
              padding: '14px 20px',
              borderTop: '1px solid var(--border)',
              background: 'transparent',
              color: 'var(--text-muted)',
              fontSize: '14px',
              border: 'none',
              width: '100%',
              transition: 'color 0.15s',
            }}
          >
            <LogOut size={16} />
            יציאה
          </button>
        </aside>

        {/* ── Desktop sidebar spacer ── */}
        <div className="desktop-sidebar-spacer" style={{ width: '220px', flexShrink: 0, display: 'none' }} />

        {/* ── Main content ── */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>

          {/* Top bar */}
          <header style={{
            background: 'var(--surface)',
            borderBottom: '1px solid var(--border)',
            padding: '10px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 0,
            zIndex: 40,
            boxShadow: '0 1px 0 var(--border)',
          }}>
            {/* Hamburger (mobile) */}
            <button
              onClick={() => setMenuOpen(true)}
              className="mobile-menu-btn"
              style={{
                background: 'none', border: 'none',
                color: 'var(--text-muted)',
                padding: '6px', borderRadius: '8px',
                display: 'flex', alignItems: 'center',
              }}
            >
              <Menu size={22} />
            </button>

            {/* Logo — mobile only */}
            <div style={{ fontSize: '15px', fontWeight: '800', color: 'var(--green)' }} className="mobile-logo">
              💎 Ice Diamonds
            </div>

            <div style={{ marginRight: 'auto' }}>
              <MonthSelector />
            </div>
          </header>

          {/* Summary strip */}
          <SummaryStrip />

          {/* Page content */}
          <main style={{ flex: 1, padding: '20px 16px 100px' }}>
            {children}
          </main>
        </div>

        {/* ── Bottom nav (mobile) ── */}
        <nav
          className="bottom-nav"
          style={{
            position: 'fixed',
            bottom: 0, left: 0, right: 0,
            background: 'var(--surface)',
            borderTop: '1px solid var(--border)',
            display: 'flex',
            zIndex: 50,
            boxShadow: '0 -2px 12px rgba(0,0,0,0.06)',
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
                  padding: '8px 2px 6px',
                  color: active ? 'var(--green)' : 'var(--text-light)',
                  textDecoration: 'none',
                  fontSize: '9px',
                  gap: '3px',
                  fontWeight: active ? '600' : '400',
                  transition: 'color 0.15s',
                }}
              >
                <Icon size={20} strokeWidth={active ? 2.5 : 1.8} />
                {label}
              </Link>
            )
          })}
        </nav>
      </div>

      <style>{`
        /* Desktop: sidebar always visible, bottom nav hidden */
        @media (min-width: 768px) {
          #app-sidebar {
            transform: translateX(0) !important;
            box-shadow: none !important;
          }
          .desktop-sidebar-spacer { display: block !important; }
          .bottom-nav { display: none !important; }
          .mobile-menu-btn { display: none !important; }
          .mobile-logo { display: none !important; }
          main { padding-bottom: 24px !important; }
        }
        /* Mobile */
        @media (max-width: 767px) {
          .md-hide-close { display: flex !important; }
        }
        @media (min-width: 768px) {
          .md-hide-close { display: none !important; }
        }
      `}</style>
    </MonthProvider>
  )
}
