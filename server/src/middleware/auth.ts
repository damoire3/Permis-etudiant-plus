import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { JwtPayload } from '../types'

export interface AuthRequest extends Request {
  admin?: JwtPayload
}

export const requireAuth = (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ error: 'Token manquant' })

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload
    req.admin = decoded
    next()
  } catch {
    res.status(401).json({ error: 'Token invalide' })
  }
}

export const requireSuperAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.admin?.role !== 'super_admin')
    return res.status(403).json({ error: 'Accès refusé' })
  next()
}