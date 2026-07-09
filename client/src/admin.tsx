import './index.css'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiFetch } from '../../server/src/api.ts'

interface User {
  id: string
  name: string
  email: string
  role: string
  email_verified: boolean
  created_at: string
}

function AdminDashboard() {
  const navigate = useNavigate()
  const admin = JSON.parse(localStorage.getItem('user') || '{}')

  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const fetchUsers = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await apiFetch('/api/admin/users')
      const data = await res.json()

      if (!res.ok) {
        setError(data.message)
        return
      }

      setUsers(data.users)
    } catch (err) {
      console.error(err)
      setError('Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const handleDelete = async (id: string, email: string) => {
    const confirmed = window.confirm(`Delete user ${email}? This cannot be undone.`)
    if (!confirmed) return

    setDeletingId(id)
    try {
      const res = await apiFetch(`/api/admin/users/${id}`, { method: 'DELETE' })
      const data = await res.json()

      if (!res.ok) {
        setError(data.message)
        return
      }

      setUsers(users.filter(u => u.id !== id))
    } catch (err) {
      console.error(err)
      setError('Failed to delete user')
    } finally {
      setDeletingId(null)
    }
  }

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
    <div className='min-h-screen p-8'>
      <div className='flex justify-between items-center mb-6'>
        <div>
          <h1 className='text-2xl font-bold'>Admin Dashboard</h1>
          <p className='text-gray-600'>Welcome, {admin.name}</p>
        </div>
        <button
          onClick={handleLogout}
          className='bg-red-600 text-white hover:bg-red-700 cursor-pointer p-2 px-5 rounded transition duration-150 ease-in-out'
        >
          Logout
        </button>
      </div>

      {error && (
        <p className='text-red-600 bg-red-50 p-2 rounded mb-4'>{error}</p>
      )}

      {loading ? (
        <p>Loading users...</p>
      ) : (
        <div className='overflow-x-auto'>
          <table className='w-full border-collapse'>
            <thead>
              <tr className='border-b border-gray-300 text-left'>
                <th className='p-2'>Name</th>
                <th className='p-2'>Email</th>
                <th className='p-2'>Role</th>
                <th className='p-2'>Verified</th>
                <th className='p-2'>Joined</th>
                <th className='p-2'>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className='border-b border-gray-200'>
                  <td className='p-2'>{u.name}</td>
                  <td className='p-2'>{u.email}</td>
                  <td className='p-2'>
                    <span className={`px-2 py-1 rounded text-xs ${u.role === 'admin' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className='p-2'>{u.email_verified ? '✓' : '✗'}</td>
                  <td className='p-2'>{new Date(u.created_at).toLocaleDateString()}</td>
                  <td className='p-2'>
                    <button
                      onClick={() => handleDelete(u.id, u.email)}
                      disabled={deletingId === u.id || u.id === admin.id}
                      className='text-red-600 hover:text-red-800 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed text-sm'
                    >
                      {deletingId === u.id ? 'Deleting...' : u.id === admin.id ? 'You' : 'Delete'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard