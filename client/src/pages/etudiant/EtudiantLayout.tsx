import { type ReactNode } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Car, BookOpen, User, LogOut, Home } from 'lucide-react'
import { useEtudiant } from '../../context/useEtudiant'

const navItems = [
  { label: 'Accueil', icon: Home, path: '/espace-etudiant/profil' },
  { label: 'Mes cours', icon: BookOpen, path: '/espace-etudiant/cours' },
  { label: 'Mon profil', icon: User, path: '/espace-etudiant/parametres' },
]

const styles = `
  .etudiant-topbar {
    background: var(--white);
    border-bottom: 1px solid var(--gray-200);
    padding: 0 5%;
    height: 64px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    position: sticky;
    top: 0;
    z-index: 50;
  }

  .etudiant-nav-desktop {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .etudiant-profile-desktop {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .etudiant-bottom-nav {
    display: none;
    position: fixed;
    bottom: 0; left: 0; right: 0;
    background: var(--white);
    border-top: 1px solid var(--gray-200);
    z-index: 50;
    padding-bottom: env(safe-area-inset-bottom);
  }

  .etudiant-main {
    max-width: 960px;
    margin: 0 auto;
    padding: 32px 5%;
    box-sizing: border-box;
  }

  @media (max-width: 768px) {
    .etudiant-nav-desktop { display: none !important; }
    .etudiant-profile-desktop { display: none !important; }
    .etudiant-bottom-nav { display: flex !important; }
    .etudiant-main { padding: 20px 4% 90px !important; }
  }

  .etudiant-nav-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 14px;
    border-radius: 8px;
    border: none;
    cursor: pointer;
    font-size: 14px;
    font-family: var(--font);
    transition: all 0.15s;
  }

  .etudiant-nav-btn.active {
    background: var(--green-pale);
    color: var(--green);
    font-weight: 600;
  }

  .etudiant-nav-btn:not(.active) {
    background: transparent;
    color: var(--gray-500);
  }

  .etudiant-nav-btn:not(.active):hover {
    background: var(--gray-100);
  }

  .etudiant-bottom-btn {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 10px 0;
    border: none;
    background: none;
    cursor: pointer;
    font-family: var(--font);
    transition: color 0.15s;
  }
`

export default function EtudiantLayout({ children }: { children: ReactNode }) {
  const { etudiant, logout } = useEtudiant()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/espace-etudiant')
  }

  return (
    <>
      <style>{styles}</style>
      <div style={{ minHeight: '100vh', background: 'var(--gray-50)', fontFamily: 'var(--font)' }}>

        {/* Topbar */}
        <nav className="etudiant-topbar">
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', flexShrink: 0 }} onClick={() => navigate('/')}>
            <div style={{ width: 36, height: 36, background: 'var(--green)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Car size={20} color="#fff" />
            </div>
            <div>
              <p style={{ margin: 0, fontWeight: 800, fontSize: 14, color: 'var(--green)', lineHeight: 1 }}>Permis Étudiant+</p>
              <p style={{ margin: 0, fontSize: 10, color: 'var(--gray-500)', lineHeight: 1.4 }}>Espace Étudiant</p>
            </div>
          </div>

          {/* Nav desktop */}
          <div className="etudiant-nav-desktop">
            {navItems.map(item => (
              <button key={item.path}
                className={`etudiant-nav-btn${location.pathname === item.path ? ' active' : ''}`}
                onClick={() => navigate(item.path)}>
                <item.icon size={16} />
                {item.label}
              </button>
            ))}
          </div>

          {/* Profil + logout desktop */}
          <div className="etudiant-profile-desktop">
            <div style={{ textAlign: 'right' }}>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: 'var(--gray-900)' }}>{etudiant?.nom}</p>
              <p style={{ margin: 0, fontSize: 11, color: 'var(--gray-400)' }}>{etudiant?.telephone}</p>
            </div>
            <button onClick={handleLogout}
              style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--gray-100)', color: 'var(--gray-500)', border: 'none', borderRadius: 8, padding: '8px 12px', fontSize: 13, cursor: 'pointer', fontFamily: 'var(--font)', flexShrink: 0 }}>
              <LogOut size={15} /> Déco
            </button>
          </div>

          {/* Nom étudiant mobile (topbar) */}
          <div style={{ display: 'none' }} className="mobile-name">
            <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: 'var(--gray-900)' }}>{etudiant?.nom?.split(' ')[0]}</p>
          </div>
        </nav>

        {/* Contenu */}
        <main className="etudiant-main">
          {children}
        </main>

        {/* Bottom nav mobile */}
        <div className="etudiant-bottom-nav">
          {navItems.map(item => {
            const active = location.pathname === item.path
            return (
              <button key={item.path}
                className="etudiant-bottom-btn"
                onClick={() => navigate(item.path)}
                style={{ color: active ? 'var(--green)' : 'var(--gray-400)' }}>
                <item.icon size={22} />
                <span style={{ fontSize: 11, fontWeight: active ? 700 : 400 }}>{item.label}</span>
              </button>
            )
          })}
          <button className="etudiant-bottom-btn" onClick={handleLogout} style={{ color: 'var(--gray-400)' }}>
            <LogOut size={22} />
            <span style={{ fontSize: 11 }}>Déco</span>
          </button>
        </div>

      </div>
    </>
  )
}