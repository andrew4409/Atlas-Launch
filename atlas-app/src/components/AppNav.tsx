'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { cn } from '@/lib/cn'

interface AppNavProps {
  user: {
    email: string
    name?: string | null
    personaType: string | null
  }
}

const NAV_ITEMS = [
  { href: '/dashboard',  label: 'My Trips' },
  { href: '/plan',       label: 'Plan a Trip' },
  { href: '/discover',   label: 'Discover' },
  { href: '/community',  label: 'Community' },
  { href: '/saved',      label: 'Saved' },
]

function HamburgerIcon({ open }: { open: boolean }) {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      {open ? (
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
      ) : (
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
      )}
    </svg>
  )
}

export function AppNav({ user }: AppNavProps) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  // Close drawer on route change
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  const navContent = (
    <>
      {/* Brand */}
      <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
        <span className="text-xl font-bold text-slate-900 tracking-tight">Atlas</span>
        {/* Close button — mobile only */}
        <button
          onClick={() => setOpen(false)}
          className="md:hidden p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
          aria-label="Close menu"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {NAV_ITEMS.map(({ href, label }) => {
          const active = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                active
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              )}
            >
              {label}
            </Link>
          )
        })}
      </nav>

      {/* User section */}
      <div className="px-4 py-4 border-t border-slate-100 space-y-2">
        {user.personaType && (
          <p className="text-xs text-slate-400 px-2 truncate">{user.personaType}</p>
        )}
        <div className="px-2">
          <p className="text-sm font-medium text-slate-700 truncate">
            {user.name ?? user.email}
          </p>
          <p className="text-xs text-slate-400 truncate">{user.email}</p>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: '/' })}
          className="w-full text-left px-3 py-2 text-sm text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
        >
          Sign out
        </button>
      </div>
    </>
  )

  return (
    <>
      {/* ── Mobile top bar ───────────────────────────────────────────────────── */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-14 bg-white border-b border-slate-200 flex items-center gap-3 px-4 z-20">
        <button
          onClick={() => setOpen(true)}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-50 transition-colors"
          aria-label="Open menu"
        >
          <HamburgerIcon open={false} />
        </button>
        <span className="text-lg font-bold text-slate-900 tracking-tight">Atlas</span>
      </header>

      {/* ── Mobile overlay backdrop ──────────────────────────────────────────── */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-30 md:hidden"
          onClick={() => setOpen(false)}
          aria-hidden
        />
      )}

      {/* ── Sidebar ─────────────────────────────────────────────────────────── */}
      {/* Desktop: always visible. Mobile: slides in when open. */}
      <aside
        className={cn(
          'fixed top-0 left-0 h-screen w-64 bg-white border-r border-slate-200 flex flex-col z-40',
          'transition-transform duration-200 ease-in-out',
          'md:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        )}
      >
        {navContent}
      </aside>
    </>
  )
}
