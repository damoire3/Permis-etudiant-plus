import { useState, type ReactNode } from 'react'
import type { InscriptionEtudiant } from '../types'
import { EtudiantContext } from './EtudiantContext'

export const EtudiantProvider = ({ children }: { children: ReactNode }) => {
  const [etudiant, setEtudiant] = useState<InscriptionEtudiant | null>(() => {
    const stored = localStorage.getItem('etudiant')
    return stored ? JSON.parse(stored) : null
  })
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('etudiant_token'))

  const login = (etudiant: InscriptionEtudiant, token: string) => {
    setEtudiant(etudiant)
    setToken(token)
    localStorage.setItem('etudiant', JSON.stringify(etudiant))
    localStorage.setItem('etudiant_token', token)
  }

  const logout = () => {
    setEtudiant(null)
    setToken(null)
    localStorage.removeItem('etudiant')
    localStorage.removeItem('etudiant_token')
  }

  return (
    <EtudiantContext.Provider value={{ etudiant, token, login, logout }}>
      {children}
    </EtudiantContext.Provider>
  )
}