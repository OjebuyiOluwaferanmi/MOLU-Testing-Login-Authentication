import { useNavigate } from 'react-router-dom'
import './index.css'
import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import loginImage from './assets/login.png'

interface FormErrors {
  name?: string
  email?: string
  password?: string
  confirmPassword?: string
}

const passwordRules = [
  { label: 'At least 8 characters', test: (pw: string) => pw.length >= 8 },
  { label: 'One uppercase letter (A-Z)', test: (pw: string) => /[A-Z]/.test(pw) },
  { label: 'One lowercase letter (a-z)', test: (pw: string) => /[a-z]/.test(pw) },
  { label: 'One number (0-9)', test: (pw: string) => /[0-9]/.test(pw) },
  { label: 'One special character (!@#$...)', test: (pw: string) => /[^A-Za-z0-9]/.test(pw) },
]

function Signup() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  })

  const [errors, setErrors] = useState<FormErrors>({})
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    setErrors({
      ...errors,
      [e.target.name]: undefined
    })
  }

  const getPasswordStrength = (password: string) => {
    const passedRules = passwordRules.filter(rule => rule.test(password)).length

    if (passedRules <= 2) return { label: 'Weak', color: 'bg-red-500', width: '33%' }
    if (passedRules <= 4) return { label: 'Medium', color: 'bg-yellow-500', width: '66%' }
    return { label: 'Strong', color: 'bg-green-600', width: '100%' }
  }

  const strength = getPasswordStrength(formData.password)

  const validate = () => {
    const newErrors: FormErrors = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Name must not be empty'
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email must not be empty'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Enter a valid email address'
    }

    if (!formData.password) {
      newErrors.password = 'Password must not be empty'
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters'
    } else if (formData.password.length > 72) {
      newErrors.password = 'Password must not exceed 72 characters'
    } else if (!passwordRules.every(rule => rule.test(formData.password))) {
      newErrors.password = 'Password does not meet all requirements'
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password'
    } else if (formData.confirmPassword !== formData.password) {
      newErrors.confirmPassword = 'Passwords do not match'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

 const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()

  if (!validate()) return

  try {
    const res = await fetch('http://localhost:5000/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: formData.name,
        email: formData.email,
        password: formData.password
      })
    })

    const data = await res.json()

    if (!res.ok) {
      // map backend error to the matching field, or show it generally
      if (data.field) {
        setErrors({ [data.field]: data.message })
      } else {
        setErrors({ name: data.message }) // fallback, shows somewhere visible
      }
      return
    }

    // success - go to OTP verification, passing the email along
    navigate('/verify-otp', { state: { email: formData.email } })
  } catch (err) {
    console.error(err)
    setErrors({ name: 'Something went wrong. Please try again.' })
  }
}

  return (
    <div className='flex h-screen'>
      <div className='w-full lg:w-1/2 flex items-center justify-center p-8'>
        <form
          onSubmit={handleSubmit}
          noValidate
          className='w-full max-w-sm p-4 rounded-lg shadow-md bg-white/20 backdrop-blur-md border border-white/30 lg:shadow-none lg:bg-transparent lg:backdrop-blur-none lg:border-none lg:rounded-none lg:p-0'
        >
          <h1 className='text-2xl font-bold'>Get Started Now</h1>
          <h2 className='mt-1'>Create your account to get started</h2>

          <label
            htmlFor="name"
            className={`block mt-4 font-medium ${errors.name ? 'text-red-600' : ''}`}
          >
            Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder='Enter your name'
            value={formData.name}
            onChange={handleChange}
            className={`w-full p-2 border rounded focus:outline-none focus:ring-2 ${
              errors.name
                ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:border-green-700 focus:ring-green-700'
            }`}
          />
          {errors.name && (
            <p className='text-red-600 text-sm mt-1'>{errors.name}</p>
          )}

          <label
            htmlFor="email"
            className={`block mt-4 font-medium ${errors.email ? 'text-red-600' : ''}`}
          >
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder='Enter your email'
            value={formData.email}
            onChange={handleChange}
            className={`w-full p-2 border rounded focus:outline-none focus:ring-2 ${
              errors.email
                ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:border-green-700 focus:ring-green-700'
            }`}
          />
          {errors.email && (
            <p className='text-red-600 text-sm mt-1'>{errors.email}</p>
          )}

          <label
            htmlFor="password"
            className={`block mt-4 font-medium ${errors.password ? 'text-red-600' : ''}`}
          >
            Password
          </label>
          <div className='relative'>
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder='Enter your password'
              maxLength={72}
              value={formData.password}
              onChange={handleChange}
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

          {formData.password && (
            <div className='mt-2'>
              <div className='w-full h-1.5 bg-gray-200 rounded'>
                <div
                  className={`h-1.5 rounded transition-all duration-200 ${strength.color}`}
                  style={{ width: strength.width }}
                />
              </div>
              <p className={`text-xs mt-1 font-medium ${
                strength.label === 'Weak' ? 'text-red-600' :
                strength.label === 'Medium' ? 'text-yellow-600' :
                'text-green-700'
              }`}>
                {strength.label} password
              </p>

              <ul className='mt-2 space-y-1'>
                {passwordRules.map((rule) => {
                  const passed = rule.test(formData.password)
                  return (
                    <li
                      key={rule.label}
                      className={`text-xs flex items-center gap-1.5 ${
                        passed ? 'text-green-700' : 'text-gray-500'
                      }`}
                    >
                      <span>{passed ? '✓' : '○'}</span>
                      {rule.label}
                    </li>
                  )
                })}
              </ul>
            </div>
          )}

          {errors.password && (
            <p className='text-red-600 text-sm mt-1'>{errors.password}</p>
          )}

          <label
            htmlFor="confirmPassword"
            className={`block mt-4 font-medium ${errors.confirmPassword ? 'text-red-600' : ''}`}
          >
            Confirm Password
          </label>
          <div className='relative'>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder='Re-enter your password'
              maxLength={72}
              value={formData.confirmPassword}
              onChange={handleChange}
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
          {errors.confirmPassword && (
            <p className='text-red-600 text-sm mt-1'>{errors.confirmPassword}</p>
          )}

          <button
            type="submit"
            className='w-full bg-green-700 text-white hover:bg-green-800 cursor-pointer p-2 px-5 rounded transition duration-150 ease-in-out mt-4'
          >
            Sign Up
          </button>

          <p className='text-center mt-2'>
            Already have an account? <a href="/login" className='text-green-700 hover:text-green-800'>Sign in</a>
          </p>
        </form>
      </div>

      <div className='hidden lg:block lg:w-1/2'>
        <img
          src={loginImage}
          alt="Signup visual"
          className='w-full h-full object-cover'
        />
      </div>
    </div>
  )
}

export default Signup