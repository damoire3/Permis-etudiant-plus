import { useEffect, useState, useCallback } from 'react'
import { Download, Search, X, ChevronUp, ChevronDown, Filter, CheckCircle, Clock, Edit2, Save, XCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import DashboardLayout from '../../components/DashboardLayout'
import api from '../../services/api'
import type { Inscription, Vague, Admin, StatutDossier, ResultatExamen } from '../../types'

type Tri = 'nom' | 'created_at' | 'ville' | 'statut'
type Ordre = 'asc' | 'desc'

const STATUTS_DOSSIER = [
  { value: 'en_attente', label: 'En attente', color: '#d97706', bg: '#fffbeb' },
  { value: 'accepte', label: 'Accepté', color: '#16a34a', bg: '#f0fdf4' },
  { value: 'refuse', label: 'Refusé', color: '#dc2626', bg: '#fef2f2' },
  { value: 'en_formation', label: 'En formation', color: '#0891b2', bg: '#ecfeff' },
  { value: 'compose', label: 'A composé', color: '#7c3aed', bg: '#f5f3ff' },
]

const RESULTATS_EXAMEN = [
  { value: 'non_compose', label: 'Non composé', color: '#94a3b8', bg: '#f8fafc' },
  { value: 'admis', label: 'Admis ✓', color: '#16a34a', bg: '#f0fdf4' },
  { value: 'echoue', label: 'Échoué ✗', color: '#dc2626', bg: '#fef2f2' },
]

const TRANCHES = [
  { value: '', label: 'Toutes' },
  { value: '1', label: 'T1 payée' },
  { value: '2', label: 'T2 payée' },
  { value: '3', label: 'T3 payée' },
]

const VILLES = ['Cotonou', 'Abomey-Calavi', 'Porto-Novo', 'Parakou', 'Ouidah', 'Pahou', 'Bohicon', 'Tori-Bossito']
const CATEGORIES = ['B', 'B_fongbe', 'A1', 'A2', 'A3', 'C', 'Cr', 'Dr']
const CRENEAUX = ['matin', 'apres-midi', 'soir', 'week-end', 'en-ligne']

const statutDossierConfig = (statut: string) =>
  STATUTS_DOSSIER.find(s => s.value === statut) ?? { label: statut, color: '#64748b', bg: '#f1f5f9' }

const resultatConfig = (resultat: string) =>
  RESULTATS_EXAMEN.find(r => r.value === resultat) ?? { label: resultat, color: '#64748b', bg: '#f1f5f9' }

interface ColHeaderProps {
  col: Tri; label: string; tri: Tri; ordre: Ordre; onTri: (col: Tri) => void
}

const ColHeader = ({ col, label, tri, ordre, onTri }: ColHeaderProps) => (
  <th onClick={() => onTri(col)}
    style={{ padding: '11px 12px', textAlign: 'left', fontWeight: 600, color: '#64748b', whiteSpace: 'nowrap', cursor: 'pointer', userSelect: 'none', fontSize: 12, textTransform: 'uppercase' as const, letterSpacing: '0.04em' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      {label}
      {tri === col ? ordre === 'asc' ? <ChevronUp size={13} /> : <ChevronDown size={13} /> : <ChevronDown size={13} color="#cbd5e1" />}
    </div>
  </th>
)

const Th = ({ label }: { label: string }) => (
  <th style={{ padding: '11px 12px', textAlign: 'left', fontWeight: 600, color: '#64748b', whiteSpace: 'nowrap', fontSize: 12, textTransform: 'uppercase' as const, letterSpacing: '0.04em' }}>{label}</th>
)

const styles = `
  .ins-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; border-radius: 14px; border: 1px solid #e2e8f0; background: #fff; }
  .ins-wrap table { min-width: 1300px; width: 100%; border-collapse: collapse; font-size: 13px; }
  .ins-row:hover td { background: #f8fafc; }
  .ins-row.editing td { background: #fffbeb !important; }
  .ins-input { border: 1.5px solid #2E7D32; border-radius: 6px; padding: 4px 8px; font-size: 13px; outline: none; background: #fff; width: 100%; box-sizing: border-box; }
  .ins-select { border: 1.5px solid #2E7D32; border-radius: 6px; padding: 4px 6px; font-size: 12px; outline: none; background: #fff; cursor: pointer; }
  .pay-btn { display: flex; align-items: center; gap: 4px; border: none; border-radius: 6px; padding: 4px 10px; font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap; }
  .stat-card { border-radius: 10px; padding: 12px 14px; cursor: pointer; transition: all 0.15s; border: 1px solid #e2e8f0; background: #fff; }
  .action-mini { border: none; border-radius: 4px; padding: 2px 7px; font-size: 10px; font-weight: 700; cursor: pointer; white-space: nowrap; }
  @media (max-width: 600px) {
    .ins-header { flex-direction: column !important; align-items: flex-start !important; }
    .ins-stats { grid-template-columns: repeat(3, 1fr) !important; }
  }
`

export default function Inscrits() {
  const [inscrits, setInscrits] = useState<Inscription[]>([])
  const [vague, setVague] = useState<Vague | null>(null)
  const [admins, setAdmins] = useState<Admin[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filtreVille, setFiltreVille] = useState('')
  const [filtreStatut, setFiltreStatut] = useState('')
  const [filtreTranche, setFiltreTranche] = useState('')
  const [filtreResultat, setFiltreResultat] = useState('')
  const [tri, setTri] = useState<Tri>('created_at')
  const [ordre, setOrdre] = useState<Ordre>('desc')
  const [showFiltres, setShowFiltres] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<Partial<Inscription>>({})

  const fetchInscrits = useCallback(async (vagueId: string) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ tri, ordre })
      if (filtreVille) params.append('ville', filtreVille)
      if (filtreStatut) params.append('statut', filtreStatut)
      if (filtreTranche) params.append('tranche', filtreTranche)
      const { data } = await api.get(`/inscriptions/vague/${vagueId}?${params}`)
      setInscrits(data)
    } catch {
      toast.error('Erreur de chargement')
    } finally {
      setLoading(false)
    }
  }, [tri, ordre, filtreVille, filtreStatut, filtreTranche])

  useEffect(() => {
    api.get('/vagues/active').then(r => {
      setVague(r.data)
      void fetchInscrits(r.data.id)
    }).catch(() => {})
    api.get('/admins').then(r => setAdmins(r.data)).catch(() => {})
  }, [fetchInscrits])

  // Évite warning unused
  const _admins = admins

  const handleTri = (col: Tri) => {
    if (tri === col) setOrdre(o => o === 'asc' ? 'desc' : 'asc')
    else { setTri(col); setOrdre('asc') }
  }

  const startEdit = (inscrit: Inscription) => {
    setEditingId(inscrit.id)
    setEditForm({
      nom: inscrit.nom,
      telephone: inscrit.telephone,
      ville: inscrit.ville,
      categorie: inscrit.categorie,
      creneau: inscrit.creneau,
      statut: inscrit.statut,
      resultat_examen: inscrit.resultat_examen,
      a_compose: inscrit.a_compose,
      notes: inscrit.notes,
    })
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditForm({})
  }

  const saveEdit = async (id: string) => {
    try {
      await api.patch(`/inscriptions/${id}/statut`, editForm)
      setInscrits(prev => prev.map(i => i.id === id ? { ...i, ...editForm } : i))
      toast.success('Modifié avec succès ✓')
      setEditingId(null)
      setEditForm({})
    } catch {
      toast.error('Erreur lors de la modification')
    }
  }

  const handlePaiement = async (paiementId: string, statut: string) => {
    const newStatut = statut === 'paye' ? 'en_attente' : 'paye'
    try {
      await api.patch(`/inscriptions/paiement/${paiementId}`, { statut: newStatut })
      setInscrits(prev => prev.map(i => ({
        ...i,
        paiements: i.paiements.map(p =>
          p.id === paiementId ? { ...p, statut: newStatut as 'paye' | 'en_attente' } : p
        )
      })))
      toast.success(newStatut === 'paye' ? 'Tranche payée ✓' : 'Paiement annulé')
    } catch {
      toast.error('Erreur paiement')
    }
  }

  const handleStatut = async (id: string, statut: StatutDossier) => {
    try {
      await api.patch(`/inscriptions/${id}/statut`, { statut })
      setInscrits(prev => prev.map(i => i.id === id ? { ...i, statut } : i))
      toast.success('Statut mis à jour')
    } catch {
      toast.error('Erreur')
    }
  }

  const handleResultat = async (id: string, resultat_examen: ResultatExamen) => {
    try {
      await api.patch(`/inscriptions/${id}/statut`, { resultat_examen })
      setInscrits(prev => prev.map(i => i.id === id ? { ...i, resultat_examen } : i))
      toast.success('Résultat mis à jour')
    } catch {
      toast.error('Erreur')
    }
  }

  const handleExport = async () => {
    if (!vague) return
    try {
      const response = await api.get(`/inscriptions/export/${vague.id}`, { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `inscrits-vague-${vague.numero}.xlsx`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      toast.success('Export téléchargé !')
    } catch {
      toast.error("Erreur lors de l'export")
    }
  }

  const villes = [...new Set(inscrits.map(i => i.ville))]

  const filtered = inscrits.filter(i => {
    const matchSearch = i.nom.toLowerCase().includes(search.toLowerCase()) || i.telephone.includes(search)
    const matchResultat = filtreResultat ? i.resultat_examen === filtreResultat : true
    return matchSearch && matchResultat
  })

  return (
    <>
      <style>{styles}</style>
      <DashboardLayout>
        <div>

          {/* Header */}
          <div className="ins-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, gap: 12 }}>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a', marginBottom: 4, marginTop: 0 }}>Inscrits</h1>
              <p style={{ fontSize: 14, color: '#64748b', margin: 0 }}>
                {vague ? `${vague.numero}ᵉ vague — ${filtered.length} inscrit(s)` : 'Chargement...'}
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button onClick={() => setShowFiltres(!showFiltres)}
                style={{ display: 'flex', alignItems: 'center', gap: 6, background: showFiltres ? '#1e3a5f' : '#fff', color: showFiltres ? '#fff' : '#374151', border: '1px solid #e2e8f0', borderRadius: 10, padding: '9px 14px', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>
                <Filter size={14} /> Filtres
              </button>
              <button onClick={handleExport}
                style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#2E7D32', color: '#fff', border: 'none', borderRadius: 10, padding: '9px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                <Download size={14} /> Excel
              </button>
            </div>
          </div>

          {/* Filtres */}
          {showFiltres && (
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '16px', marginBottom: 14, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
              <div>
                <label style={{ fontSize: 11, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4, textTransform: 'uppercase' as const }}>Ville</label>
                <select value={filtreVille} onChange={e => setFiltreVille(e.target.value)}
                  style={{ width: '100%', padding: '7px 10px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 13, outline: 'none' }}>
                  <option value="">Toutes</option>
                  {villes.map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4, textTransform: 'uppercase' as const }}>Statut dossier</label>
                <select value={filtreStatut} onChange={e => setFiltreStatut(e.target.value)}
                  style={{ width: '100%', padding: '7px 10px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 13, outline: 'none' }}>
                  <option value="">Tous</option>
                  {STATUTS_DOSSIER.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4, textTransform: 'uppercase' as const }}>Résultat examen</label>
                <select value={filtreResultat} onChange={e => setFiltreResultat(e.target.value)}
                  style={{ width: '100%', padding: '7px 10px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 13, outline: 'none' }}>
                  <option value="">Tous</option>
                  {RESULTATS_EXAMEN.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4, textTransform: 'uppercase' as const }}>Tranche</label>
                <select value={filtreTranche} onChange={e => setFiltreTranche(e.target.value)}
                  style={{ width: '100%', padding: '7px 10px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 13, outline: 'none' }}>
                  {TRANCHES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                <button onClick={() => { setFiltreVille(''); setFiltreStatut(''); setFiltreTranche(''); setFiltreResultat('') }}
                  style={{ width: '100%', padding: '7px', background: '#f1f5f9', color: '#64748b', border: 'none', borderRadius: 8, fontSize: 13, cursor: 'pointer' }}>
                  Réinitialiser
                </button>
              </div>
            </div>
          )}

          {/* Recherche */}
          <div style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, padding: '8px 14px' }}>
              <Search size={15} color="#94a3b8" />
              <input placeholder="Rechercher par nom ou téléphone..."
                value={search} onChange={e => setSearch(e.target.value)}
                style={{ border: 'none', outline: 'none', fontSize: 14, flex: 1, background: 'transparent', minWidth: 0 }} />
              {search && <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}><X size={14} color="#94a3b8" /></button>}
            </div>
          </div>

          {/* Stats dossiers */}
          <div style={{ marginBottom: 8 }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Statut des dossiers</p>
            <div className="ins-stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 8, marginBottom: 12 }}>
              {STATUTS_DOSSIER.map(s => {
                const count = inscrits.filter(i => i.statut === s.value).length
                return (
                  <div key={s.value} className="stat-card"
                    onClick={() => setFiltreStatut(filtreStatut === s.value ? '' : s.value)}
                    style={{ background: filtreStatut === s.value ? s.bg : '#fff', borderColor: filtreStatut === s.value ? s.color : '#e2e8f0' }}>
                    <p style={{ fontSize: 22, fontWeight: 800, color: s.color, margin: 0 }}>{count}</p>
                    <p style={{ fontSize: 11, color: '#64748b', margin: '2px 0 0' }}>{s.label}</p>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Stats résultats */}
          <div style={{ marginBottom: 16 }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Résultats examen</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 8 }}>
              {RESULTATS_EXAMEN.map(r => {
                const count = inscrits.filter(i => i.resultat_examen === r.value).length
                return (
                  <div key={r.value} className="stat-card"
                    onClick={() => setFiltreResultat(filtreResultat === r.value ? '' : r.value)}
                    style={{ background: filtreResultat === r.value ? r.bg : '#fff', borderColor: filtreResultat === r.value ? r.color : '#e2e8f0' }}>
                    <p style={{ fontSize: 22, fontWeight: 800, color: r.color, margin: 0 }}>{count}</p>
                    <p style={{ fontSize: 11, color: '#64748b', margin: '2px 0 0' }}>{r.label}</p>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Tableau */}
          <div className="ins-wrap">
            {loading ? (
              <p style={{ padding: 32, textAlign: 'center', color: '#94a3b8' }}>Chargement...</p>
            ) : filtered.length === 0 ? (
              <p style={{ padding: 32, textAlign: 'center', color: '#94a3b8' }}>Aucun inscrit trouvé</p>
            ) : (
              <table>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                    <ColHeader col="nom" label="Nom & Prénom" tri={tri} ordre={ordre} onTri={handleTri} />
                    <Th label="Téléphone" />
                    <ColHeader col="ville" label="Ville" tri={tri} ordre={ordre} onTri={handleTri} />
                    <Th label="Catégorie" />
                    <Th label="Créneau" />
                    <ColHeader col="statut" label="Statut dossier" tri={tri} ordre={ordre} onTri={handleTri} />
                    <Th label="Résultat examen" />
                    <Th label="A composé" />
                    <Th label="Tranche 1" />
                    <Th label="Tranche 2" />
                    <Th label="Tranche 3" />
                    <ColHeader col="created_at" label="Date" tri={tri} ordre={ordre} onTri={handleTri} />
                    <Th label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(inscrit => {
                    const isEditing = editingId === inscrit.id
                    const sc = statutDossierConfig(isEditing ? (editForm.statut ?? inscrit.statut) : inscrit.statut)
                    const rc = resultatConfig(isEditing ? (editForm.resultat_examen ?? inscrit.resultat_examen) : inscrit.resultat_examen)
                    const t1 = inscrit.paiements.find(p => p.tranche === 1)
                    const t2 = inscrit.paiements.find(p => p.tranche === 2)
                    const t3 = inscrit.paiements.find(p => p.tranche === 3)

                    return (
                      <tr key={inscrit.id} className={`ins-row${isEditing ? ' editing' : ''}`}
                        style={{ borderBottom: '1px solid #f1f5f9' }}>

                        {/* Nom */}
                        <td style={{ padding: '10px 12px', fontWeight: 600, color: '#0f172a' }}>
                          {isEditing
                            ? <input className="ins-input" value={editForm.nom ?? ''} onChange={e => setEditForm(f => ({ ...f, nom: e.target.value }))} style={{ minWidth: 130 }} />
                            : inscrit.nom}
                        </td>

                        {/* Téléphone */}
                        <td style={{ padding: '10px 12px', color: '#64748b' }}>
                          {isEditing
                            ? <input className="ins-input" value={editForm.telephone ?? ''} onChange={e => setEditForm(f => ({ ...f, telephone: e.target.value }))} style={{ minWidth: 110 }} />
                            : inscrit.telephone}
                        </td>

                        {/* Ville */}
                        <td style={{ padding: '10px 12px', color: '#64748b' }}>
                          {isEditing
                            ? <select className="ins-select" value={editForm.ville ?? ''} onChange={e => setEditForm(f => ({ ...f, ville: e.target.value }))}>
                                {VILLES.map(v => <option key={v} value={v}>{v}</option>)}
                              </select>
                            : inscrit.ville}
                        </td>

                        {/* Catégorie */}
                        <td style={{ padding: '10px 12px' }}>
                          {isEditing
                            ? <select className="ins-select" value={editForm.categorie ?? ''} onChange={e => setEditForm(f => ({ ...f, categorie: e.target.value as Inscription['categorie'] }))}>
                                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                              </select>
                            : <span style={{ background: '#eff6ff', color: '#1e3a5f', fontSize: 11, padding: '3px 8px', borderRadius: 5, fontWeight: 600 }}>{inscrit.categorie}</span>}
                        </td>

                        {/* Créneau */}
                        <td style={{ padding: '10px 12px', color: '#64748b' }}>
                          {isEditing
                            ? <select className="ins-select" value={editForm.creneau ?? ''} onChange={e => setEditForm(f => ({ ...f, creneau: e.target.value as Inscription['creneau'] }))}>
                                {CRENEAUX.map(c => <option key={c} value={c}>{c}</option>)}
                              </select>
                            : inscrit.creneau}
                        </td>

                        {/* Statut dossier */}
                        <td style={{ padding: '10px 12px' }}>
                          {isEditing
                            ? <select className="ins-select"
                                value={editForm.statut ?? ''}
                                onChange={e => setEditForm(f => ({ ...f, statut: e.target.value as StatutDossier }))}
                                style={{ background: sc.bg, color: sc.color, fontWeight: 600 }}>
                                {STATUTS_DOSSIER.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                              </select>
                            : <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                <span style={{ background: sc.bg, color: sc.color, fontSize: 11, padding: '3px 8px', borderRadius: 5, fontWeight: 600, whiteSpace: 'nowrap', display: 'inline-block' }}>
                                  {sc.label}
                                </span>
                                {/* Actions rapides selon statut — logique stricte */}
                                 <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                                 {inscrit.statut === 'en_attente' && (
                                    <>
                                       <button className="action-mini" onClick={() => void handleStatut(inscrit.id, 'accepte')} style={{ background: 'var(--bg-accepte)', color: 'var(--color-accepte)' }}>✓ Accepter</button>
                                       <button className="action-mini" onClick={() => void handleStatut(inscrit.id, 'refuse')} style={{ background: 'var(--bg-refuse)', color: 'var(--color-refuse)' }}>✗ Refuser</button>
                                    </>
                                 )}
                                 {inscrit.statut === 'accepte' && (
                                    <button className="action-mini" onClick={() => void handleStatut(inscrit.id, 'en_formation')} style={{ background: 'var(--bg-formation)', color: 'var(--color-formation)' }}>▶ Formation</button>
                                 )}
                                 {inscrit.statut === 'en_formation' && (
                                    <button className="action-mini" onClick={() => void handleStatut(inscrit.id, 'compose')} style={{ background: 'var(--bg-compose)', color: 'var(--color-compose)' }}>✎ Composé</button>
                                 )}
                                 {/* Refusé — aucune action possible */}
                                 {inscrit.statut === 'refuse' && (
                                    <button className="action-mini" onClick={() => void handleStatut(inscrit.id, 'en_attente')} style={{ background: 'var(--gray-100)', color: 'var(--gray-500)' }}>↩ Réouvrir</button>
                                 )}
                                 </div>
                              </div>}
                        </td>

                        {/* Résultat examen */}
                        <td style={{ padding: '10px 12px' }}>
                          {isEditing
                            ? <select className="ins-select"
                                value={editForm.resultat_examen ?? ''}
                                onChange={e => setEditForm(f => ({ ...f, resultat_examen: e.target.value as ResultatExamen }))}
                                style={{ background: rc.bg, color: rc.color, fontWeight: 600 }}>
                                {RESULTATS_EXAMEN.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                              </select>
                            : <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                <span style={{ background: rc.bg, color: rc.color, fontSize: 11, padding: '3px 8px', borderRadius: 5, fontWeight: 600, whiteSpace: 'nowrap', display: 'inline-block' }}>
                                  {rc.label}
                                </span>
                                {/* Actions rapides résultat — seulement si composé */}
                                {inscrit.statut === 'compose' && inscrit.resultat_examen === 'non_compose' && (
                                 <div style={{ display: 'flex', gap: 3 }}>
                                    <button className="action-mini" onClick={() => void handleResultat(inscrit.id, 'admis')} style={{ background: 'var(--bg-admis)', color: 'var(--color-admis)' }}>★ Admis</button>
                                    <button className="action-mini" onClick={() => void handleResultat(inscrit.id, 'echoue')} style={{ background: 'var(--bg-echoue)', color: 'var(--color-echoue)' }}>✗ Échoué</button>
                                 </div>
                                 )}
                                 {inscrit.resultat_examen === 'echoue' && inscrit.statut !== 'refuse' && (
                                 <button className="action-mini" onClick={() => void handleResultat(inscrit.id, 'non_compose')} style={{ background: 'var(--gray-100)', color: 'var(--gray-500)' }}>↩ Réinitialiser</button>
                                 )}
                              </div>}
                        </td>

                        {/* A composé */}
                        <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                          {isEditing
                            ? <input type="checkbox" checked={editForm.a_compose ?? false}
                                onChange={e => setEditForm(f => ({ ...f, a_compose: e.target.checked }))}
                                style={{ width: 16, height: 16, cursor: 'pointer' }} />
                            : inscrit.a_compose
                              ? <CheckCircle size={16} color="#16a34a" />
                              : <XCircle size={16} color="#cbd5e1" />}
                        </td>

                        {/* Tranches */}
                        {[t1, t2, t3].map((p, idx) => (
                          <td key={idx} style={{ padding: '10px 12px' }}>
                            {p
                              ? <button className="pay-btn"
                                  onClick={() => void handlePaiement(p.id, p.statut)}
                                  style={{ background: p.statut === 'paye' ? '#f0fdf4' : '#fffbeb', color: p.statut === 'paye' ? '#16a34a' : '#d97706' }}>
                                  {p.statut === 'paye' ? <CheckCircle size={12} /> : <Clock size={12} />}
                                  {p.statut === 'paye' ? 'Payé' : 'En att.'}
                                </button>
                              : <span style={{ color: '#94a3b8' }}>—</span>}
                          </td>
                        ))}

                        {/* Date */}
                        <td style={{ padding: '10px 12px', color: '#94a3b8', fontSize: 12, whiteSpace: 'nowrap' }}>
                          {new Date(inscrit.created_at).toLocaleDateString('fr-FR')}
                        </td>

                        {/* Actions */}
                        <td style={{ padding: '10px 12px' }}>
                          {isEditing
                            ? <div style={{ display: 'flex', gap: 6 }}>
                                <button onClick={() => void saveEdit(inscrit.id)}
                                  style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#2E7D32', color: '#fff', border: 'none', borderRadius: 7, padding: '5px 10px', fontSize: 12, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                                  <Save size={13} /> Enreg.
                                </button>
                                <button onClick={cancelEdit}
                                  style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#f1f5f9', color: '#64748b', border: 'none', borderRadius: 7, padding: '5px 10px', fontSize: 12, cursor: 'pointer' }}>
                                  <X size={13} /> Annuler
                                </button>
                              </div>
                            : <button onClick={() => startEdit(inscrit)}
                                style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#f8fafc', color: '#374151', border: '1px solid #e2e8f0', borderRadius: 7, padding: '5px 10px', fontSize: 12, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                                <Edit2 size={13} /> Modifier
                              </button>}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Note unused admins var */}
          <div style={{ display: 'none' }}>{_admins.length}</div>

        </div>
      </DashboardLayout>
    </>
  )
}