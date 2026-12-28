import { Outlet, useNavigate } from 'react-router-dom'
import { useSite } from '../context/SiteContext'
import BrandLoader from './BrandLoader'
import Footer from './Footer'
import Navbar from './Navbar'
import { CompareModal, FloatingActions } from './ProductModals'
import ScrollProgressBar from './ScrollProgressBar'

export default function SiteLayout() {
  const navigate = useNavigate()
  const {
    siteData,
    categoryMap,
    lang,
    setLang,
    t,
    basketItems,
    compareItems,
    compareOpen,
    setCompareOpen,
    removeCompare,
    clearCompare,
  } = useSite()

  const openBulkEnquiry = () => {
    navigate('/contact#bulk')
  }

  const handleSelectCategory = (slug) => {
    navigate(`/products?category=${encodeURIComponent(slug)}`)
  }

  return (
    <div className="min-h-svh bg-white text-[#172033]">
      <BrandLoader />
      <ScrollProgressBar />

      <Navbar
        settings={siteData.settings}
        lang={lang}
        t={t}
        onSetLang={setLang}
        basketCount={basketItems.length}
        onOpenBasket={openBulkEnquiry}
      />

      <main>
        <Outlet />
      </main>

      <Footer
        settings={siteData.settings}
        categories={siteData.categories}
        lang={lang}
        t={t}
        onSelectCategory={handleSelectCategory}
      />

      <FloatingActions
        whatsappNumber={siteData.settings.whatsappNumber}
        basketCount={basketItems.length}
        compareCount={compareItems.length}
        t={t}
        onOpenBasket={openBulkEnquiry}
        onOpenCompare={() => setCompareOpen(true)}
      />

      <CompareModal
        isOpen={compareOpen}
        products={compareItems}
        categoryMap={categoryMap}
        whatsappNumber={siteData.settings.whatsappNumber}
        lang={lang}
        t={t}
        onRemove={removeCompare}
        onClear={clearCompare}
        onClose={() => setCompareOpen(false)}
      />
    </div>
  )
}
