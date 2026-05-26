import { useEffect, useState } from 'react'
import { User, Phone, MapPin, Car, Clock, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import EtudiantLayout from './EtudiantLayout'
import apiEtudiant from '../../services/apiEtudiant'
import { useEtudiant } from '../../context/useEtudiant'
import type { InscriptionEtudiant } from '../../types'

export default function ParametresEtudiant() {
  const [profil, setProfil] = useState<InscriptionEtudiant | null>(null)
  const [loading, setLoading] = useState(true)
  const { etudiant, logout } = useEtudiant()
  const navigate = useNavigate()

useEffect(() => {
  const fetchProfil = async () => {
    try {
      const { data } = await apiEtudiant.get('/profil')
      setProfil(data)
    } catch {
      setProfil(etudiant)
    } finally {
      setLoading(false)
    }
  }

  void fetchProfil()
}, [etudiant])

  const handleLogout = () => {
    logout()
    navigate('/espace-etudiant')
  }

  if (loading) return (
    <EtudiantLayout>
      <div style={{ textAlign: 'center', padding: 60 }}>
        <div style={{ width: 40, height: 40, border: '3px solid var(--green-pale)', borderTop: '3px solid var(--green)', borderRadius: '50%', margin: '0 auto' }} />
      </div>
    </EtudiantLayout>
  )

  const infos = [
    { icon: <User size={16} color="var(--green)" />, label: 'Nom complet', value: profil?.nom },
    { icon: <Phone size={16} color="var(--green)" />, label: 'Téléphone', value: profil?.telephone },
    { icon: <MapPin size={16} color="var(--green)" />, label: 'Ville', value: profil?.ville },
    { icon: <Car size={16} color="var(--green)" />, label: 'Catégorie', value: profil?.categorie },
    { icon: <Clock size={16} color="var(--green)" />, label: 'Créneau', value: profil?.creneau },
  ]

  return (
    <EtudiantLayout>
      <div style={{ maxWidth: 520, margin: '0 auto' }}>
        <h1 style={{ fontSize: 'clamp(20px, 4vw, 24px)', fontWeight: 800, color: 'var(--gray-900)', marginBottom: 4 }}>Mon profil</h1>
        <p style={{ color: 'var(--gray-500)', fontSize: 15, marginBottom: 24 }}>Tes informations d'inscription</p>

        {/* Card profil */}
        <div style={{ background: 'var(--white)', borderRadius: 16, border: '1px solid var(--gray-200)', overflow: 'hidden', marginBottom: 16 }}>
          {/* Avatar */}
          <div style={{ background: 'linear-gradient(135deg, var(--green), var(--green-dark))', padding: '24px 20px', display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 56, height: 56, background: 'rgba(255,255,255,0.2)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <span style={{ fontSize: 24, fontWeight: 800, color: '#fff' }}>{profil?.nom?.[0] ?? 'E'}</span>
            </div>
            <div style={{ minWidth: 0 }}>
              <p style={{ fontSize: 18, fontWeight: 800, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{profil?.nom}</p>
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 2 }}>{profil?.telephone}</p>
            </div>
          </div>

          {/* Infos */}
          <div style={{ padding: '4px 0' }}>
            {infos.map(({ icon, label, value }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '13px 20px', borderBottom: '1px solid var(--gray-100)' }}>
                <div style={{ width: 34, height: 34, background: 'var(--green-pale)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {icon}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 11, color: 'var(--gray-400)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 2 }}>{label}</p>
                  <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--gray-900)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value ?? '—'}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Note */}
        <div style={{ background: 'var(--green-pale)', borderRadius: 12, padding: '12px 16px', border: '1px solid rgba(46,125,50,0.15)', marginBottom: 16 }}>
          <p style={{ fontSize: 13, color: 'var(--green-dark)', lineHeight: 1.6 }}>
            <strong>Note :</strong> Pour modifier tes informations, contacte l'équipe Permis Étudiant+ sur WhatsApp.
          </p>
        </div>

        {/* Bouton déconnexion */}
        <button onClick={handleLogout}
          style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, background: 'var(--bg-refuse)', color: 'var(--color-refuse)', border: '1px solid var(--color-refuse)', borderRadius: 12, padding: '12px', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)' }}>
          <LogOut size={16} /> Se déconnecter
        </button>
      </div>
    </EtudiantLayout>
  )
}