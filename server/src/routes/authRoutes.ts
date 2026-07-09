import { Router } from 'express'
import { signup, verifyOtp, resendOtp } from '../controllers/authController'
import { login } from '../controllers/loginController'
import { refresh, logout } from '../controllers/tokenController'
import { forgotPassword, resetPassword } from '../controllers/passwordController'
import { authLimiter, strictLimiter } from '../middleware/rateLimiter'

const router = Router()

router.post('/signup', authLimiter, signup)
router.post('/verify-otp', authLimiter, verifyOtp)
router.post('/resend-otp', authLimiter, resendOtp)
router.post('/login', authLimiter, login)
router.post('/refresh', refresh)
router.post('/logout', logout)
router.post('/forgot-password', strictLimiter, forgotPassword)
router.post('/reset-password', strictLimiter, resetPassword)

export default router