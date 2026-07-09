import { Request, Response } from 'express'
import pool from '../db'

export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, role, email_verified, created_at
       FROM users
       ORDER BY created_at DESC`
    )

    return res.status(200).json({ users: result.rows })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ message: 'Something went wrong' })
  }
}

export const deleteUser = async (req: Request, res: Response) => {
  const { id } = req.params

  try {
    const result = await pool.query(
      'DELETE FROM users WHERE id = $1 RETURNING id, email',
      [id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' })
    }

    return res.status(200).json({ message: 'User deleted successfully' })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ message: 'Something went wrong' })
  }
}