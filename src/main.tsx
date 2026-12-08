import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { Submissions } from './components/Submissions.tsx'
import { ThankYouPage } from './components/ThankYouPage.tsx'
import { captureTracking } from './services/tracking.ts'

captureTracking()

export function RootRouter() {
  const getPath = () => window.location.pathname.replace(/\/$/, '') || '/'
  const [currentPath, setCurrentPath] = useState(getPath)

  useEffect(() => {
    const handlePopState = () => setCurrentPath(getPath())
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  if (currentPath === '/submissions') {
    return <Submissions />
  }

  if (currentPath === '/thank-you') {
    return <ThankYouPage />
  }

  return <App />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RootRouter />
  </StrictMode>,
)

