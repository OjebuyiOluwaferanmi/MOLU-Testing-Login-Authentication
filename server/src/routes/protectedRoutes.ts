import { Router, Response } from 'express'
import { authenticateToken, AuthRequest } from '../middleware/authenticateToken'
import { authorizeAdmin } from '../middleware/authorizeAdmin'

const router = Router()

router.get('/user/dashboard', authenticateToken, (req: AuthRequest, res: Response) => {
  res.json({ message: `Welcome, user ${req.user?.id}`, role: req.user?.role })
})

router.get('/admin/stats', authenticateToken, authorizeAdmin, (req: AuthRequest, res: Response) => {
  res.json({ message: 'Secret admin data', requestedBy: req.user?.id })
})

export default router