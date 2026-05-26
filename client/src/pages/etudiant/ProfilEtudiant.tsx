import { useEffect, useState} from 'react'
import { CheckCircle, Clock, XCircle, BookOpen, Award, AlertCircle, RefreshCw } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import EtudiantLayout from './EtudiantLayout'
import apiEtudiant from '../../services/apiEtudiant'
import { useEtudiant } from '../../context/useEtudiant'
import type { InscriptionEtudiant } from '../../types'

const styles = `
  .profil-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    margin-bottom: 20px;
  }
  @media (max-width: 640px) {
    .profil-grid { grid-template-columns: 1fr !important; }
  }
`

const STATUT_INFO: Record<string, { label: string, color: string, bg: string, icon: React.ReactElement, message: string }> = {
  en_attente: {
    label: 'Dossier en attente',
    color: 'var(--color-attente)', bg: 'var(--bg-attente)',
    icon: <Clock size={18} />,
    message: "Ton dossier est en cours d'examen. Tu recevras une notification dès qu'il sera traité."
  },
  accepte: {
    label: 'Dossier accepté',
    color: 'var(--color-accepte)', bg: 'var(--bg-accepte)',
    icon: <CheckCircle size={18} />,
    message: "Ton dossier a été accepté ! Tu seras bientôt mis en formation."
  },
  refuse: {
    label: 'Dossier refusé',
    color: 'var(--color-refuse)', bg: 'var(--bg-refuse)',
    icon: <XCircle size={18} />,
    message: "Ton dossier a été refusé. Contacte l'équipe pour plus d'informations."
  },
  en_formation: {
    label: 'En formation',
    color: 'var(--color-formation)', bg: 'var(--bg-formation)',
    icon: <BookOpen size={18} />,
    message: "Tu es en formation ! Accède à tes cours et commence à apprendre."
  },
  compose: {
    label: 'A composé',
    color: 'var(--color-compose)', bg: 'var(--bg-compose)',
    icon: <Award size={18} />,
    message: "Tu as passé l'examen. En attente des résultats officiels."
  },
}

const RESULTAT_INFO: Record<string, { label: string, color: string, bg: string }> = {
  non_compose: { label: 'Examen non encore passé', color: 'var(--gray-500)', bg: 'var(--gray-100)' },
  admis: { label: '🎉 Admis — Félicitations !', color: 'var(--color-admis)', bg: 'var(--bg-admis)' },
  echoue: { label: 'Échoué — Courage !', color: 'var(--color-echoue)', bg: 'var(--bg-echoue)' },
}

export default function ProfilEtudiant() {
  const [profil, setProfil] = useState<InscriptionEtudiant | null>(null)
  const [loading, setLoading] = useState(true)
  const { etudiant } = useEtudiant()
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

  if (loading) return (
    <EtudiantLayout>
      <div style={{ textAlign: 'center', padding: 60 }}>
        <div style={{ width: 40, height: 40, border: '3px solid var(--green-pale)', borderTop: '3px solid var(--green)', borderRadius: '50%', margin: '0 auto', animation: 'spin 1s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    </EtudiantLayout>
  )

  const statutInfo = STATUT_INFO[profil?.statut ?? 'en_attente']
  const resultatInfo = RESULTAT_INFO[profil?.resultat_examen ?? 'non_compose']
  const paiements = profil?.paiements ?? []

  return (
    <>
      <style>{styles}</style>
      <EtudiantLayout>
        <div>

          {/* Bienvenue */}
          <div style={{ marginBottom: 24 }}>
            <h1 style={{ fontSize: 'clamp(20px, 4vw, 26px)', fontWeight: 800, color: 'var(--gray-900)', marginBottom: 4 }}>
              Bonjour, {profil?.nom?.split(' ')[0]} 👋
            </h1>
            <p style={{ color: 'var(--gray-500)', fontSize: 15 }}>Voici l'état de ton dossier et de ta formation</p>
          </div>

          {/* Statut dossier */}
          <div style={{ background: statutInfo.bg, border: `1.5px solid ${statutInfo.color}`, borderRadius: 16, padding: '18px 20px', marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
              <div style={{ color: statutInfo.color, flexShrink: 0, marginTop: 2 }}>{statutInfo.icon}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontWeight: 700, fontSize: 16, color: statutInfo.color, marginBottom: 6 }}>{statutInfo.label}</p>
                <p style={{ fontSize: 14, color: 'var(--gray-700)', lineHeight: 1.6 }}>{statutInfo.message}</p>
                {profil?.statut === 'en_formation' && (
                  <button onClick={() => navigate('/espace-etudiant/cours')} className="btn-primary"
                    style={{ marginTop: 14, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 20px', fontSize: 14 }}>
                    <BookOpen size={16} /> Accéder à mes cours
                  </button>
                )}
                {/* Réinscription si échoué */}
                {profil?.resultat_examen === 'echoue' && (
                  <div style={{ marginTop: 12, background: 'rgba(0,0,0,0.05)', borderRadius: 10, padding: '12px 14px', display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                    <RefreshCw size={15} color={statutInfo.color} style={{ flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--gray-900)', marginBottom: 2 }}>Tu peux te réinscrire à une prochaine vague</p>
                      <p style={{ fontSize: 12, color: 'var(--gray-500)', lineHeight: 1.5 }}>Contacte l'équipe sur WhatsApp pour t'inscrire à la prochaine vague disponible.</p>
                      <a href="https://wa.me/22901XXXXXXXX" target="_blank" rel="noreferrer"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#25D366', color: '#fff', borderRadius: 7, padding: '7px 14px', fontSize: 12, fontWeight: 600, textDecoration: 'none', marginTop: 8 }}>
                        Contacter sur WhatsApp →
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Grille infos */}
          <div className="profil-grid">

            {/* Infos personnelles */}
            <div style={{ background: 'var(--white)', borderRadius: 16, border: '1px solid var(--gray-200)', padding: '20px' }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 16 }}>Mon inscription</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {[
                  ['Nom complet', profil?.nom],
                  ['Téléphone', profil?.telephone],
                  ['Ville', profil?.ville],
                  ['Catégorie', profil?.categorie],
                  ['Créneau', profil?.creneau],
                  ['Vague', profil?.vagues ? `${profil.vagues.numero}ᵉ vague` : '—'],
                ].map(([label, value]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--gray-100)' }}>
                    <span style={{ fontSize: 13, color: 'var(--gray-500)' }}>{label}</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--gray-900)', textAlign: 'right', maxWidth: '55%', wordBreak: 'break-word' }}>{value ?? '—'}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Paiements */}
            <div style={{ background: 'var(--white)', borderRadius: 16, border: '1px solid var(--gray-200)', padding: '20px' }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 16 }}>Mes paiements</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[1, 2, 3].map(t => {
                  const p = paiements.find(p => p.tranche === t)
                  const paye = p?.statut === 'paye'
                  return (
                    <div key={t} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: paye ? 'var(--bg-accepte)' : 'var(--gray-50)', borderRadius: 10, padding: '12px 14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {paye ? <CheckCircle size={16} color="var(--color-accepte)" /> : <Clock size={16} color="var(--color-attente)" />}
                        <span style={{ fontSize: 14, fontWeight: 500 }}>Tranche {t}</span>
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 700, color: paye ? 'var(--color-accepte)' : 'var(--color-attente)' }}>
                        {paye ? 'Payée ✓' : 'En attente'}
                      </span>
                    </div>
                  )
                })}
              </div>
              <div style={{ marginTop: 14, background: 'var(--yellow-light)', borderRadius: 10, padding: '10px 14px', display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <AlertCircle size={14} color="var(--yellow-dark)" style={{ flexShrink: 0, marginTop: 1 }} />
                <p style={{ fontSize: 12, color: 'var(--yellow-dark)', lineHeight: 1.5 }}>
                  Contacte l'équipe sur WhatsApp pour régler tes tranches.
                </p>
              </div>
            </div>
          </div>

          {/* Résultat examen */}
          <div style={{ background: resultatInfo.bg, border: `1px solid ${resultatInfo.color}`, borderRadius: 14, padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Résultat examen</p>
              <p style={{ fontSize: 18, fontWeight: 800, color: resultatInfo.color }}>{resultatInfo.label}</p>
            </div>
            {profil?.a_compose && (
              <div style={{ background: 'var(--bg-compose)', border: '1px solid var(--color-compose)', borderRadius: 8, padding: '6px 14px' }}>
                <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-compose)' }}>A composé ✓</p>
              </div>
            )}
          </div>

        </div>
      </EtudiantLayout>
    </>
  )
}
