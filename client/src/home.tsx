import './index.css'
import { useNavigate } from 'react-router-dom'

function Home() {
    const navigate = useNavigate()

  return (
    <div className='flex justify-center items-center gap-5 h-screen border'>
          <button onClick={() => navigate('/login')} className='bg-green-700 text-white hover:bg-green-800 cursor-pointer p-2 px-5 rounded transition duration-150 ease-in-out'>Login</button>
          <button onClick={() => navigate('/signup')} className='bg-green-700 text-white hover:bg-green-800 cursor-pointer p-2 px-5 rounded transition duration-150 ease-in-out'>Signup</button>
        </div>
  )
}

export default Home
