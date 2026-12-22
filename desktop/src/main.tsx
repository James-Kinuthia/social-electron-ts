import './index.css'
import React from 'react'
import App from './App.tsx'
import ReactDOM from 'react-dom/client'
import LoginPage from './pages/login.page.tsx'
import { RequireAuth } from './auth/require_auth.ts'
import { AuthProvider } from './provider/auth.provider.ts'
import { ThemeProvider } from './provider/theme.provider.tsx'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <RequireAuth fallback={<LoginPage />}>
          <App />
        </RequireAuth>
      </AuthProvider>
    </ThemeProvider>
  </React.StrictMode>,
)

// Use contextBridge
window.ipcRenderer?.on('main-process-message', (_event, message) => {
  console.log(message)
})
