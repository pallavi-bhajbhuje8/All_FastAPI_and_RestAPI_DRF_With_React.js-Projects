export default function BoardPage() {
  return (
    <div className='p-8'>
      <h1 className='text-4xl font-bold text-white mb-4'>Board</h1>
      <div className='grid grid-cols-1 md:grid-cols-3 gap-4 mt-8'>
        <div className='bg-gray-800 rounded-lg p-4'>
          <h3 className='font-semibold text-white mb-3'>To Do</h3>
        </div>
        <div className='bg-gray-800 rounded-lg p-4'>
          <h3 className='font-semibold text-white mb-3'>In Progress</h3>
        </div>
        <div className='bg-gray-800 rounded-lg p-4'>
          <h3 className='font-semibold text-white mb-3'>Done</h3>
        </div>
      </div>
    </div>
  )
}
