import { Request, Response } from 'express'
import bcrypt from 'bcrypt'
import pool from '../db'
import { generateResetToken, hashToken } from '../utils/otp'
import { sendPasswordResetEmail } from '../utils/sendEmail'

export const forgotPassword = async (req: Request, res: Response) => {
  const { email } = req.body
  const normalizedEmail = email?.toLowerCase().trim()

  if (!normalizedEmail) {
    return res.status(400).json({ message: 'Email is required' })
  }

  try {
    const userResult = await pool.query('SELECT id FROM users WHERE email = $1', [normalizedEmail])

    if (userResult.rows.length === 0) {
      return res.status(200).json({
        message: 'If an account with that email exists, a reset link has been sent.'
      })
    }

    const user = userResult.rows[0]

    const resetToken = generateResetToken()
    const tokenHash = hashToken(resetToken)
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000)

    await pool.query(
      `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
       VALUES ($1, $2, $3)`,
      [user.id, tokenHash, expiresAt]
    )

    await sendPasswordResetEmail(normalizedEmail, resetToken)

    return res.status(200).json({
      message: 'If an account with that email exists, a reset link has been sent.'
    })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ message: 'Something went wrong' })
  }
}

export const resetPassword = async (req: Request, res: Response) => {
  const { token, newPassword } = req.body

  if (!token || !newPassword) {
    return res.status(400).json({ message: 'Token and new password are required' })
  }

  if (newPassword.length < 8 || newPassword.length > 72) {
    return res.status(400).json({ message: 'Password must be between 8 and 72 characters' })
  }

  try {
    const tokenHash = hashToken(token)

    const tokenResult = await pool.query(
      `SELECT id, user_id, expires_at, used FROM password_reset_tokens
       WHERE token_hash = $1`,
      [tokenHash]
    )

    if (tokenResult.rows.length === 0) {
      return res.status(400).json({ message: 'Invalid or expired reset link' })
    }

    const tokenRow = tokenResult.rows[0]

    if (tokenRow.used) {
      return res.status(400).json({ message: 'This reset link has already been used' })
    }

    if (new Date() > new Date(tokenRow.expires_at)) {
      return res.status(400).json({ message: 'This reset link has expired' })
    }

    const newPasswordHash = await bcrypt.hash(newPassword, 10)

    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [
      newPasswordHash,
      tokenRow.user_id
    ])

    await pool.query('UPDATE password_reset_tokens SET used = true WHERE id = $1', [tokenRow.id])

    await pool.query('UPDATE refresh_tokens SET revoked = true WHERE user_id = $1', [tokenRow.user_id])

    return res.status(200).json({ message: 'Password reset successfully' })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ message: 'Something went wrong' })
  }
}