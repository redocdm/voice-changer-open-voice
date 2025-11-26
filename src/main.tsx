import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { installMockElectronAPI } from './electronAPI.mock'

// Install mock API for browser-only development
installMockElectronAPI()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

