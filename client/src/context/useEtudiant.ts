import { useContext } from 'react'
import { EtudiantContext } from './EtudiantContext'

export const useEtudiant = () => {
  const ctx = useContext(EtudiantContext)
  if (!ctx) throw new Error('useEtudiant must be used within EtudiantProvider')
  return ctx
}