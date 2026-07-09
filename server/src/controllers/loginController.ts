import { Request, Response } from 'express'
import bcrypt from 'bcrypt'
import pool from '../db'
import { generateAccessToken, generateRefreshToken } from '../utils/jwt'
import { hashToken } from '../utils/otp'

const MAX_FAILED_ATTEMPTS = 5
const LOCKOUT_WINDOW_MINUTES = 15

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body
  const normalizedEmail = email?.toLowerCase().trim()

  if (!normalizedEmail || !password) {
    return res.status(400).json({ message: 'Email and password are required' })
  }

  try {
    const recentAttempts = await pool.query(
      `SELECT COUNT(*) FROM login_attempts
       WHERE email_attempted = $1
       AND success = false
       AND attempted_at > NOW() - INTERVAL '${LOCKOUT_WINDOW_MINUTES} minutes'`,
      [normalizedEmail]
    )

    if (parseInt(recentAttempts.rows[0].count) >= MAX_FAILED_ATTEMPTS) {
      return res.status(429).json({
        message: `Too many failed attempts. Please try again in ${LOCKOUT_WINDOW_MINUTES} minutes.`
      })
    }

    const userResult = await pool.query(
      'SELECT id, name, email, password_hash, role, email_verified FROM users WHERE email = $1',
      [normalizedEmail]
    )

    if (userResult.rows.length === 0) {
      await pool.query(
        'INSERT INTO login_attempts (email_attempted, success) VALUES ($1, false)',
        [normalizedEmail]
      )
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    const user = userResult.rows[0]

    const passwordMatches = await bcrypt.compare(password, user.password_hash)

    if (!passwordMatches) {
      await pool.query(
        'INSERT INTO login_attempts (user_id, email_attempted, success) VALUES ($1, $2, false)',
        [user.id, normalizedEmail]
      )
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    if (!user.email_verified) {
      return res.status(403).json({ message: 'Please verify your email before logging in' })
    }

    await pool.query(
      'INSERT INTO login_attempts (user_id, email_attempted, success) VALUES ($1, $2, true)',
      [user.id, normalizedEmail]
    )

    const tokenPayload = { id: user.id, role: user.role }
    const accessToken = generateAccessToken(tokenPayload)
    const refreshToken = generateRefreshToken(tokenPayload)

    const refreshTokenHash = hashToken(refreshToken)
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

    await pool.query(
      `INSERT INTO refresh_tokens (user_id, token_hash, user_agent, expires_at)
       VALUES ($1, $2, $3, $4)`,
      [user.id, refreshTokenHash, req.headers['user-agent'] || null, expiresAt]
    )

    return res.status(200).json({
      message: 'Login successful',
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ message: 'Something went wrong' })
  }
}