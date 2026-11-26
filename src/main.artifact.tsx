// Entry for the shareable single-page build: in-memory routing and Google-hosted fonts.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { savedProfile } from './components/Profile'
import { fitScreen } from './fitScreen'

fitScreen()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* someone who already has an account on this phone goes straight to Home */}
    <MemoryRouter initialEntries={[savedProfile()?.email ? '/home' : '/']}>
      <App />
    </MemoryRouter>
  </StrictMode>,
)
