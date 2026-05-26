import { useEffect, useState } from 'react'
import { Users, CheckCircle, Clock, TrendingUp } from 'lucide-react'
import DashboardLayout from '../../components/DashboardLayout'
import api from '../../services/api'
import type { Inscription, Vague } from '../../types'

interface Stats {
  total: number
  paiements_complets: number
  en_attente: number
  vague_active: string
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null)

  useEffect(() => {
    api.get('/vagues/active').then(async (r) => {
      const vague = r.data as Vague
      const inscrits = await api.get(`/inscriptions/vague/${vague.id}`)
      const data = inscrits.data as Inscription[]

      const complets = data.filter((i: Inscription) =>
        i.paiements.every((p) => p.statut === 'paye')
      ).length

      const enAttente = data.filter((i: Inscription) =>
        i.paiements.some((p) => p.statut === 'en_attente')
      ).length

      setStats({
        total: data.length,
        paiements_complets: complets,
        en_attente: enAttente,
        vague_active: `${vague.numero}ᵉ vague`
      })
    }).catch(() => {})
  }, [])

  const cards = [
    { label: 'Inscrits', value: stats?.total ?? '—', icon: Users, color: '#1e3a5f', bg: '#eff6ff' },
    { label: 'Paiements complets', value: stats?.paiements_complets ?? '—', icon: CheckCircle, color: '#16a34a', bg: '#f0fdf4' },
    { label: 'En attente de paiement', value: stats?.en_attente ?? '—', icon: Clock, color: '#d97706', bg: '#fffbeb' },
    { label: 'Vague en cours', value: stats?.vague_active ?? '—', icon: TrendingUp, color: '#7c3aed', bg: '#f5f3ff' },
  ]

  return (
    <DashboardLayout>
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a', marginBottom: 6 }}>Tableau de bord</h1>
        <p style={{ fontSize: 14, color: '#64748b', marginBottom: 32 }}>Vue d'ensemble de la vague en cours</p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          {cards.map((card, i) => (
            <div key={i} style={{ background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', padding: '24px 20px' }}>
              <div style={{ width: 44, height: 44, background: card.bg, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                <card.icon size={22} color={card.color} />
              </div>
              <p style={{ fontSize: 28, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>{card.value}</p>
              <p style={{ fontSize: 13, color: '#64748b' }}>{card.label}</p>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}