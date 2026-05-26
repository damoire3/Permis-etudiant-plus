import axios from 'axios'

const apiEtudiant = axios.create({ baseURL: 'http://localhost:5000/api/etudiants' })

apiEtudiant.interceptors.request.use((config) => {
  const token = localStorage.getItem('etudiant_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

apiEtudiant.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('etudiant')
      localStorage.removeItem('etudiant_token')
      window.location.href = '/espace-etudiant'
    }
    return Promise.reject(err)
  }
)

export default apiEtudiant