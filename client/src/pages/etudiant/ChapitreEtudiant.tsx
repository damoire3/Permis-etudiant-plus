import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, CheckCircle, XCircle, Send, RotateCcw } from 'lucide-react'
import EtudiantLayout from './EtudiantLayout'
import apiEtudiant from '../../services/apiEtudiant'
import type { ChapitreDetail, ResultatQCM } from '../../types'

type Phase = 'cours' | 'qcm' | 'resultat'

export default function ChapitreEtudiant() {
  const { chapitreId } = useParams<{ chapitreId: string }>()
  const navigate = useNavigate()
  const [chapitre, setChapitre] = useState<ChapitreDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [phase, setPhase] = useState<Phase>('cours')
  const [reponses, setReponses] = useState<Record<string, string>>({})
  const [resultat, setResultat] = useState<ResultatQCM | null>(null)
  const [submitting, setSubmitting] = useState(false)

useEffect(() => {
  const fetchChapitre = async () => {
    try {
      const { data } = await apiEtudiant.get(`/cours/${chapitreId}`)
      setChapitre(data)
    } catch {
      navigate('/espace-etudiant/cours')
    } finally {
      setLoading(false)
    }
  }

  void fetchChapitre()
}, [chapitreId, navigate])

  const handleReponse = (questionId: string, option: string) => {
    if (resultat) return
    setReponses(prev => ({ ...prev, [questionId]: option }))
  }

  const handleSoumettre = async () => {
    if (!chapitre) return
    const nonRepondues = chapitre.questions.filter(q => !reponses[q.id])
    if (nonRepondues.length > 0) {
      alert(`Réponds à toutes les questions (${nonRepondues.length} restante${nonRepondues.length > 1 ? 's' : ''})`)
      return
    }
    setSubmitting(true)
    try {
      const { data } = await apiEtudiant.post(`/cours/${chapitreId}/soumettre`, { reponses })
      setResultat(data)
      setPhase('resultat')
    } catch {
      alert('Erreur lors de la soumission')
    } finally {
      setSubmitting(false)
    }
  }

  const handleReessayer = () => {
    setReponses({})
    setResultat(null)
    setPhase('qcm')
  }

  if (loading) return (
    <EtudiantLayout>
      <p style={{ textAlign: 'center', color: 'var(--gray-400)', padding: 40 }}>Chargement...</p>
    </EtudiantLayout>
  )

  if (!chapitre) return null

  return (
    <EtudiantLayout>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>

        {/* Breadcrumb */}
        <button onClick={() => navigate('/espace-etudiant/cours')}
          style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: 'var(--gray-500)', cursor: 'pointer', fontSize: 14, marginBottom: 24, padding: 0, fontFamily: 'var(--font)' }}>
          <ChevronLeft size={18} /> Retour aux cours
        </button>

        {/* Titre */}
        <div style={{ marginBottom: 28 }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--green)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 6px' }}>
            Chapitre {chapitre.numero}
          </p>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: 'var(--gray-900)', margin: '0 0 16px' }}>{chapitre.titre}</h1>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 4, background: 'var(--gray-100)', borderRadius: 10, padding: 4, width: 'fit-content' }}>
            {(['cours', 'qcm'] as Phase[]).map(p => (
              <button key={p} onClick={() => p === 'qcm' ? setPhase('qcm') : setPhase('cours')}
                style={{ padding: '8px 20px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: phase === p ? 600 : 400, background: phase === p ? 'var(--white)' : 'transparent', color: phase === p ? 'var(--gray-900)' : 'var(--gray-500)', fontFamily: 'var(--font)', boxShadow: phase === p ? '0 1px 4px rgba(0,0,0,0.08)' : 'none' }}>
                {p === 'cours' ? '📖 Cours' : '✏️ QCM'}
              </button>
            ))}
          </div>
        </div>

        {/* CONTENU DU COURS */}
        {phase === 'cours' && (
          <div>
            <div style={{ background: 'var(--white)', borderRadius: 16, border: '1px solid var(--gray-200)', padding: '28px 32px', marginBottom: 24 }}>
              <div style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--gray-700)', whiteSpace: 'pre-wrap' }}>
                {chapitre.contenu}
              </div>
            </div>
            <button onClick={() => setPhase('qcm')} className="btn-primary"
              style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              Passer au QCM →
            </button>
          </div>
        )}

        {/* QCM */}
        {(phase === 'qcm' || phase === 'resultat') && (
          <div>
            {phase === 'resultat' && resultat && (
              <div style={{
                background: resultat.termine ? 'var(--bg-accepte)' : 'var(--bg-refuse)',
                border: `2px solid ${resultat.termine ? 'var(--color-accepte)' : 'var(--color-refuse)'}`,
                borderRadius: 16, padding: '20px 24px', marginBottom: 24, textAlign: 'center'
              }}>
                <p style={{ fontSize: 32, fontWeight: 900, color: resultat.termine ? 'var(--color-accepte)' : 'var(--color-refuse)', margin: '0 0 8px' }}>
                  {resultat.score}%
                </p>
                <p style={{ fontSize: 16, fontWeight: 700, color: resultat.termine ? 'var(--color-accepte)' : 'var(--color-refuse)', margin: '0 0 4px' }}>
                  {resultat.termine ? '🎉 Chapitre validé !' : '📚 Score insuffisant'}
                </p>
                <p style={{ fontSize: 14, color: 'var(--gray-700)', margin: 0 }}>
                  {resultat.correct} bonne{resultat.correct > 1 ? 's' : ''} réponse{resultat.correct > 1 ? 's' : ''} sur {resultat.total} — Minimum requis : 70%
                </p>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {chapitre.questions.map((question, idx) => {
                const reponseDonnee = reponses[question.id]
                const correction = resultat?.corrections[question.id]

                return (
                  <div key={question.id} style={{ background: 'var(--white)', borderRadius: 16, border: '1px solid var(--gray-200)', padding: '20px 24px' }}>
                    <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--gray-900)', marginBottom: 16 }}>
                      <span style={{ color: 'var(--green)', marginRight: 8 }}>{idx + 1}.</span>
                      {question.question}
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {question.options.map(option => {
                        let className = 'qcm-option'
                        if (correction) {
                          if (option === correction.bonne_reponse) className += ' correct'
                          else if (option === reponseDonnee && !correction.correct) className += ' incorrect'
                        } else if (reponseDonnee === option) {
                          className += ' selected'
                        }

                        return (
                          <button key={option} className={className}
                            onClick={() => handleReponse(question.id, option)}
                            style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            {correction && option === correction.bonne_reponse && <CheckCircle size={16} color="var(--color-accepte)" />}
                            {correction && option === reponseDonnee && !correction.correct && <XCircle size={16} color="var(--color-refuse)" />}
                            {!correction && reponseDonnee === option && (
                              <div style={{ width: 16, height: 16, borderRadius: '50%', background: 'var(--green)', flexShrink: 0 }} />
                            )}
                            {!correction && reponseDonnee !== option && (
                              <div style={{ width: 16, height: 16, borderRadius: '50%', border: '2px solid var(--gray-200)', flexShrink: 0 }} />
                            )}
                            {option}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Boutons */}
            <div style={{ marginTop: 24, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {phase === 'qcm' && !resultat && (
                <button onClick={handleSoumettre} disabled={submitting} className="btn-primary"
                  style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Send size={16} /> {submitting ? 'Envoi...' : 'Soumettre mes réponses'}
                </button>
              )}
              {phase === 'resultat' && resultat && !resultat.termine && (
                <button onClick={handleReessayer} className="btn-primary"
                  style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--color-attente)' }}>
                  <RotateCcw size={16} /> Réessayer
                </button>
              )}
              {phase === 'resultat' && resultat?.termine && (
                <button onClick={() => navigate('/espace-etudiant/cours')} className="btn-primary"
                  style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  ← Retour aux cours
                </button>
              )}
              <button onClick={() => setPhase('cours')} className="btn-secondary">
                Revoir le cours
              </button>
            </div>
          </div>
        )}
      </div>
    </EtudiantLayout>
  )
}
