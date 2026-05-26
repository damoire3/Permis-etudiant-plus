import { Router, Response } from 'express'
import { supabase } from '../lib/supabase'
import { requireAuth, requireSuperAdmin, AuthRequest } from '../middleware/auth'

const router = Router()

// Lister les logs (super admin seulement)
router.get('/', requireAuth, requireSuperAdmin, async (req: AuthRequest, res: Response) => {
  const { limit = '50', action } = req.query

  let query = supabase
    .from('logs_activite')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(Number(limit))

  if (action) query = query.eq('action', action as string)

  const { data, error } = await query
  if (error) return res.status(500).json({ error })
  res.json(data)
})

export default router