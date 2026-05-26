import { useEffect, useState, useRef } from 'react'
import { Plus, Trash2, Image } from 'lucide-react'
import toast from 'react-hot-toast'
import DashboardLayout from '../../components/DashboardLayout'
import api from '../../services/api'
import type { Affiche } from '../../types'

export default function Affiches() {
  const [affiches, setAffiches] = useState<Affiche[]>([])
  const [titre, setTitre] = useState('')
  const [description, setDescription] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const fetchAffiches = () => {
    api.get('/affiches').then(r => setAffiches(r.data)).catch(() => {})
  }

  useEffect(() => { fetchAffiches() }, [])

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!titre || !file) return toast.error('Titre et image requis')
    setLoading(true)
    const formData = new FormData()
    formData.append('titre', titre)
    formData.append('description', description)
    formData.append('image', file)
    try {
      await api.post('/affiches', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      toast.success('Affiche publiée !')
      setTitre(''); setDescription(''); setFile(null); setPreview(null); setShowForm(false)
      fetchAffiches()
    } catch {
      toast.error('Erreur lors de la publication')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer cette affiche ?')) return
    try {
      await api.delete(`/affiches/${id}`)
      setAffiches(prev => prev.filter(a => a.id !== id))
      toast.success('Affiche supprimée')
    } catch {
      toast.error('Erreur lors de la suppression')
    }
  }

  return (
    <DashboardLayout>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>Affiches</h1>
            <p style={{ fontSize: 14, color: '#64748b' }}>{affiches.length} affiche(s) publiée(s)</p>
          </div>
          <button onClick={() => setShowForm(!showForm)}
            style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 20px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
            <Plus size={16} /> Nouvelle affiche
          </button>
        </div>

        {/* Formulaire */}
        {showForm && (
          <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', padding: '24px', marginBottom: 28 }}>
            <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20, color: '#0f172a' }}>Publier une affiche</h2>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gap: 16 }}>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 500, color: '#374151', display: 'block', marginBottom: 6 }}>Titre *</label>
                  <input value={titre} onChange={e => setTitre(e.target.value)}
                    placeholder="Ex: Ouverture de la 26ᵉ vague"
                    style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #e2e8f0', borderRadius: 10, fontSize: 14, outline: 'none', boxSizing: 'border-box' as const }} />
                </div>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 500, color: '#374151', display: 'block', marginBottom: 6 }}>Description</label>
                  <textarea value={description} onChange={e => setDescription(e.target.value)}
                    placeholder="Détails supplémentaires..."
                    rows={3}
                    style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #e2e8f0', borderRadius: 10, fontSize: 14, outline: 'none', resize: 'vertical', boxSizing: 'border-box' as const }} />
                </div>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 500, color: '#374151', display: 'block', marginBottom: 6 }}>Image *</label>
                  <div onClick={() => fileRef.current?.click()}
                    style={{ border: '2px dashed #e2e8f0', borderRadius: 12, padding: '24px', textAlign: 'center', cursor: 'pointer', background: '#f8fafc' }}>
                    {preview ? (
                      <img src={preview} alt="preview" style={{ maxHeight: 200, borderRadius: 8, objectFit: 'cover' }} />
                    ) : (
                      <div>
                        <Image size={32} color="#94a3b8" style={{ margin: '0 auto 8px' }} />
                        <p style={{ fontSize: 14, color: '#64748b' }}>Clique pour choisir une image</p>
                        <p style={{ fontSize: 12, color: '#94a3b8' }}>JPG, PNG, WEBP</p>
                      </div>
                    )}
                  </div>
                  <input type="file" ref={fileRef} accept="image/*" onChange={handleFile} style={{ display: 'none' }} />
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button type="submit" disabled={loading}
                    style={{ flex: 1, padding: '11px', background: loading ? '#94a3b8' : '#1e3a5f', color: '#fff', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer' }}>
                    {loading ? 'Publication...' : 'Publier'}
                  </button>
                  <button type="button" onClick={() => setShowForm(false)}
                    style={{ padding: '11px 20px', background: '#f1f5f9', color: '#374151', border: 'none', borderRadius: 10, fontSize: 14, cursor: 'pointer' }}>
                    Annuler
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* Liste affiches */}
        {affiches.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#94a3b8' }}>
            <Image size={40} style={{ margin: '0 auto 12px' }} />
            <p>Aucune affiche publiée pour le moment</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
            {affiches.map(a => (
              <div key={a.id} style={{ background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                <img src={a.image_url} alt={a.titre} style={{ width: '100%', height: 200, objectFit: 'cover' }} />
                <div style={{ padding: '16px' }}>
                  <h3 style={{ fontSize: 15, fontWeight: 600, color: '#0f172a', marginBottom: 6 }}>{a.titre}</h3>
                  {a.description && <p style={{ fontSize: 13, color: '#64748b', marginBottom: 12, lineHeight: 1.5 }}>{a.description}</p>}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 12, color: '#94a3b8' }}>{new Date(a.created_at).toLocaleDateString('fr-FR')}</span>
                    <button onClick={() => handleDelete(a.id)}
                      style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: 8, padding: '6px 12px', fontSize: 13, cursor: 'pointer' }}>
                      <Trash2 size={14} /> Supprimer
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}