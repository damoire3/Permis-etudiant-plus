import { Router, Request, Response } from 'express'
import * as XLSX from 'xlsx'
import { supabase } from '../lib/supabase'
import { requireAuth, AuthRequest } from '../middleware/auth'
import { logActivite } from '../middleware/logger'

const router = Router()

// Créer une inscription (public)
router.post('/', async (req: Request, res: Response) => {
  const { nom, telephone, ville, categorie, creneau, vague_id } = req.body

  const { data: inscription, error } = await supabase
    .from('inscriptions')
    .insert({ nom, telephone, ville, categorie, creneau, vague_id })
    .select()
    .single()

  if (error) return res.status(500).json({ error })

  await supabase.from('paiements').insert([
    { inscription_id: inscription.id, tranche: 1, statut: 'en_attente' },
    { inscription_id: inscription.id, tranche: 2, statut: 'en_attente' },
    { inscription_id: inscription.id, tranche: 3, statut: 'en_attente' },
  ])

  res.status(201).json(inscription)
})

// Lister les inscrits par vague (admin)
router.get('/vague/:vagueId', requireAuth, async (req: Request, res: Response) => {
  const { vagueId } = req.params
  const { tri, ordre, ville, statut, tranche } = req.query

  let query = supabase
    .from('inscriptions')
    .select('*, paiements(*), admins!admin_assigne_id(nom, email)')
    .eq('vague_id', vagueId)

  if (ville) query = query.eq('ville', ville as string)
  if (statut) query = query.eq('statut', statut as string)
  if (tranche) {
    query = query.eq('paiements.tranche', Number(tranche))
    query = query.eq('paiements.statut', 'paye')
  }

  const colonneTri = (tri as string) || 'created_at'
  const ordreAsc = ordre === 'asc'
  query = query.order(colonneTri, { ascending: ordreAsc })

  const { data, error } = await query
  if (error) return res.status(500).json({ error })
  res.json(data)
})

// Mettre à jour le statut d'un inscrit
router.patch('/:id/statut', requireAuth, async (req: AuthRequest, res: Response) => {
  const { id } = req.params
  const { statut, notes, admin_assigne_id, a_compose } = req.body

  const { data: avant } = await supabase
    .from('inscriptions')
    .select('nom, statut')
    .eq('id', id)
    .single()

  const updates: Record<string, unknown> = {}
  if (statut !== undefined) updates.statut = statut
  if (notes !== undefined) updates.notes = notes
  if (admin_assigne_id !== undefined) updates.admin_assigne_id = admin_assigne_id
  if (a_compose !== undefined) updates.a_compose = a_compose

  const { data, error } = await supabase
    .from('inscriptions')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) return res.status(500).json({ error })

  await logActivite(
    req.admin!,
    'MODIFICATION_INSCRIPTION',
    `Étudiant: ${avant?.nom}`,
    `Statut: ${avant?.statut} → ${statut || avant?.statut}`
  )

  res.json(data)
})

// Mettre à jour le statut d'un paiement
router.patch('/:id/statut', requireAuth, async (req: AuthRequest, res: Response) => {
  const { id } = req.params
  const { statut, notes, admin_assigne_id, a_compose, resultat_examen } = req.body

  const { data: avant } = await supabase
    .from('inscriptions')
    .select('nom, statut')
    .eq('id', id)
    .single()

  const updates: Record<string, unknown> = {}
  if (statut !== undefined) updates.statut = statut
  if (notes !== undefined) updates.notes = notes
  if (admin_assigne_id !== undefined) updates.admin_assigne_id = admin_assigne_id
  if (a_compose !== undefined) updates.a_compose = a_compose
  if (resultat_examen !== undefined) updates.resultat_examen = resultat_examen

  // Bloquer composition si dossier refusé
if (statut === 'compose') {
  const { data: current } = await supabase
    .from('inscriptions')
    .select('statut')
    .eq('id', id)
    .single()
  
  if (current?.statut === 'refuse') {
    return res.status(400).json({ error: 'Impossible — dossier refusé' })
  }
}

// Bloquer résultat examen si dossier refusé
if (resultat_examen && resultat_examen !== 'non_compose') {
  const { data: current } = await supabase
    .from('inscriptions')
    .select('statut')
    .eq('id', id)
    .single()
  
  if (current?.statut === 'refuse') {
    return res.status(400).json({ error: 'Impossible — dossier refusé' })
  }
}

  const { data, error } = await supabase
    .from('inscriptions')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) return res.status(500).json({ error })

  await logActivite(
    req.admin!,
    'MODIFICATION_INSCRIPTION',
    `Étudiant: ${avant?.nom}`,
    `Statut: ${avant?.statut} → ${statut || avant?.statut}${resultat_examen ? ` | Résultat: ${resultat_examen}` : ''}`
  )

  res.json(data)
})

// Export Excel
router.get('/export/:vagueId', requireAuth, async (req: AuthRequest, res: Response) => {
  const { vagueId } = req.params

  const { data, error } = await supabase
    .from('inscriptions')
    .select('nom, telephone, ville, categorie, creneau, statut, a_compose, created_at, paiements(tranche, statut, date_paiement)')
    .eq('vague_id', vagueId)

  if (error || !data) return res.status(500).json({ error })

  const rows = data.map((i: any) => ({
    Nom: i.nom,
    Téléphone: i.telephone,
    Ville: i.ville,
    Catégorie: i.categorie,
    Créneau: i.creneau,
    Statut: i.statut,
    'A composé': i.a_compose ? 'Oui' : 'Non',
    'Tranche 1': i.paiements.find((p: any) => p.tranche === 1)?.statut || 'en_attente',
    'Tranche 2': i.paiements.find((p: any) => p.tranche === 2)?.statut || 'en_attente',
    'Tranche 3': i.paiements.find((p: any) => p.tranche === 3)?.statut || 'en_attente',
    'Date inscription': new Date(i.created_at).toLocaleDateString('fr-FR'),
  }))

  const ws = XLSX.utils.json_to_sheet(rows)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Inscrits')
  const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })

  await logActivite(
    req.admin!,
    'EXPORT_EXCEL',
    `Vague ID: ${vagueId}`,
    `${data.length} inscrits exportés`
  )

  res.setHeader('Content-Disposition', `attachment; filename=inscrits-vague.xlsx`)
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  res.send(buffer)
})

export default router