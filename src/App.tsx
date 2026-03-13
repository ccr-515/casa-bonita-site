import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'

import { Layout } from './components/Layout'
import { SiteSoundtrackProvider } from './components/SiteSoundtrackProvider'
import { AboutPage } from './pages/AboutPage'
import { ContactPage } from './pages/ContactPage'
import { HomePage } from './pages/HomePage'
import { MixesPage } from './pages/MixesPage'
import { ScratcherPage } from './pages/ScratcherPage'
import { ShowsPage } from './pages/ShowsPage'

function ScrollToTop() {
  const location = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [location.pathname])

  return null
}

function App() {
  return (
    <SiteSoundtrackProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="mixes" element={<MixesPage />} />
            <Route path="shows" element={<ShowsPage />} />
            <Route path="scratcher" element={<ScratcherPage />} />
            <Route path="contact" element={<ContactPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </SiteSoundtrackProvider>
  )
}

export default App
