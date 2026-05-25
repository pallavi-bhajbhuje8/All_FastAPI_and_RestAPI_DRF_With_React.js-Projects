import { Link } from 'react-router-dom'

export default function LandingPage() {
  return (
    <div className='min-h-screen bg-gray-950 text-white'>
      <nav className='p-6 flex justify-between items-center border-b border-gray-800'>
        <h1 className='text-2xl font-bold'>OMEGA</h1>
        <div className='space-x-4'>
          <Link to='/login' className='px-4 py-2 text-gray-300 hover:text-white'>Sign In</Link>
          <Link to='/register' className='px-4 py-2 bg-blue-600 rounded hover:bg-blue-700'>Get Started</Link>
        </div>
      </nav>
      <div className='container mx-auto px-6 py-20 text-center'>
        <h1 className='text-6xl font-bold mb-6'>Project Management Reimagined</h1>
        <p className='text-xl text-gray-400 mb-10'>The ultimate SaaS platform for modern teams</p>
      </div>
    </div>
  )
}
