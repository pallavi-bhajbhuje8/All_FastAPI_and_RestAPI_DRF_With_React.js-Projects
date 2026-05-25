import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#2D2D2D',
            color: '#FFF8E7',
            fontFamily: 'DM Sans',
            fontWeight: 500,
          },
          success: {
            iconTheme: {
              primary: '#FFD700',
              secondary: '#2D2D2D',
            },
          },
          error: {
            iconTheme: {
              primary: '#FF4444',
              secondary: '#2D2D2D',
            },
          },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>,
)