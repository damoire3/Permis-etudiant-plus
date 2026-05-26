import { Router, Request, Response } from 'express'
import { supabase } from '../lib/supabase'
import { requireAuth } from '../middleware/auth'

const router = Router()

// Vague active (public)
router.get('/active', async (_req: Request, res: Response) => {
  const { data, error } = await supabase
    .from('vagues')
    .select('*')
    .eq('actif', true)
    .order('numero', { ascending: false })
    .limit(1)
    .single()

  if (error) return res.status(404).json({ error: 'Aucune vague active' })
  res.json(data)
})

// Toutes les vagues (admin)
router.get('/', requireAuth, async (_req: Request, res: Response) => {
  const { data, error } = await supabase
    .from('vagues')
    .select('*')
    .order('numero', { ascending: false })

  if (error) return res.status(500).json({ error })
  res.json(data)
})

// Créer une vague (admin)
router.post('/', requireAuth, async (req: Request, res: Response) => {
  const { numero, date_rentree, date_cloture } = req.body

  const { data, error } = await supabase
    .from('vagues')
    .insert({ numero, date_rentree, date_cloture, actif: true })
    .select()
    .single()

  if (error) return res.status(500).json({ error })
  res.status(201).json(data)
})

// Activer / désactiver une vague (admin)
router.patch('/:id', requireAuth, async (req: Request, res: Response) => {
  const { id } = req.params
  const { actif } = req.body

  const { data, error } = await supabase
    .from('vagues')
    .update({ actif })
    .eq('id', id)
    .select()
    .single()

  if (error) return res.status(500).json({ error })
  res.json(data)
})

export default router