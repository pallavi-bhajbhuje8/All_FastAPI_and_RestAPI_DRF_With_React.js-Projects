import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'

export default function TaskDetailModal({ task, isOpen, onClose, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false)
  const [editedTask, setEditedTask] = useState(task || {})
  const [activeTab, setActiveTab] = useState('details') // details, comments, activity, attachments
  const [newComment, setNewComment] = useState('')
  const [comments, setComments] = useState([
    { id: 1, author: 'John Doe', content: 'Great progress on this task!', time: '2 hours ago', avatar: 'JD' },
    { id: 2, author: 'Jane Smith', content: 'Let me know if you need any help', time: '5 hours ago', avatar: 'JS' },
  ])

  const handleSave = () => {
    onUpdate(editedTask)
    setIsEditing(false)
    toast.success('Task updated successfully!')
  }

  const addComment = (e) => {
    e.preventDefault()
    if (!newComment.trim()) return

    const comment = {
      id: Date.now(),
      author: 'You',
      content: newComment,
      time: 'Just now',
      avatar: 'YU'
    }
    setComments([comment, ...comments])
    setNewComment('')
    toast.success('Comment added!')
  }

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      onDelete(task.id)
      onClose()
      toast.success('Task deleted!')
    }
  }

  if (!isOpen || !task) return null

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-gray-900 border border-gray-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-800 flex items-start justify-between">
          <div className="flex-1">
            {isEditing ? (
              <input
                type="text"
                value={editedTask.content}
                onChange={(e) => setEditedTask({...editedTask, content: e.target.value})}
                className="w-full text-2xl font-bold bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
              />
            ) : (
              <h2 className="text-3xl font-bold text-white mb-2">{task.content}</h2>
            )}
            <div className="flex items-center gap-3 mt-2">
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                task.priority === 'high' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                task.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                'bg-blue-500/20 text-blue-400 border border-blue-500/30'
              }`}>
                {task.priority?.toUpperCase()} PRIORITY
              </span>
              <span className="text-sm text-gray-400">Created 2 days ago</span>
            </div>
          </div>
          <div className="flex gap-2">
            {isEditing ? (
              <>
                <button onClick={handleSave} className="p-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors text-white">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </button>
                <button onClick={() => setIsEditing(false)} className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors text-white">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </>
            ) : (
              <button onClick={() => setIsEditing(true)} className="p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
            )}
            <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 px-6 pt-4 border-b border-gray-800">
          {['details', 'comments', 'activity', 'attachments'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-t-lg font-medium transition-colors capitalize ${
                activeTab === tab 
                  ? 'bg-gray-800 text-white' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'details' && (
            <div className="space-y-6">
              {/* Description */}
              <div>
                <h3 className="text-white font-semibold mb-3">Description</h3>
                <textarea
                  disabled={!isEditing}
                  value={editedTask.description || 'No description provided'}
                  onChange={(e) => setEditedTask({...editedTask, description: e.target.value})}
                  className="w-full h-32 bg-gray-800 border border-gray-700 rounded-lg p-4 text-white resize-none focus:outline-none focus:border-blue-500 disabled:opacity-50"
                />
              </div>

              {/* Assignee */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="text-white font-semibold mb-3">Assignee</h3>
                  <div className="flex items-center gap-3 bg-gray-800 border border-gray-700 rounded-lg p-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                      {task.assignee}
                    </div>
                    <div>
                      <p className="text-white font-medium">John Doe</p>
                      <p className="text-xs text-gray-400">john@example.com</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-white font-semibold mb-3">Due Date</h3>
                  <input
                    type="date"
                    disabled={!isEditing}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500 disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Labels */}
              <div>
                <h3 className="text-white font-semibold mb-3">Labels</h3>
                <div className="flex flex-wrap gap-2">
                  {['Bug', 'Feature', 'Documentation'].map(label => (
                    <span key={label} className="px-3 py-1 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-full text-sm font-medium">
                      {label}
                    </span>
                  ))}
                  {isEditing && (
                    <button className="px-3 py-1 border-2 border-dashed border-gray-600 text-gray-400 rounded-full text-sm font-medium hover:border-gray-500 hover:text-gray-300">
                      + Add Label
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'comments' && (
            <div className="space-y-4">
              {/* Add Comment */}
              <form onSubmit={addComment} className="bg-gray-800 border border-gray-700 rounded-lg p-4">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add a comment..."
                  className="w-full bg-transparent border-0 text-white placeholder-gray-500 focus:outline-none resize-none"
                  rows="3"
                />
                <div className="flex justify-end gap-2 mt-3">
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors">
                    Comment
                  </button>
                </div>
              </form>

              {/* Comments List */}
              <div className="space-y-4">
                {comments.map(comment => (
                  <div key={comment.id} className="bg-gray-800 border border-gray-700 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                        {comment.avatar}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-white font-semibold">{comment.author}</span>
                          <span className="text-xs text-gray-500">{comment.time}</span>
                        </div>
                        <p className="text-gray-300">{comment.content}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="space-y-4">
              {[
                { action: 'created this task', user: 'John Doe', time: '2 days ago', icon: '➕' },
                { action: 'changed priority to High', user: 'Jane Smith', time: '1 day ago', icon: '🔴' },
                { action: 'added a comment', user: 'Mike Wilson', time: '12 hours ago', icon: '💬' },
                { action: 'assigned to John Doe', user: 'Sarah Lee', time: '6 hours ago', icon: '👤' },
              ].map((activity, idx) => (
                <div key={idx} className="flex items-start gap-3 pb-4 border-b border-gray-800 last:border-0">
                  <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center text-lg">
                    {activity.icon}
                  </div>
                  <div className="flex-1">
                    <p className="text-white">
                      <span className="font-semibold">{activity.user}</span> {activity.action}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'attachments' && (
            <div>
              <div className="border-2 border-dashed border-gray-700 rounded-lg p-12 text-center hover:border-gray-600 transition-colors cursor-pointer">
                <svg className="w-12 h-12 text-gray-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="text-gray-400 mb-2">Drop files here or click to upload</p>
                <p className="text-sm text-gray-500">Supports: PDF, Images, Documents</p>
              </div>

              <div className="mt-6 space-y-3">
                {['screenshot.png', 'requirements.pdf'].map((file, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-gray-800 border border-gray-700 rounded-lg p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center text-2xl">
                        {file.includes('png') ? '🖼️' : '📄'}
                      </div>
                      <div>
                        <p className="text-white font-medium">{file}</p>
                        <p className="text-xs text-gray-400">2.4 MB • Uploaded 1 hour ago</p>
                      </div>
                    </div>
                    <button className="text-gray-400 hover:text-white">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-gray-800 flex justify-between">
          <button onClick={handleDelete} className="px-6 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors">
            Delete Task
          </button>
          <div className="flex gap-3">
            <button onClick={onClose} className="px-6 py-3 bg-gray-800 text-white rounded-lg font-semibold hover:bg-gray-700 transition-colors">
              Close
            </button>
            <button onClick={handleSave} className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all">
              Save Changes
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}