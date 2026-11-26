import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { fitScreen } from './fitScreen'
import { savedProfile } from './components/Profile'

fitScreen()

// Someone who already has an account on this phone opens straight to Home.
const BASE = import.meta.env.BASE_URL // '/' or '/sprout/'
if ((location.pathname === BASE || location.pathname + '/' === BASE) && savedProfile()?.email) history.replaceState(null, '', BASE + 'home')

// Offline support (only on the published website, not while developing).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register(BASE + 'sw.js').catch(() => {}))
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={BASE.replace(/\/$/, '')}>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
