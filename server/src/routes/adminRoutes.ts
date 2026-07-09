import { Router } from 'express'
import { authenticateToken } from '../middleware/authenticateToken'
import { authorizeAdmin } from '../middleware/authorizeAdmin'
import { getAllUsers, deleteUser } from '../controllers/adminController'

const router = Router()

router.get('/users', authenticateToken, authorizeAdmin, getAllUsers)
router.delete('/users/:id', authenticateToken, authorizeAdmin, deleteUser)

export default router