import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import pool from './db'
import authRoutes from './routes/authRoutes'
import protectedRoutes from './routes/protectedRoutes'
import helmet from 'helmet'
import adminRoutes from './routes/adminRoutes'
dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(helmet())
app.use(express.json())


app.use('/api/auth', authRoutes)
app.use('/api', protectedRoutes)
app.use('/api/admin', adminRoutes)

app.get('/api/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()')
    res.json({ status: 'ok', dbTime: result.rows[0].now })
  } catch (err) {
    console.error(err)
    res.status(500).json({ status: 'error', message: 'Database connection failed' })
  }
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})