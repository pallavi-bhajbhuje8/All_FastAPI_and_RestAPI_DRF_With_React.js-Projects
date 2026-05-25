import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'

export default function FilesPage() {
  const [files, setFiles] = useState([
    { id: 1, name: 'Project Proposal.pdf', size: '2.4 MB', type: 'pdf', uploadedBy: 'John Doe', uploadedAt: '2 hours ago', color: 'from-red-500 to-orange-500' },
    { id: 2, name: 'Design Mockups.fig', size: '8.1 MB', type: 'figma', uploadedBy: 'Jane Smith', uploadedAt: '5 hours ago', color: 'from-purple-500 to-pink-500' },
    { id: 3, name: 'Team Photo.jpg', size: '1.2 MB', type: 'image', uploadedBy: 'Mike Wilson', uploadedAt: '1 day ago', color: 'from-blue-500 to-cyan-500', preview: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400' },
    { id: 4, name: 'Meeting Notes.docx', size: '156 KB', type: 'doc', uploadedBy: 'Sarah Lee', uploadedAt: '2 days ago', color: 'from-blue-600 to-blue-700' },
    { id: 5, name: 'Financial Report.xlsx', size: '892 KB', type: 'excel', uploadedBy: 'Tom Brown', uploadedAt: '3 days ago', color: 'from-green-600 to-green-700' },
    { id: 6, name: 'Presentation.pptx', size: '4.5 MB', type: 'ppt', uploadedBy: 'John Doe', uploadedAt: '4 days ago', color: 'from-orange-600 to-red-600' },
  ])
  
  const [viewMode, setViewMode] = useState('grid') // grid or list
  const [selectedFile, setSelectedFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('all')
  const fileInputRef = useRef(null)

  const handleFileUpload = async (e) => {
    const uploadedFiles = Array.from(e.target.files)
    setUploading(true)

    for (const file of uploadedFiles) {
      await new Promise(resolve => setTimeout(resolve, 1000)) // Simulate upload
      
      const newFile = {
        id: Date.now() + Math.random(),
        name: file.name,
        size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
        type: file.type.includes('image') ? 'image' : file.name.split('.').pop(),
        uploadedBy: 'You',
        uploadedAt: 'Just now',
        color: 'from-blue-500 to-purple-500',
        preview: file.type.includes('image') ? URL.createObjectURL(file) : null
      }
      
      setFiles(prev => [newFile, ...prev])
      toast.success(`${file.name} uploaded successfully!`)
    }

    setUploading(false)
  }

  const deleteFile = (id) => {
    setFiles(files.filter(f => f.id !== id))
    setSelectedFile(null)
    toast.success('File deleted successfully!')
  }

  const getFileIcon = (type) => {
    const icons = {
      pdf: '📄',
      doc: '📝',
      docx: '📝',
      excel: '📊',
      xlsx: '📊',
      ppt: '📽️',
      pptx: '📽️',
      figma: '🎨',
      image: '🖼️',
      jpg: '🖼️',
      png: '🖼️',
      zip: '🗜️',
    }
    return icons[type] || '📎'
  }

  const filteredFiles = files.filter(file => {
    const matchesSearch = file.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterType === 'all' || file.type === filterType
    return matchesSearch && matchesFilter
  })

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-5xl font-bold text-white mb-2 bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-transparent">
          File Manager
        </h1>
        <p className="text-gray-400 text-lg">Upload, organize, and share your files</p>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="flex-1 relative">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search files..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-gray-900 border border-gray-800 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <select 
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-4 py-3 bg-gray-900 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-blue-500"
        >
          <option value="all">All Files</option>
          <option value="image">Images</option>
          <option value="pdf">PDFs</option>
          <option value="doc">Documents</option>
          <option value="excel">Spreadsheets</option>
        </select>

        <div className="flex gap-2 bg-gray-900 border border-gray-800 rounded-xl p-1">
          <button 
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
          </button>
          <button 
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={handleFileUpload}
          className="hidden"
        />
        <button 
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50 flex items-center gap-2"
        >
          {uploading ? (
            <>
              <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Uploading...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              Upload Files
            </>
          )}
        </button>
      </div>

      {/* Files Display */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence>
            {filteredFiles.map((file, idx) => (
              <motion.div
                key={file.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: idx * 0.05 }}
                onClick={() => setSelectedFile(file)}
                className="group bg-gray-900 border border-gray-800 rounded-2xl p-6 hover:border-gray-700 transition-all cursor-pointer hover:scale-105"
              >
                {file.preview ? (
                  <div className="w-full h-40 rounded-xl overflow-hidden mb-4">
                    <img src={file.preview} alt={file.name} className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className={`w-full h-40 bg-gradient-to-br ${file.color} rounded-xl flex items-center justify-center text-6xl mb-4`}>
                    {getFileIcon(file.type)}
                  </div>
                )}
                
                <h3 className="text-white font-semibold mb-2 truncate group-hover:text-blue-400 transition-colors">
                  {file.name}
                </h3>
                <div className="flex items-center justify-between text-sm text-gray-400">
                  <span>{file.size}</span>
                  <span>{file.uploadedAt}</span>
                </div>
                <p className="text-xs text-gray-500 mt-2">By {file.uploadedBy}</p>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-800 border-b border-gray-700">
              <tr>
                <th className="text-left p-4 text-gray-400 font-semibold">Name</th>
                <th className="text-left p-4 text-gray-400 font-semibold">Size</th>
                <th className="text-left p-4 text-gray-400 font-semibold">Uploaded By</th>
                <th className="text-left p-4 text-gray-400 font-semibold">Date</th>
                <th className="text-left p-4 text-gray-400 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredFiles.map(file => (
                <tr key={file.id} className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{getFileIcon(file.type)}</span>
                      <span className="text-white font-medium">{file.name}</span>
                    </div>
                  </td>
                  <td className="p-4 text-gray-400">{file.size}</td>
                  <td className="p-4 text-gray-400">{file.uploadedBy}</td>
                  <td className="p-4 text-gray-400">{file.uploadedAt}</td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <button className="p-2 hover:bg-gray-700 rounded-lg transition-colors text-blue-400">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                      </button>
                      <button className="p-2 hover:bg-gray-700 rounded-lg transition-colors text-red-400" onClick={() => deleteFile(file.id)}>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* File Preview Modal */}
      {selectedFile && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setSelectedFile(null)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-gray-900 border border-gray-800 rounded-2xl p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">{selectedFile.name}</h2>
                <p className="text-gray-400">{selectedFile.size} • Uploaded {selectedFile.uploadedAt} by {selectedFile.uploadedBy}</p>
              </div>
              <button onClick={() => setSelectedFile(null)} className="text-gray-400 hover:text-white">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {selectedFile.preview && (
              <img src={selectedFile.preview} alt={selectedFile.name} className="w-full rounded-xl mb-6" />
            )}

            <div className="flex gap-3">
              <button className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors">
                Download
              </button>
              <button className="flex-1 px-6 py-3 bg-gray-800 text-white rounded-xl font-semibold hover:bg-gray-700 transition-colors">
                Share
              </button>
              <button onClick={() => deleteFile(selectedFile.id)} className="px-6 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-colors">
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}