import './index.css'
import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import loginImage from './assets/login.png'

function VerifyOtp() {
  const navigate = useNavigate()
  const location = useLocation()
  const email = location.state?.email

  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [resendMessage, setResendMessage] = useState('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6)
    setOtp(value)
    setError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (otp.length !== 6) {
      setError('Enter the 6-digit code')
      return
    }

    setLoading(true)

    try {
      const res = await fetch('http://localhost:5000/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp })
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.message)
        setLoading(false)
        return
      }

      navigate('/login')
    } catch (err) {
      console.error(err)
      setError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  const handleResend = async () => {
    setResending(true)
    setResendMessage('')

    try {
      const res = await fetch('http://localhost:5000/api/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })

      const data = await res.json()
      setResendMessage(data.message)
    } catch (err) {
      console.error(err)
      setResendMessage('Failed to resend code')
    } finally {
      setResending(false)
    }
  }

  if (!email) {
    return (
      <div className='flex h-screen'>
        <div className='w-full lg:w-1/2 flex items-center justify-center p-8'>
          <div className='w-full max-w-sm p-4 rounded-lg shadow-md bg-white/20 backdrop-blur-md border border-white/30 lg:shadow-none lg:bg-transparent lg:backdrop-blur-none lg:border-none lg:rounded-none lg:p-0 text-center'>
            <h1 className='text-2xl font-bold'>No email to verify</h1>
            <h2 className='mt-1'>Please sign up first to receive a verification code</h2>
            <button
              onClick={() => navigate('/signup')}
              className='w-full bg-green-700 text-white hover:bg-green-800 cursor-pointer p-2 px-5 rounded transition duration-150 ease-in-out mt-4'
            >
              Go to Sign Up
            </button>
          </div>
        </div>

        <div className='hidden lg:block lg:w-1/2'>
          <img
            src={loginImage}
            alt="Verify visual"
            className='w-full h-full object-cover'
          />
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
          <h1 className='text-2xl font-bold'>Verify your email</h1>
          <h2 className='mt-1'>Enter the 6-digit code sent to <span className='text-green-700 font-medium'>{email}</span></h2>

          <label
            htmlFor="otp"
            className={`block mt-4 font-medium ${error ? 'text-red-600' : ''}`}
          >
            Verification Code
          </label>
          <input
            id="otp"
            type="text"
            inputMode="numeric"
            placeholder='000000'
            value={otp}
            onChange={handleChange}
            maxLength={6}
            className={`w-full p-2 border rounded text-center text-2xl tracking-widest focus:outline-none focus:ring-2 ${
              error
                ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:border-green-700 focus:ring-green-700'
            }`}
          />
          {error && (
            <p className='text-red-600 text-sm mt-1'>{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className='w-full bg-green-700 text-white hover:bg-green-800 cursor-pointer p-2 px-5 rounded transition duration-150 ease-in-out mt-4 disabled:opacity-50 disabled:cursor-not-allowed'
          >
            {loading ? 'Verifying...' : 'Verify Email'}
          </button>

          <p className='text-center mt-2'>
            Didn't get a code?{' '}
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className='text-green-700 hover:text-green-800 cursor-pointer disabled:opacity-50'
            >
              {resending ? 'Sending...' : 'Resend code'}
            </button>
          </p>
          {resendMessage && (
            <p className='text-center text-sm mt-2 text-gray-600'>{resendMessage}</p>
          )}
        </form>
      </div>

      <div className='hidden lg:block lg:w-1/2'>
        <img
          src={loginImage}
          alt="Verify visual"
          className='w-full h-full object-cover'
        />
      </div>
    </div>
  )
}

export default VerifyOtp