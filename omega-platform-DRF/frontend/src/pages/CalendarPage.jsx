import { useState } from 'react'
import { motion } from 'framer-motion'

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(null)

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

  const getDaysInMonth = (date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days = []
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i)
    }
    return days
  }

  const events = {
    '5': [{ title: 'Team Meeting', color: 'bg-blue-500', time: '10:00 AM' }],
    '12': [{ title: 'Project Deadline', color: 'bg-red-500', time: '5:00 PM' }],
    '18': [{ title: 'Client Call', color: 'bg-green-500', time: '2:00 PM' }],
    '25': [{ title: 'Review Sprint', color: 'bg-purple-500', time: '11:00 AM' }],
  }

  const days = getDaysInMonth(currentDate)
  const today = new Date().getDate()
  const isCurrentMonth = currentDate.getMonth() === new Date().getMonth()

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))
  }

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-5xl font-bold text-white mb-2 bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-transparent">
            Calendar
          </h1>
          <p className="text-gray-400 text-lg">Track your tasks and events</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar */}
          <div className="lg:col-span-2 bg-gray-900/90 backdrop-blur-xl border border-gray-800 rounded-2xl p-6">
            {/* Calendar Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </h2>
              <div className="flex gap-2">
                <button onClick={prevMonth} className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors text-white">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <button onClick={nextMonth} className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors text-white">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Day Names */}
            <div className="grid grid-cols-7 gap-2 mb-2">
              {dayNames.map(day => (
                <div key={day} className="text-center text-sm font-semibold text-gray-400 py-2">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-2">
              {days.map((day, idx) => (
                <motion.div
                  key={idx}
                  whileHover={day ? { scale: 1.05 } : {}}
                  onClick={() => day && setSelectedDate(day)}
                  className={`aspect-square p-2 rounded-xl transition-all cursor-pointer ${
                    day ? 'bg-gray-800 hover:bg-gray-700 border border-gray-700' : ''
                  } ${
                    day === today && isCurrentMonth ? 'ring-2 ring-blue-500 bg-blue-500/20' : ''
                  } ${
                    day === selectedDate ? 'ring-2 ring-purple-500' : ''
                  }`}
                >
                  {day && (
                    <>
                      <div className="text-white font-semibold text-sm mb-1">{day}</div>
                      {events[day] && (
                        <div className="space-y-1">
                          {events[day].map((event, i) => (
                            <div key={i} className={`${event.color} h-1 rounded-full`}></div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </motion.div>
              ))}
            </div>
          </div>

          {/* Upcoming Events */}
          <div className="bg-gray-900/90 backdrop-blur-xl border border-gray-800 rounded-2xl p-6">
            <h2 className="text-2xl font-bold text-white mb-6">Upcoming Events</h2>
            <div className="space-y-4">
              {Object.entries(events).map(([date, dayEvents]) => (
                dayEvents.map((event, idx) => (
                  <div key={`${date}-${idx}`} className="bg-gray-800 border border-gray-700 rounded-xl p-4 hover:border-gray-600 transition-colors">
                    <div className="flex items-start gap-3">
                      <div className={`w-1 h-full ${event.color} rounded-full`}></div>
                      <div className="flex-1">
                        <h3 className="text-white font-semibold mb-1">{event.title}</h3>
                        <p className="text-sm text-gray-400">
                          {monthNames[currentDate.getMonth()]} {date} • {event.time}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ))}
            </div>

            <button className="w-full mt-6 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition-all">
              + Add Event
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}