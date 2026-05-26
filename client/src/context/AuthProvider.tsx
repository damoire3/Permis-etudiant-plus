import { useState, type ReactNode } from 'react'
import type { Admin } from '../types'
import { AuthContext } from './AuthContext'

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [admin, setAdmin] = useState<Admin | null>(() => {
    const stored = localStorage.getItem('admin')
    return stored ? JSON.parse(stored) : null
  })
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'))

  const login = (admin: Admin, token: string) => {
    setAdmin(admin)
    setToken(token)
    localStorage.setItem('admin', JSON.stringify(admin))
    localStorage.setItem('token', token)
  }

  const logout = () => {
    setAdmin(null)
    setToken(null)
    localStorage.removeItem('admin')
    localStorage.removeItem('token')
  }

  return (
    <AuthContext.Provider value={{ admin, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}