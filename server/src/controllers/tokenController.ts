import { Request, Response } from 'express'
import pool from '../db'
import { verifyRefreshToken, generateAccessToken } from '../utils/jwt'
import { hashToken } from '../utils/otp'

export const refresh = async (req: Request, res: Response) => {
  const { refreshToken } = req.body

  if (!refreshToken) {
    return res.status(401).json({ message: 'Refresh token required' })
  }

  try {
    // verify the JWT signature/expiry first
    const decoded = verifyRefreshToken(refreshToken)

    // check it's still valid in the database (not revoked, not expired, exists)
    const tokenHash = hashToken(refreshToken)
    const tokenResult = await pool.query(
      `SELECT id, revoked, expires_at FROM refresh_tokens
       WHERE token_hash = $1 AND user_id = $2`,
      [tokenHash, decoded.id]
    )

    if (tokenResult.rows.length === 0) {
      return res.status(403).json({ message: 'Invalid refresh token' })
    }

    const tokenRow = tokenResult.rows[0]

    if (tokenRow.revoked) {
      return res.status(403).json({ message: 'Refresh token has been revoked' })
    }

    if (new Date() > new Date(tokenRow.expires_at)) {
      return res.status(403).json({ message: 'Refresh token expired' })
    }

    // issue a new access token
    const newAccessToken = generateAccessToken({ id: decoded.id, role: decoded.role })

    return res.status(200).json({ accessToken: newAccessToken })
  } catch (err) {
    console.error(err)
    return res.status(403).json({ message: 'Invalid or expired refresh token' })
  }
}

export const logout = async (req: Request, res: Response) => {
  const { refreshToken } = req.body

  if (!refreshToken) {
    return res.status(400).json({ message: 'Refresh token required' })
  }

  try {
    const tokenHash = hashToken(refreshToken)

    await pool.query(
      'UPDATE refresh_tokens SET revoked = true WHERE token_hash = $1',
      [tokenHash]
    )

    return res.status(200).json({ message: 'Logged out successfully' })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ message: 'Something went wrong' })
  }
}