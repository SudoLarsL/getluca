'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Users, FileText, Building2, BarChart3, Settings } from 'lucide-react'

const items = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/clients', label: 'Klanten', icon: Users },
  { href: '/dashboard/invoices', label: 'Facturen', icon: FileText },
  { href: '/dashboard/reports', label: 'Rapportages', icon: BarChart3 },
  { href: '/dashboard/office', label: 'Kantoor', icon: Building2 },
  { href: '/dashboard/settings', label: 'Instellingen', icon: Settings },
]

interface SidebarProps {
  officeName?: string
  brandColor?: string
  logoUrl?: string
}

export default function Sidebar({ officeName = 'Luca', brandColor = '#6366f1', logoUrl }: SidebarProps) {
  const pathname = usePathname()

  return (
    <aside className="w-64 min-h-screen bg-zinc-900 border-r border-zinc-800 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <div 
            className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold text-lg flex-shrink-0 overflow-hidden"
            style={{ backgroundColor: brandColor }}
          >
            {logoUrl ? (
              <img src={logoUrl} alt="" className="w-full h-full object-cover" />
            ) : (
              officeName.charAt(0).toUpperCase()
            )}
          </div>
          <div>
            <p className="font-semibold text-white text-sm">{officeName}</p>
            <p className="text-xs text-zinc-500">Powered by Luca</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                active
                  ? 'text-white bg-white/10'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon size={18} />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-zinc-800">
        <p className="text-xs text-zinc-600 text-center">Luca v1.0 MVP</p>
      </div>
    </aside>
  )
}
