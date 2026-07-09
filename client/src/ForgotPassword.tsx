import './index.css'
import { useState } from 'react'
import loginImage from './assets/login.png'

function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!email.trim()) {
      setError('Email must not be empty')
      return
    }

    setLoading(true)

    try {
      const res = await fetch('http://localhost:5000/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })

      const data = await res.json()
      setMessage(data.message)
    } catch (err) {
      console.error(err)
      setError('Something went wrong. Please try again.')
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
          <h1 className='text-2xl font-bold'>Forgot Password</h1>
          <h2 className='mt-1'>Enter your email and we'll send you a reset link</h2>

          <label
            htmlFor="email"
            className={`block mt-4 font-medium ${error ? 'text-red-600' : ''}`}
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            placeholder='Enter your email'
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setError('')
            }}
            className={`w-full p-2 border rounded focus:outline-none focus:ring-2 ${
              error
                ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:border-green-700 focus:ring-green-700'
            }`}
          />
          {error && <p className='text-red-600 text-sm mt-1'>{error}</p>}

          {message && (
            <p className='text-green-700 text-sm mt-2 bg-green-50 p-2 rounded'>{message}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className='w-full bg-green-700 text-white hover:bg-green-800 cursor-pointer p-2 px-5 rounded transition duration-150 ease-in-out mt-4 disabled:opacity-50 disabled:cursor-not-allowed'
          >
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>

          <p className='text-center mt-2'>
            Remember your password? <a href="/login" className='text-green-700 hover:text-green-800'>Back to login</a>
          </p>
        </form>
      </div>

      <div className='hidden lg:block lg:w-1/2'>
        <img src={loginImage} alt="Forgot password visual" className='w-full h-full object-cover' />
      </div>
    </div>
  )
}

export default ForgotPassword