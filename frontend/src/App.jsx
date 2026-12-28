import { MotionConfig } from 'framer-motion'
import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import SiteLayout from './components/SiteLayout'
import { SiteProvider } from './context/SiteContext'
import BrandsPage from './pages/BrandsPage'
import ContactPage from './pages/ContactPage'
import GalleryPage from './pages/GalleryPage'
import HomePage from './pages/HomePage'
import OurStoryPage from './pages/OurStoryPage'
import ProductDetailPage from './pages/ProductDetailPage'
import ProductsPage from './pages/ProductsPage'

const AdminPage = lazy(() => import('./pages/AdminPage'))

function ScrollToTopOnRoute() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const id = setTimeout(() => {
        const target = document.querySelector(hash)
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }, 60)
      return () => clearTimeout(id)
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname, hash])
  return null
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SiteProvider>
        <BrowserRouter>
          <ScrollToTopOnRoute />
          <Routes>
            <Route element={<SiteLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/products/:slug" element={<ProductDetailPage />} />
              <Route path="/brands" element={<BrandsPage />} />
              <Route path="/our-story" element={<OurStoryPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/contact" element={<ContactPage />} />
            </Route>
            <Route
              path="/admin"
              element={
                <Suspense
                  fallback={
                    <div className="flex min-h-svh items-center justify-center bg-[#0B214B] text-sm font-semibold text-[#FFC400]">
                      Loading dashboard…
                    </div>
                  }
                >
                  <AdminPage />
                </Suspense>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </SiteProvider>
    </MotionConfig>
  )
}

export default App
