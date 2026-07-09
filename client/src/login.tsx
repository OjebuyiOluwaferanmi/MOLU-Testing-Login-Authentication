import './index.css'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import loginImage from './assets/login.png'
import Spinner from './Spinner'

interface FormErrors {
  email?: string
  password?: string
}

function Login() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })

  const [errors, setErrors] = useState<FormErrors>({})
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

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

  const validate = () => {
    const newErrors: FormErrors = {}

    if (!formData.email.trim()) {
      newErrors.email = 'Email must not be empty'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Enter a valid email address'
    }

    if (!formData.password) {
      newErrors.password = 'Password must not be empty'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validate()) return

    setLoading(true)

    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        })
      })

      const data = await res.json()

      if (!res.ok) {
        if (res.status === 403 && data.message.includes('verify your email')) {
          navigate('/verify-otp', { state: { email: formData.email } })
          return
        }
        setErrors({ password: data.message })
        return
      }

      localStorage.setItem('accessToken', data.accessToken)
      localStorage.setItem('refreshToken', data.refreshToken)
      localStorage.setItem('user', JSON.stringify(data.user))

      if (data.user.role === 'admin') {
        navigate('/admin')
      } else {
        navigate('/user')
      }
    } catch (err) {
      console.error(err)
      setErrors({ password: 'Something went wrong. Please try again.' })
    } finally {
      setLoading(false)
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
          <h1 className='text-2xl font-bold'>Welcome back!</h1>
          <h2 className='mt-1'>Enter your credentials to access your account</h2>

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
          {errors.password && (
            <p className='text-red-600 text-sm mt-1'>{errors.password}</p>
          )}

          <div className='text-right mt-2'>
            <a href="/forgot-password" className='text-sm text-green-700 italic hover:underline'>
              forgot password?
            </a>
          </div>

          <button
            type="submit"
            disabled={loading}
            className='w-full bg-green-700 text-white hover:bg-green-800 cursor-pointer p-2 px-5 rounded transition-all duration-150 ease-in-out mt-4 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 hover:shadow-md flex items-center justify-center gap-2'
          >
            {loading ? <><Spinner /> Logging in...</> : 'Login'}
          </button>

          <p className='text-center mt-2'>
            Don't have an account? <a href="/signup" className='text-green-700 hover:text-green-800'>Sign up</a>
          </p>
        </form>
      </div>

      <div className='hidden lg:block lg:w-1/2'>
        <img
          src={loginImage}
          alt="Login visual"
          className='w-full h-full object-cover'
        />
      </div>
    </div>
  )
}

export default Login