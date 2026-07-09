import './index.css'
import { useNavigate } from 'react-router-dom'

function UsersDashboard() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const handleLogout = async () => {
    const refreshToken = localStorage.getItem('refreshToken')

    try {
      await fetch('http://localhost:5000/api/auth/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken })
      })
    } catch (err) {
      console.error(err)
    } finally {
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('user')
      navigate('/login')
    }
  }

  return (
    <div className='flex flex-col justify-center items-center gap-5 h-screen'>
      <h1 className='text-2xl font-bold'>Welcome, {user.name}!</h1>
      <p className='text-gray-600'>{user.email}</p>
      <button
        onClick={handleLogout}
        className='bg-red-600 text-white hover:bg-red-700 cursor-pointer p-2 px-5 rounded transition duration-150 ease-in-out'
      >
        Logout
      </button>
    </div>
  )
}

export default UsersDashboard