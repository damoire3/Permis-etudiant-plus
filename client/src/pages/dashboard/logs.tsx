import { useEffect, useState, useCallback } from 'react'
import { Activity, LogIn, UserPlus, Trash2, Edit, Download, CheckCircle, XCircle } from 'lucide-react'
import DashboardLayout from '../../components/DashboardLayout'
import api from '../../services/api'

interface Log {
  id: string
  admin_nom: string
  action: string
  cible: string
  details: string
  created_at: string
}

type ActionConfig = {
  label: string
  color: string
  bg: string
  icon: React.ReactElement
}

const actionConfig: Record<string, ActionConfig> = {
  CONNEXION: { label: 'Connexion', color: '#1e3a5f', bg: '#eff6ff', icon: <LogIn size={14} /> },
  CREATION_ADMIN: { label: 'Création admin', color: '#16a34a', bg: '#f0fdf4', icon: <UserPlus size={14} /> },
  SUPPRESSION_ADMIN: { label: 'Suppression admin', color: '#dc2626', bg: '#fef2f2', icon: <Trash2 size={14} /> },
  MODIFICATION_INSCRIPTION: { label: 'Modification', color: '#d97706', bg: '#fffbeb', icon: <Edit size={14} /> },
  PAIEMENT_CONFIRME: { label: 'Paiement confirmé', color: '#16a34a', bg: '#f0fdf4', icon: <CheckCircle size={14} /> },
  PAIEMENT_ANNULE: { label: 'Paiement annulé', color: '#dc2626', bg: '#fef2f2', icon: <XCircle size={14} /> },
  EXPORT_EXCEL: { label: 'Export Excel', color: '#7c3aed', bg: '#f5f3ff', icon: <Download size={14} /> },
  PUBLICATION_AFFICHE: { label: 'Affiche publiée', color: '#0891b2', bg: '#ecfeff', icon: <Activity size={14} /> },
  SUPPRESSION_AFFICHE: { label: 'Affiche supprimée', color: '#dc2626', bg: '#fef2f2', icon: <Trash2 size={14} /> },
}

export default function Logs() {
  const [logs, setLogs] = useState<Log[]>([])
  const [loading, setLoading] = useState(true)
  const [filtreAction, setFiltreAction] = useState('')

  const fetchLogs = useCallback(async () => {
    setLoading(true)
    try {
      const params = filtreAction ? `?action=${filtreAction}&limit=100` : '?limit=100'
      const { data } = await api.get(`/logs${params}`)
      setLogs(data)
    } catch {
      setLogs([])
    } finally {
      setLoading(false)
    }
  }, [filtreAction])

useEffect(() => {
  void fetchLogs()
}, [fetchLogs])

  return (
    <DashboardLayout>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>Logs d'activité</h1>
            <p style={{ fontSize: 14, color: '#64748b' }}>Historique de toutes les actions des administrateurs</p>
          </div>
          <select value={filtreAction} onChange={e => setFiltreAction(e.target.value)}
            style={{ padding: '9px 14px', border: '1px solid #e2e8f0', borderRadius: 10, fontSize: 14, background: '#fff', outline: 'none', color: '#374151' }}>
            <option value="">Toutes les actions</option>
            {Object.entries(actionConfig).map(([key, val]) => (
              <option key={key} value={key}>{val.label}</option>
            ))}
          </select>
        </div>

        <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          {loading ? (
            <p style={{ padding: 32, textAlign: 'center', color: '#94a3b8' }}>Chargement...</p>
          ) : logs.length === 0 ? (
            <p style={{ padding: 32, textAlign: 'center', color: '#94a3b8' }}>Aucun log trouvé</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  {['Action', 'Admin', 'Cible', 'Détails', 'Date'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 500, color: '#64748b', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {logs.map(log => {
                  const config = actionConfig[log.action] ?? { label: log.action, color: '#64748b', bg: '#f1f5f9', icon: <Activity size={14} /> }
                  return (
                    <tr key={log.id} style={{ borderBottom: '1px solid #f1f5f9' }}
                      onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: config.bg, color: config.color, borderRadius: 6, padding: '4px 10px', width: 'fit-content', fontWeight: 500, fontSize: 12 }}>
                          {config.icon}
                          {config.label}
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px', color: '#374151', fontWeight: 500 }}>{log.admin_nom}</td>
                      <td style={{ padding: '12px 16px', color: '#64748b' }}>{log.cible ?? '—'}</td>
                      <td style={{ padding: '12px 16px', color: '#64748b' }}>{log.details ?? '—'}</td>
                      <td style={{ padding: '12px 16px', color: '#94a3b8', fontSize: 12, whiteSpace: 'nowrap' }}>
                        {new Date(log.created_at).toLocaleString('fr-FR')}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}