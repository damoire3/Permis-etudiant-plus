import { Router, Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { supabase } from '../lib/supabase'
import { logActivite } from '../middleware/logger'

const router = Router()

router.post('/login', async (req: Request, res: Response) => {
  const { email, password } = req.body

  const { data: admin, error } = await supabase
    .from('admins')
    .select('*')
    .eq('email', email)
    .single()

  if (error || !admin)
    return res.status(401).json({ error: 'Email ou mot de passe incorrect' })

  const valid = await bcrypt.compare(password, admin.password)
  if (!valid)
    return res.status(401).json({ error: 'Email ou mot de passe incorrect' })

  const token = jwt.sign(
    { id: admin.id, email: admin.email, role: admin.role },
    process.env.JWT_SECRET!,
    { expiresIn: '24h' }
  )

  // Log de connexion
  await logActivite(
    { id: admin.id, email: admin.email, role: admin.role },
    'CONNEXION',
    'Session',
    `Connexion depuis ${req.ip}`
  )

  res.json({ token, admin: { id: admin.id, nom: admin.nom, email: admin.email, role: admin.role } })
})

export default router