import { Request, Response } from 'express'
import bcrypt from 'bcrypt'
import pool from '../db'
import { generateOtp, hashOtp } from '../utils/otp'
import { sendOtpEmail, sendWelcomeEmail } from '../utils/sendEmail'


export const signup = async (req: Request, res: Response) => {
  const { name, email, password } = req.body
  const normalizedEmail = email?.toLowerCase().trim()

  if (!name || !normalizedEmail || !password) {
    return res.status(400).json({ field: null, message: 'All fields are required' })
  }

  if (password.length < 8 || password.length > 72) {
    return res.status(400).json({ field: 'password', message: 'Password must be between 8 and 72 characters' })
  }

  try {
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [normalizedEmail]
    )

    if (existingUser.rows.length > 0) {
      return res.status(409).json({ field: 'email', message: 'Email already exists' })
    }

    const passwordHash = await bcrypt.hash(password, 10)

    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, role, email_verified`,
      [name, normalizedEmail, passwordHash]
    )

    const newUser = result.rows[0]

    const otp = generateOtp()
    const otpHash = hashOtp(otp)
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000)

    await pool.query(
      `INSERT INTO email_verification_tokens (user_id, otp_hash, expires_at)
       VALUES ($1, $2, $3)`,
      [newUser.id, otpHash, expiresAt]
    )

    await sendOtpEmail(newUser.email, otp)

    return res.status(201).json({
      message: 'Account created. Please check your email for a verification code.',
      user: newUser
    })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ message: 'Something went wrong' })
  }
}


export const verifyOtp = async (req: Request, res: Response) => {
  const { email, otp } = req.body
  const normalizedEmail = email?.toLowerCase().trim()

  if (!normalizedEmail || !otp) {
    return res.status(400).json({ message: 'Email and OTP are required' })
  }

  try {
    const userResult = await pool.query(
      'SELECT id, name, email_verified FROM users WHERE email = $1',
      [normalizedEmail]
    )

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' })
    }

    const user = userResult.rows[0]

    if (user.email_verified) {
      return res.status(400).json({ message: 'Email already verified' })
    }

    const tokenResult = await pool.query(
      `SELECT id, otp_hash, expires_at, used, attempts
       FROM email_verification_tokens
       WHERE user_id = $1 AND used = false
       ORDER BY created_at DESC
       LIMIT 1`,
      [user.id]
    )

    if (tokenResult.rows.length === 0) {
      return res.status(400).json({ message: 'No pending verification found. Please request a new code.' })
    }

    const tokenRow = tokenResult.rows[0]

    if (new Date() > new Date(tokenRow.expires_at)) {
      return res.status(400).json({ message: 'Code expired. Please request a new one.' })
    }

    if (tokenRow.attempts >= 5) {
      return res.status(429).json({ message: 'Too many attempts. Please request a new code.' })
    }

    const otpHash = hashOtp(otp)

    if (otpHash !== tokenRow.otp_hash) {
      await pool.query(
        'UPDATE email_verification_tokens SET attempts = attempts + 1 WHERE id = $1',
        [tokenRow.id]
      )
      return res.status(400).json({ message: 'Invalid code' })
    }

    await pool.query('UPDATE email_verification_tokens SET used = true WHERE id = $1', [tokenRow.id])
    await pool.query('UPDATE users SET email_verified = true WHERE id = $1', [user.id])

    await sendWelcomeEmail(user.email, user.name)

    return res.status(200).json({ message: 'Email verified successfully' })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ message: 'Something went wrong' })
  }
}


export const resendOtp = async (req: Request, res: Response) => {
  const { email } = req.body
  const normalizedEmail = email?.toLowerCase().trim()

  if (!normalizedEmail) {
    return res.status(400).json({ message: 'Email is required' })
  }

  try {
    const userResult = await pool.query(
      'SELECT id, email_verified FROM users WHERE email = $1',
      [normalizedEmail]
    )

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'No account found with this email' })
    }

    const user = userResult.rows[0]

    if (user.email_verified) {
      return res.status(400).json({ message: 'Email is already verified' })
    }

    await pool.query(
      'UPDATE email_verification_tokens SET used = true WHERE user_id = $1 AND used = false',
      [user.id]
    )

    const otp = generateOtp()
    const otpHash = hashOtp(otp)
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000)

    await pool.query(
      `INSERT INTO email_verification_tokens (user_id, otp_hash, expires_at)
       VALUES ($1, $2, $3)`,
      [user.id, otpHash, expiresAt]
    )

    await sendOtpEmail(normalizedEmail, otp)

    return res.status(200).json({ message: 'A new verification code has been sent' })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ message: 'Something went wrong' })
  }
}