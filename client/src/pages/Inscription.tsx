import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Car, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../services/api'
import type { Vague } from '../types'

const villes = ['Cotonou', 'Abomey-Calavi', 'Porto-Novo', 'Parakou', 'Ouidah', 'Pahou', 'Bohicon', 'Tori-Bossito']
const categories = [
  { value: 'B', label: 'Permis B — Voiture (français) — 66 000 FCFA' },
  { value: 'B_fongbe', label: 'Permis B — Voiture (Fongbé) — 76 000 FCFA' },
  { value: 'A1', label: 'Moto A1 — 50 000 FCFA' },
  { value: 'A2', label: 'Moto A2 — 50 000 FCFA' },
  { value: 'A3', label: 'Moto A3 — 50 000 FCFA' },
  { value: 'C', label: 'Catégorie C — 96 000 FCFA' },
  { value: 'Cr', label: 'Catégorie Cr — 96 000 FCFA' },
  { value: 'Dr', label: 'Catégorie Dr — 96 000 FCFA' },
]
const creneaux = [
  { value: 'matin', label: 'Matin' },
  { value: 'apres-midi', label: 'Après-midi' },
  { value: 'soir', label: 'Soir' },
  { value: 'week-end', label: 'Week-end' },
  { value: 'en-ligne', label: 'En ligne' },
]

const inputStyle = {
  width: '100%', padding: '11px 14px', border: '1.5px solid #e2e8f0',
  borderRadius: 10, fontSize: 14, outline: 'none', boxSizing: 'border-box' as const,
  background: '#fff', color: '#2E7D32'
}

export default function Inscription() {
  const [vagues, setVagues] = useState<Vague[]>([])
  const [form, setForm] = useState({ nom: '', telephone: '', ville: '', categorie: '', creneau: '', vague_id: '' })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/vagues/active').then(r => {
      const v = r.data
      setVagues([v])
      setForm(f => ({ ...f, vague_id: v.id }))
    }).catch(() => {})
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.nom || !form.telephone || !form.ville || !form.categorie || !form.creneau || !form.vague_id)
      return toast.error('Remplis tous les champs')
    setLoading(true)
    try {
      await api.post('/inscriptions', form)
      setSuccess(true)
    } catch {
      toast.error('Une erreur est survenue, réessaie')
    } finally {
      setLoading(false)
    }
  }

  if (success) return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #e2e8f0', padding: '3rem 2.5rem', maxWidth: 480, width: '100%', textAlign: 'center' }}>
        <div style={{ width: 64, height: 64, background: '#f0fdf4', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
          <CheckCircle size={32} color="#16a34a" />
        </div>
        <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 12, color: '#2E7D32' }}>Inscription confirmée !</h2>
        <p style={{ fontSize: 15, color: '#64748b', lineHeight: 1.7, marginBottom: 28 }}>
          Ton inscription a bien été enregistrée. L'équipe Permis Bénin te contactera sur WhatsApp pour les détails du paiement.
        </p>
        <button onClick={() => navigate('/')}
          style={{ background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: 10, padding: '12px 28px', fontSize: 15, fontWeight: 600, cursor: 'pointer' }}>
          Retour à l'accueil
        </button>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: 'Inter, system-ui, sans-serif' }}>

      {/* Navbar */}
      <nav style={{ background: '#fff', borderBottom: '1px solid #e2e8f0', padding: '0 5%', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }} onClick={() => navigate('/')}>
          <div style={{ width: 36, height: 36, background: '#2E7D32', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Car size={20} color="#fff" />
          </div>
          <span style={{ fontWeight: 700, fontSize: 16, color: '#2E7D32' }}>Permis Bénin</span>
        </div>
        <button onClick={() => navigate('/')}
          style={{ background: 'none', border: '1px solid #e2e8f0', borderRadius: 8, padding: '7px 16px', fontSize: 13, color: '#64748b', cursor: 'pointer' }}>
          ← Retour
        </button>
      </nav>

      <div style={{ maxWidth: 580, margin: '40px auto', padding: '0 1rem' }}>
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 26, fontWeight: 700, color: '#2E7D32', marginBottom: 8 }}>Nouvelle inscription</h1>
          <p style={{ fontSize: 15, color: '#64748b' }}>Remplis le formulaire ci-dessous. Tu seras contacté sur WhatsApp pour le paiement.</p>
        </div>

        <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', padding: '2rem' }}>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gap: 18 }}>

              <div>
                <label style={{ fontSize: 13, fontWeight: 500, color: '#374151', display: 'block', marginBottom: 6 }}>Nom complet *</label>
                <input style={inputStyle} placeholder="Ex: Koffi Agossou" value={form.nom}
                  onChange={e => setForm({ ...form, nom: e.target.value })} />
              </div>

              <div>
                <label style={{ fontSize: 13, fontWeight: 500, color: '#374151', display: 'block', marginBottom: 6 }}>Téléphone WhatsApp *</label>
                <input style={inputStyle} placeholder="+229 01 XX XX XX XX" value={form.telephone}
                  onChange={e => setForm({ ...form, telephone: e.target.value })} />
              </div>

              <div>
                <label style={{ fontSize: 13, fontWeight: 500, color: '#374151', display: 'block', marginBottom: 6 }}>Ville *</label>
                <select style={inputStyle} value={form.ville} onChange={e => setForm({ ...form, ville: e.target.value })}>
                  <option value="">Choisir une ville</option>
                  {villes.map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>

              <div>
                <label style={{ fontSize: 13, fontWeight: 500, color: '#374151', display: 'block', marginBottom: 6 }}>Catégorie de permis *</label>
                <select style={inputStyle} value={form.categorie} onChange={e => setForm({ ...form, categorie: e.target.value })}>
                  <option value="">Choisir une catégorie</option>
                  {categories.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>

              <div>
                <label style={{ fontSize: 13, fontWeight: 500, color: '#374151', display: 'block', marginBottom: 8 }}>Créneau préféré *</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {creneaux.map(c => (
                    <button type="button" key={c.value}
                      onClick={() => setForm({ ...form, creneau: c.value })}
                      style={{
                        padding: '8px 16px', borderRadius: 8, fontSize: 13, cursor: 'pointer', fontWeight: 500,
                        border: form.creneau === c.value ? '2px solid #2E7D32' : '1.5px solid #e2e8f0',
                        background: form.creneau === c.value ? '#eff6ff' : '#fff',
                        color: form.creneau === c.value ? '#2E7D32' : '#64748b',
                      }}>
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ fontSize: 13, fontWeight: 500, color: '#374151', display: 'block', marginBottom: 6 }}>Vague *</label>
                <select style={inputStyle} value={form.vague_id} onChange={e => setForm({ ...form, vague_id: e.target.value })}>
                  <option value="">Choisir une vague</option>
                  {vagues.map(v => (
                    <option key={v.id} value={v.id}>
                      {v.numero}ᵉ vague — Rentrée le {new Date(v.date_rentree).toLocaleDateString('fr-FR')}
                    </option>
                  ))}
                </select>
              </div>

              <button type="submit" disabled={loading}
                style={{
                  width: '100%', padding: '13px', background: loading ? '#94a3b8' : '#2E7D32',
                  color: '#fff', border: 'none', borderRadius: 10, fontSize: 15,
                  fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', marginTop: 8
                }}>
                {loading ? 'Envoi en cours...' : 'Confirmer mon inscription'}
              </button>

            </div>
          </form>
        </div>

        <p style={{ textAlign: 'center', fontSize: 13, color: '#94a3b8', marginTop: 20 }}>
          En t'inscrivant, tu acceptes d'être contacté par WhatsApp pour le suivi de ton dossier.
        </p>
      </div>
    </div>
  )
}