import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'
import { Toaster } from 'react-hot-toast'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#12121c',
            color: '#f0f0ff',
            border: '1px solid #1e1e2e',
            borderRadius: '12px',
            fontFamily: 'Cabinet Grotesk, sans-serif',
            fontSize: '14px',
          },
          success: {
            iconTheme: { primary: '#39ff6a', secondary: '#12121c' },
          },
          error: {
            iconTheme: { primary: '#ff4d6d', secondary: '#12121c' },
          },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
)