import { useEffect, useState } from 'react'
import { Plus, Trash2, ShieldCheck, Shield, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'
import axios from 'axios'
import DashboardLayout from '../../components/DashboardLayout'
import api from '../../services/api'
import { useAuth } from '../../context/useAuth'
import type { Admin } from '../../types'

const styles = `
  .admins-form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
    margin-bottom: 14px;
  }
  .admins-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 28px;
    flex-wrap: wrap;
    gap: 12px;
  }
  .admin-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px;
    flex-wrap: wrap;
    gap: 12px;
  }
  @media (max-width: 600px) {
    .admins-form-grid {
      grid-template-columns: 1fr !important;
    }
    .admins-header {
      flex-direction: column;
      align-items: flex-start !important;
    }
    .admins-header button {
      width: 100%;
      justify-content: center;
    }
    .admin-row-actions {
      width: 100%;
      justify-content: flex-end;
    }
  }
`

const inputStyle = {
  width: '100%',
  padding: '10px 14px',
  border: '1.5px solid #e2e8f0',
  borderRadius: 10,
  fontSize: 14,
  outline: 'none',
  boxSizing: 'border-box' as const,
  background: '#fff',
}

export default function Admins() {
  const [admins, setAdmins] = useState<Admin[]>([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ nom: '', email: '', password: '', role: 'admin' })
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const { admin: currentAdmin } = useAuth()

  const fetchAdmins = () => {
    api.get('/admins').then(r => setAdmins(r.data)).catch(() => toast.error('Erreur de chargement'))
  }

  useEffect(() => { fetchAdmins() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.nom || !form.email || !form.password) return toast.error('Remplis tous les champs')
    if (form.password.length < 8) return toast.error('Mot de passe trop court (8 caractères min)')
    setLoading(true)
    try {
      await api.post('/admins', form)
      toast.success('Compte admin créé !')
      setForm({ nom: '', email: '', password: '', role: 'admin' })
      setShowForm(false)
      fetchAdmins()
    } catch {
      toast.error('Erreur lors de la création')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer ce compte admin ?')) return
    try {
      await api.delete(`/admins/${id}`)
      setAdmins(prev => prev.filter(a => a.id !== id))
      toast.success('Compte supprimé')
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.error || 'Erreur lors de la suppression')
      } else {
        toast.error('Erreur lors de la suppression')
      }
    }
  }

  return (
    <>
      <style>{styles}</style>
      <DashboardLayout>
        <div>
          {/* Header */}
          <div className="admins-header">
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>
                Gestion des admins
              </h1>
              <p style={{ fontSize: 14, color: '#64748b' }}>{admins.length} compte(s) admin</p>
            </div>
            <button onClick={() => setShowForm(!showForm)}
              style={{ display: 'flex', alignItems: 'center', gap: 8, background: showForm ? '#dc2626' : '#1e3a5f', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 20px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
              <Plus size={16} /> {showForm ? 'Annuler' : 'Nouvel admin'}
            </button>
          </div>

          {/* Formulaire */}
          {showForm && (
            <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', padding: '24px', marginBottom: 28 }}>
              <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20, marginTop: 0, color: '#0f172a' }}>
                Créer un compte admin
              </h2>
              <form onSubmit={handleSubmit}>
                <div className="admins-form-grid">
                  <div>
                    <label style={{ fontSize: 13, fontWeight: 500, color: '#374151', display: 'block', marginBottom: 6 }}>
                      Nom complet *
                    </label>
                    <input style={inputStyle} placeholder="Nom de l'admin"
                      value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ fontSize: 13, fontWeight: 500, color: '#374151', display: 'block', marginBottom: 6 }}>
                      Email *
                    </label>
                    <input style={inputStyle} type="email" placeholder="email@exemple.com"
                      value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ fontSize: 13, fontWeight: 500, color: '#374151', display: 'block', marginBottom: 6 }}>
                      Mot de passe *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input style={{ ...inputStyle, paddingRight: 40 }}
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Minimum 8 caractères"
                        value={form.password}
                        onChange={e => setForm({ ...form, password: e.target.value })} />
                      <button type="button" onClick={() => setShowPassword(!showPassword)}
                        style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 0 }}>
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label style={{ fontSize: 13, fontWeight: 500, color: '#374151', display: 'block', marginBottom: 6 }}>
                      Rôle *
                    </label>
                    <select style={inputStyle} value={form.role}
                      onChange={e => setForm({ ...form, role: e.target.value })}>
                      <option value="admin">Admin</option>
                      <option value="super_admin">Super Admin</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button type="submit" disabled={loading}
                    style={{ flex: 1, minWidth: 120, padding: '11px', background: loading ? '#94a3b8' : '#1e3a5f', color: '#fff', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer' }}>
                    {loading ? 'Création...' : 'Créer le compte'}
                  </button>
                  <button type="button" onClick={() => setShowForm(false)}
                    style={{ padding: '11px 20px', background: '#f1f5f9', color: '#374151', border: 'none', borderRadius: 10, fontSize: 14, cursor: 'pointer' }}>
                    Annuler
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Liste admins */}
          <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
            {admins.length === 0 ? (
              <p style={{ padding: 32, textAlign: 'center', color: '#94a3b8', margin: 0 }}>
                Aucun admin trouvé
              </p>
            ) : (
              admins.map((a, i) => (
                <div key={a.id} className="admin-row"
                  style={{ borderBottom: i < admins.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                  {/* Info admin */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1, minWidth: 0 }}>
                    <div style={{ width: 44, height: 44, background: a.role === 'super_admin' ? '#eff6ff' : '#f8fafc', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {a.role === 'super_admin'
                        ? <ShieldCheck size={20} color="#1e3a5f" />
                        : <Shield size={20} color="#64748b" />}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <p style={{ fontSize: 15, fontWeight: 600, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        {a.nom}
                        {a.id === currentAdmin?.id && (
                          <span style={{ fontSize: 11, color: '#1e3a5f', background: '#eff6ff', padding: '2px 8px', borderRadius: 4, fontWeight: 500 }}>
                            Vous
                          </span>
                        )}
                      </p>
                      <p style={{ fontSize: 13, color: '#64748b', margin: '2px 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {a.email}
                      </p>
                      <p style={{ fontSize: 11, color: '#94a3b8', margin: '2px 0 0' }}>
                        Créé le {new Date(a.created_at).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="admin-row-actions" style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                    <span style={{
                      fontSize: 12, fontWeight: 600, padding: '5px 12px', borderRadius: 6,
                      background: a.role === 'super_admin' ? '#eff6ff' : '#f1f5f9',
                      color: a.role === 'super_admin' ? '#1e3a5f' : '#64748b',
                      whiteSpace: 'nowrap'
                    }}>
                      {a.role === 'super_admin' ? '⭐ Super Admin' : 'Admin'}
                    </span>
                    {a.id !== currentAdmin?.id && (
                      <button onClick={() => void handleDelete(a.id)}
                        style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: 8, padding: '7px 14px', fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                        <Trash2 size={14} /> Supprimer
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </DashboardLayout>
    </>
  )
}