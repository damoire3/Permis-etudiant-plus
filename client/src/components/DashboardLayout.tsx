import { useState, type ReactNode } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { LayoutDashboard, Users, Image, ShieldCheck, LogOut, Car, Menu, X, Activity } from 'lucide-react'
import { useAuth } from '../context/useAuth'

const navItems = [
  { label: 'Tableau de bord', icon: LayoutDashboard, path: '/dashboard' },
  { label: 'Inscrits', icon: Users, path: '/dashboard/inscrits' },
  { label: 'Affiches', icon: Image, path: '/dashboard/affiches' },
]

const superAdminItems = [
  { label: 'Admins', icon: ShieldCheck, path: '/dashboard/admins' },
  { label: 'Logs activité', icon: Activity, path: '/dashboard/logs' },
]

const styles = `
  .desktop-sidebar { display: flex; }
  .topbar-burger { display: none !important; }
  @media (max-width: 768px) {
    .desktop-sidebar { display: none !important; }
    .topbar-burger { display: flex !important; }
    .dashboard-main { padding: 16px !important; }
  }
`

interface SidebarProps {
  onNavigate: (path: string) => void
  onLogout: () => void
  currentPath: string
  adminNom: string
  adminRole: string
  onClose?: () => void
}

const Sidebar = ({ onNavigate, onLogout, currentPath, adminNom, adminRole, onClose }: SidebarProps) => {
  const allItems = adminRole === 'super_admin' ? [...navItems, ...superAdminItems] : navItems

  return (
    <div style={{
      width: 240, minHeight: '100vh', background: '#0f2744',
      display: 'flex', flexDirection: 'column', padding: '24px 16px',
      position: 'fixed', top: 0, left: 0, zIndex: 50
    }}>
      {/* Logo + close mobile */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 40, padding: '0 8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, background: '#1e3a5f', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Car size={20} color="#fff" />
          </div>
          <div>
            <p style={{ color: '#fff', fontWeight: 700, fontSize: 15, margin: 0 }}>Permis Bénin</p>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, margin: 0 }}>Administration</p>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.5)', padding: 4 }}>
            <X size={18} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1 }}>
        {allItems.map(item => {
          const active = currentPath === item.path
          return (
            <button key={item.path}
              onClick={() => onNavigate(item.path)}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 12,
                padding: '11px 12px', borderRadius: 10, border: 'none', cursor: 'pointer',
                marginBottom: 4, textAlign: 'left',
                background: active ? 'rgba(255,255,255,0.12)' : 'transparent',
                color: active ? '#fff' : 'rgba(255,255,255,0.55)',
                fontWeight: active ? 600 : 400, fontSize: 14,
                transition: 'all 0.15s'
              }}
              onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'rgba(255,255,255,0.06)' }}
              onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent' }}
            >
              <item.icon size={18} />
              {item.label}
            </button>
          )
        })}
      </nav>

      {/* Admin info + logout */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 16 }}>
        <div style={{ padding: '0 8px', marginBottom: 12 }}>
          <p style={{ color: '#fff', fontSize: 13, fontWeight: 600, margin: 0 }}>{adminNom}</p>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, margin: '2px 0 0' }}>
            {adminRole === 'super_admin' ? 'Super Admin' : 'Admin'}
          </p>
        </div>
        <button onClick={onLogout}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 12,
            padding: '10px 12px', borderRadius: 10, border: 'none', cursor: 'pointer',
            background: 'transparent', color: 'rgba(255,255,255,0.55)', fontSize: 14,
            transition: 'all 0.15s'
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <LogOut size={18} />
          Se déconnecter
        </button>
      </div>
    </div>
  )
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { admin, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleNavigate = (path: string) => {
    navigate(path)
    setSidebarOpen(false)
  }

  const allItems = admin?.role === 'super_admin' ? [...navItems, ...superAdminItems] : navItems
  const currentLabel = allItems.find(i => i.path === location.pathname)?.label || 'Dashboard'

  return (
    <>
      <style>{styles}</style>
      <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc', fontFamily: 'Inter, system-ui, sans-serif' }}>

        {/* Sidebar desktop */}
        <div className="desktop-sidebar" style={{ width: 240, flexShrink: 0 }}>
          <Sidebar
            onNavigate={handleNavigate}
            onLogout={handleLogout}
            currentPath={location.pathname}
            adminNom={admin?.nom ?? ''}
            adminRole={admin?.role ?? 'admin'}
          />
        </div>

        {/* Mobile overlay */}
        {sidebarOpen && (
          <div onClick={() => setSidebarOpen(false)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 40 }} />
        )}

        {/* Sidebar mobile */}
        {sidebarOpen && (
          <Sidebar
            onNavigate={handleNavigate}
            onLogout={handleLogout}
            currentPath={location.pathname}
            adminNom={admin?.nom ?? ''}
            adminRole={admin?.role ?? 'admin'}
            onClose={() => setSidebarOpen(false)}
          />
        )}

        {/* Main */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>

          {/* Topbar */}
          <div style={{ background: '#fff', borderBottom: '1px solid #e2e8f0', padding: '0 16px', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 30 }}>
            <button className="topbar-burger" onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', alignItems: 'center', padding: 4 }}>
              <Menu size={22} color="#374151" />
            </button>
            <p style={{ fontSize: 14, fontWeight: 600, color: '#374151', margin: 0 }}>{currentLabel}</p>
            <div style={{ width: 32, height: 32, background: '#1e3a5f', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <span style={{ color: '#fff', fontSize: 13, fontWeight: 700 }}>{admin?.nom?.[0] ?? 'A'}</span>
            </div>
          </div>

          {/* Page content */}
          <main className="dashboard-main" style={{ flex: 1, padding: '28px 24px', width: '100%', boxSizing: 'border-box', overflowX: 'hidden' }}>
            {children}
          </main>
        </div>
      </div>
    </>
  )
}