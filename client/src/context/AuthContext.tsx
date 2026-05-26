import { createContext } from 'react'
import type { Admin } from '../types'

export interface AuthContextType {
  admin: Admin | null
  token: string | null
  login: (admin: Admin, token: string) => void
  logout: () => void
}

export const AuthContext = createContext<AuthContextType | null>(null)