import './index.css'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import loginImage from './assets/login.png'

const passwordRules = [
  { label: 'At least 8 characters', test: (pw: string) => pw.length >= 8 },
  { label: 'One uppercase letter (A-Z)', test: (pw: string) => /[A-Z]/.test(pw) },
  { label: 'One lowercase letter (a-z)', test: (pw: string) => /[a-z]/.test(pw) },
  { label: 'One number (0-9)', test: (pw: string) => /[0-9]/.test(pw) },
  { label: 'One special character (!@#$...)', test: (pw: string) => /[^A-Za-z0-9]/.test(pw) },
]

function ResetPassword() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState<{ password?: string; confirmPassword?: string }>({})
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const getPasswordStrength = (pw: string) => {
    const passed = passwordRules.filter(rule => rule.test(pw)).length
    if (passed <= 2) return { label: 'Weak', color: 'bg-red-500', width: '33%' }
    if (passed <= 4) return { label: 'Medium', color: 'bg-yellow-500', width: '66%' }
    return { label: 'Strong', color: 'bg-green-600', width: '100%' }
  }

  const strength = getPasswordStrength(password)

  const validate = () => {
    const newErrors: { password?: string; confirmPassword?: string } = {}

    if (!password) {
      newErrors.password = 'Password must not be empty'
    } else if (password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters'
    } else if (password.length > 72) {
      newErrors.password = 'Password must not exceed 72 characters'
    } else if (!passwordRules.every(rule => rule.test(password))) {
      newErrors.password = 'Password does not meet all requirements'
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password'
    } else if (confirmPassword !== password) {
      newErrors.confirmPassword = 'Passwords do not match'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validate()) return

    setLoading(true)

    try {
      const res = await fetch('http://localhost:5000/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword: password })
      })

      const data = await res.json()

      if (!res.ok) {
        setErrors({ password: data.message })
        setLoading(false)
        return
      }

      setSuccess(true)
      setTimeout(() => navigate('/login'), 2000)
    } catch (err) {
      console.error(err)
      setErrors({ password: 'Something went wrong. Please try again.' })
      setLoading(false)
    }
  }

  if (!token) {
    return (
      <div className='flex h-screen'>
        <div className='w-full lg:w-1/2 flex items-center justify-center p-8'>
          <div className='w-full max-w-sm p-4 rounded-lg shadow-md bg-white/20 backdrop-blur-md border border-white/30 lg:shadow-none lg:bg-transparent lg:backdrop-blur-none lg:border-none lg:rounded-none lg:p-0 text-center'>
            <h1 className='text-2xl font-bold'>Invalid Link</h1>
            <h2 className='mt-1'>This password reset link is missing or invalid</h2>
            <button
              onClick={() => navigate('/forgot-password')}
              className='w-full bg-green-700 text-white hover:bg-green-800 cursor-pointer p-2 px-5 rounded transition duration-150 ease-in-out mt-4'
            >
              Request a new link
            </button>
          </div>
        </div>
        <div className='hidden lg:block lg:w-1/2'>
          <img src={loginImage} alt="Reset password visual" className='w-full h-full object-cover' />
        </div>
      </div>
    )
  }

  if (success) {
    return (
      <div className='flex h-screen'>
        <div className='w-full lg:w-1/2 flex items-center justify-center p-8'>
          <div className='w-full max-w-sm p-4 rounded-lg shadow-md bg-white/20 backdrop-blur-md border border-white/30 lg:shadow-none lg:bg-transparent lg:backdrop-blur-none lg:border-none lg:rounded-none lg:p-0 text-center'>
            <h1 className='text-2xl font-bold text-green-700'>Password Reset!</h1>
            <h2 className='mt-1'>Redirecting you to login...</h2>
          </div>
        </div>
        <div className='hidden lg:block lg:w-1/2'>
          <img src={loginImage} alt="Reset password visual" className='w-full h-full object-cover' />
        </div>
      </div>
    )
  }

  return (
    <div className='flex h-screen'>
      <div className='w-full lg:w-1/2 flex items-center justify-center p-8'>
        <form
          onSubmit={handleSubmit}
          noValidate
          className='w-full max-w-sm p-4 rounded-lg shadow-md bg-white/20 backdrop-blur-md border border-white/30 lg:shadow-none lg:bg-transparent lg:backdrop-blur-none lg:border-none lg:rounded-none lg:p-0'
        >
          <h1 className='text-2xl font-bold'>Reset Password</h1>
          <h2 className='mt-1'>Enter your new password below</h2>

          <label
            htmlFor="password"
            className={`block mt-4 font-medium ${errors.password ? 'text-red-600' : ''}`}
          >
            New Password
          </label>
          <div className='relative'>
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder='Enter new password'
              maxLength={72}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setErrors({ ...errors, password: undefined })
              }}
              className={`w-full p-2 pr-10 border rounded focus:outline-none focus:ring-2 ${
                errors.password
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                  : 'border-gray-300 focus:border-green-700 focus:ring-green-700'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className='absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 cursor-pointer'
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {password && (
            <div className='mt-2'>
              <div className='w-full h-1.5 bg-gray-200 rounded'>
                <div className={`h-1.5 rounded transition-all duration-200 ${strength.color}`} style={{ width: strength.width }} />
              </div>
              <p className={`text-xs mt-1 font-medium ${
                strength.label === 'Weak' ? 'text-red-600' : strength.label === 'Medium' ? 'text-yellow-600' : 'text-green-700'
              }`}>
                {strength.label} password
              </p>
              <ul className='mt-2 space-y-1'>
                {passwordRules.map((rule) => {
                  const passed = rule.test(password)
                  return (
                    <li key={rule.label} className={`text-xs flex items-center gap-1.5 ${passed ? 'text-green-700' : 'text-gray-500'}`}>
                      <span>{passed ? '✓' : '○'}</span>
                      {rule.label}
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
          {errors.password && <p className='text-red-600 text-sm mt-1'>{errors.password}</p>}

          <label
            htmlFor="confirmPassword"
            className={`block mt-4 font-medium ${errors.confirmPassword ? 'text-red-600' : ''}`}
          >
            Confirm New Password
          </label>
          <div className='relative'>
            <input
              id="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder='Re-enter new password'
              maxLength={72}
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value)
                setErrors({ ...errors, confirmPassword: undefined })
              }}
              className={`w-full p-2 pr-10 border rounded focus:outline-none focus:ring-2 ${
                errors.confirmPassword
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                  : 'border-gray-300 focus:border-green-700 focus:ring-green-700'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className='absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 cursor-pointer'
              tabIndex={-1}
            >
              {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.confirmPassword && <p className='text-red-600 text-sm mt-1'>{errors.confirmPassword}</p>}

          <button
            type="submit"
            disabled={loading}
            className='w-full bg-green-700 text-white hover:bg-green-800 cursor-pointer p-2 px-5 rounded transition duration-150 ease-in-out mt-4 disabled:opacity-50 disabled:cursor-not-allowed'
          >
            {loading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>
      </div>

      <div className='hidden lg:block lg:w-1/2'>
        <img src={loginImage} alt="Reset password visual" className='w-full h-full object-cover' />
      </div>
    </div>
  )
}

export default ResetPassword