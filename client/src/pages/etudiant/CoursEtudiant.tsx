import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock, CheckCircle, ChevronRight, BookOpen, Award, AlertTriangle } from 'lucide-react'
import EtudiantLayout from './EtudiantLayout'
import apiEtudiant from '../../services/apiEtudiant'
import type { Chapitre } from '../../types'

const styles = `
  .cours-list { display: flex; flex-direction: column; gap: 10px; }
  .cours-item {
    display: flex;
    align-items: center;
    gap: 16px;
    justify-content: space-between;
    background: var(--white);
    border-radius: 14px;
    border: 1.5px solid var(--gray-200);
    padding: 16px 20px;
    cursor: pointer;
    transition: all 0.2s;
  }
  .cours-item:hover:not(.locked) {
    border-color: var(--green);
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(46,125,50,0.08);
  }
  .cours-item.locked { opacity: 0.55; cursor: not-allowed; }
  .cours-item.termine { border-color: var(--green); background: var(--green-pale); }
  @media (max-width: 480px) {
    .cours-item { padding: 14px 14px; gap: 12px; }
    .cours-badge { display: none !important; }
  }
`

export default function CoursEtudiant() {
  const [chapitres, setChapitres] = useState<Chapitre[]>([])
  const [loading, setLoading] = useState(true)
  const [erreur, setErreur] = useState('')
  const navigate = useNavigate()

useEffect(() => {
  const fetchCours = async () => {
    try {
      const { data } = await apiEtudiant.get('/cours')
      setChapitres(data)
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err) {
        const axiosErr = err as {
          response?: {
            data?: {
              error?: string
            }
          }
        }

        setErreur(
          axiosErr.response?.data?.error || 'Accès non autorisé'
        )
      } else {
        setErreur('Erreur de chargement')
      }
    } finally {
      setLoading(false)
    }
  }

  void fetchCours()
}, [])

  const termines = chapitres.filter(c => c.progression?.termine).length
  const progression = chapitres.length > 0 ? Math.round((termines / chapitres.length) * 100) : 0

  if (loading) return (
    <EtudiantLayout>
      <div style={{ textAlign: 'center', padding: 60 }}>
        <div style={{ width: 40, height: 40, border: '3px solid var(--green-pale)', borderTop: '3px solid var(--green)', borderRadius: '50%', margin: '0 auto' }} />
      </div>
    </EtudiantLayout>
  )

  if (erreur) return (
    <EtudiantLayout>
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ width: 64, height: 64, background: 'var(--bg-refuse)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <AlertTriangle size={28} color="var(--color-refuse)" />
        </div>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--gray-900)', marginBottom: 8 }}>Accès non disponible</h2>
        <p style={{ fontSize: 15, color: 'var(--gray-500)', maxWidth: 380, margin: '0 auto 24px', lineHeight: 1.6 }}>{erreur}</p>
        <button onClick={() => navigate('/espace-etudiant/profil')} className="btn-primary">
          Voir mon dossier
        </button>
      </div>
    </EtudiantLayout>
  )

  return (
    <>
      <style>{styles}</style>
      <EtudiantLayout>
        <div>
          <div style={{ marginBottom: 24 }}>
            <h1 style={{ fontSize: 'clamp(20px, 4vw, 26px)', fontWeight: 800, color: 'var(--gray-900)', marginBottom: 4 }}>Mes cours</h1>
            <p style={{ color: 'var(--gray-500)', fontSize: 15 }}>Code de la route — Manuel officiel DGTT Bénin</p>
          </div>

          {/* Progression globale */}
          <div style={{ background: 'var(--white)', borderRadius: 16, border: '1px solid var(--gray-200)', padding: '20px', marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <BookOpen size={18} color="var(--green)" />
                <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--gray-900)' }}>Progression globale</span>
              </div>
              <span style={{ fontSize: 20, fontWeight: 800, color: 'var(--green)' }}>{progression}%</span>
            </div>
            <div className="progress-bar">
              <div className="progress-bar-fill" style={{ width: `${progression}%` }} />
            </div>
            <p style={{ marginTop: 8, fontSize: 13, color: 'var(--gray-500)' }}>
              {termines} / {chapitres.length} chapitres terminés
            </p>
          </div>

          {/* Liste chapitres */}
          <div className="cours-list">
            {chapitres.map((chapitre, index) => {
              const termine = chapitre.progression?.termine
              const score = chapitre.progression?.score
              const accessible = index === 0 || chapitres[index - 1]?.progression?.termine

              return (
                <div key={chapitre.id}
                  className={`cours-item${!accessible ? ' locked' : ''}${termine ? ' termine' : ''}`}
                  onClick={() => accessible && navigate(`/espace-etudiant/cours/${chapitre.id}`)}>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1, minWidth: 0 }}>
                    {/* Icône */}
                    <div style={{ width: 44, height: 44, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, background: termine ? 'var(--green)' : accessible ? 'var(--green-pale)' : 'var(--gray-100)' }}>
                      {termine
                        ? <CheckCircle size={20} color="#fff" />
                        : accessible
                          ? <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--green)' }}>{chapitre.numero}</span>
                          : <Lock size={16} color="var(--gray-400)" />}
                    </div>

                    {/* Titre */}
                    <div style={{ minWidth: 0 }}>
                      <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 3 }}>
                        Chapitre {chapitre.numero}
                      </p>
                      <p style={{ fontSize: 15, fontWeight: 600, color: accessible ? 'var(--gray-900)' : 'var(--gray-400)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {chapitre.titre}
                      </p>
                      {score !== null && score !== undefined && (
                        <p style={{ fontSize: 12, color: termine ? 'var(--color-accepte)' : 'var(--color-attente)', marginTop: 2 }}>
                          Score : {score}% {termine ? '✓' : '— Réessaie !'}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Badge */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                    {termine && (
                      <div className="cours-badge" style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'var(--green)', borderRadius: 100, padding: '4px 12px' }}>
                        <Award size={12} color="#fff" />
                        <span style={{ fontSize: 11, fontWeight: 700, color: '#fff' }}>Terminé</span>
                      </div>
                    )}
                    {accessible && !termine && (
                      <div className="cours-badge" style={{ background: 'var(--green-pale)', borderRadius: 100, padding: '4px 12px' }}>
                        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--green)' }}>Commencer</span>
                      </div>
                    )}
                    {accessible && <ChevronRight size={18} color="var(--gray-400)" />}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </EtudiantLayout>
    </>
  )
}
