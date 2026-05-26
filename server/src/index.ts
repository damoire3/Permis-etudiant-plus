import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import authRoutes from './routes/auth'
import inscriptionRoutes from './routes/inscriptions'
import afficheRoutes from './routes/affiches'
import adminRoutes from './routes/admins'
import vagueRoutes from './routes/vagues'
import logsRoutes from './routes/logs'
import etudiantRoutes from './routes/etudiants'




dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

app.use(helmet())
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173'
}))
app.use(express.json())
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
}))


app.use('/api/auth', authRoutes)
app.use('/api/logs', logsRoutes)
app.use('/api/inscriptions', inscriptionRoutes)
app.use('/api/affiches', afficheRoutes)
app.use('/api/admins', adminRoutes)
app.use('/api/etudiants', etudiantRoutes)
app.use('/api/vagues', vagueRoutes)


app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`))