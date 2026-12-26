import { useEffect, useMemo, useState } from 'react'
import BrandsSection from '../components/BrandsSection'
import BulkEnquirySection from '../components/BulkEnquirySection'
import ContactSection from '../components/ContactSection'
import FaqSection from '../components/FaqSection'
import Footer from '../components/Footer'
import GallerySection from '../components/GallerySection'
import Hero from '../components/Hero'
import Navbar from '../components/Navbar'
import OwnerSection from '../components/OwnerSection'
import ProductCatalogue from '../components/ProductCatalogue'
import {
  CompareModal,
  FloatingActions,
  ProductDetailModal,
} from '../components/ProductModals'
import StoreInfoStrip from '../components/StoreInfoStrip'
import { FALLBACK_SITE_DATA } from '../data/fallbackData'
import { api } from '../lib/api'

function loadLocalArray(key) {
  try {
    const raw = localStorage.getItem(key)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export default function HomePage() {
  const [siteData, setSiteData] = useState(FALLBACK_SITE_DATA)
  const [lang, setLang] = useState('en')

  // Catalogue filter state
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedBrand, setSelectedBrand] = useState('all')
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)

  // Persisted client utility state
  const [favorites, setFavorites] = useState(() => loadLocalArray('kc_favorites'))
  const [recentlyViewed, setRecentlyViewed] = useState(() =>
    loadLocalArray('kc_recent'),
  )
  const [basketIds, setBasketIds] = useState(() => loadLocalArray('kc_basket'))
  const [compareIds, setCompareIds] = useState([])

  // Modals
  const [detailProduct, setDetailProduct] = useState(null)
  const [compareOpen, setCompareOpen] = useState(false)

  // Sync live data from Express API (graceful fallback if offline)
  useEffect(() => {
    let active = true
    api
      .getSiteData()
      .then((data) => {
        if (!active || !data) return
        setSiteData({
          settings: data.settings || FALLBACK_SITE_DATA.settings,
          categories: data.categories || FALLBACK_SITE_DATA.categories,
          brands: data.brands || FALLBACK_SITE_DATA.brands,
          products: data.products || FALLBACK_SITE_DATA.products,
          gallery: data.gallery || FALLBACK_SITE_DATA.gallery,
        })
      })
      .catch(() => {
        // Keep verified fallback dataset smoothly
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem('kc_favorites', JSON.stringify(favorites))
    } catch {
      // Ignore storage quota errors
    }
  }, [favorites])

  useEffect(() => {
    try {
      localStorage.setItem('kc_recent', JSON.stringify(recentlyViewed))
    } catch {
      // Ignore
    }
  }, [recentlyViewed])

  useEffect(() => {
    try {
      localStorage.setItem('kc_basket', JSON.stringify(basketIds))
    } catch {
      // Ignore
    }
  }, [basketIds])

  const categoryMap = useMemo(() => {
    const map = {}
    siteData.categories.forEach((c) => {
      map[c.slug] = c.name
    })
    return map
  }, [siteData.categories])

  const basketItems = useMemo(
    () =>
      basketIds
        .map((id) => siteData.products.find((p) => p.id === id))
        .filter(Boolean),
    [basketIds, siteData.products],
  )

  const compareItems = useMemo(
    () =>
      compareIds
        .map((id) => siteData.products.find((p) => p.id === id))
        .filter(Boolean),
    [compareIds, siteData.products],
  )

  const handleOpenDetail = (product) => {
    setDetailProduct(product)
    setRecentlyViewed((prev) =>
      [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 8),
    )
  }

  const handleToggleFavorite = (productId) => {
    setFavorites((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    )
  }

  const handleToggleBasket = (product) => {
    setBasketIds((prev) =>
      prev.includes(product.id)
        ? prev.filter((id) => id !== product.id)
        : [...prev, product.id],
    )
  }

  const handleToggleCompare = (productId) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) return prev.filter((id) => id !== productId)
      if (prev.length >= 3) return [...prev.slice(1), productId]
      return [...prev, productId]
    })
  }

  const jumpToCategory = (slug) => {
    setSelectedCategory(slug)
    setSelectedBrand('all')
    document
      .getElementById('catalogue-grid')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const jumpToBrand = (brandName) => {
    setSelectedBrand(brandName)
    setSelectedCategory('all')
    document
      .getElementById('catalogue-grid')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const jumpToSearch = (q) => {
    setSearchQuery(q)
    setSelectedCategory('all')
    setSelectedBrand('all')
    document
      .getElementById('catalogue-grid')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const scrollToBulk = () => {
    document.getElementById('bulk')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="min-h-svh bg-white text-[#172033]">
      <Navbar
        settings={siteData.settings}
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'en' ? 'hi' : 'en'))}
        basketCount={basketItems.length}
        onOpenBasket={scrollToBulk}
      />

      <main>
        <Hero
          settings={siteData.settings}
          products={siteData.products}
          categories={siteData.categories}
          lang={lang}
          onSelectProduct={handleOpenDetail}
          onJumpToCategory={jumpToCategory}
          onJumpToSearch={jumpToSearch}
        />

        <StoreInfoStrip settings={siteData.settings} />

        <ProductCatalogue
          categories={siteData.categories}
          products={siteData.products}
          brands={siteData.brands}
          settings={siteData.settings}
          lang={lang}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          selectedBrand={selectedBrand}
          setSelectedBrand={setSelectedBrand}
          showFavoritesOnly={showFavoritesOnly}
          setShowFavoritesOnly={setShowFavoritesOnly}
          favorites={favorites}
          recentlyViewed={recentlyViewed}
          basketIds={basketIds}
          compareIds={compareIds}
          onToggleFavorite={handleToggleFavorite}
          onToggleBasket={handleToggleBasket}
          onToggleCompare={handleToggleCompare}
          onOpenDetail={handleOpenDetail}
        />

        <BrandsSection
          brands={siteData.brands}
          lang={lang}
          onSelectBrand={jumpToBrand}
        />

        <OwnerSection settings={siteData.settings} lang={lang} />

        <GallerySection gallery={siteData.gallery} lang={lang} />

        <BulkEnquirySection
          settings={siteData.settings}
          categories={siteData.categories}
          basketItems={basketItems}
          onRemoveBasketItem={(id) =>
            setBasketIds((prev) => prev.filter((item) => item !== id))
          }
          onClearBasket={() => setBasketIds([])}
        />

        <FaqSection settings={siteData.settings} />

        <ContactSection settings={siteData.settings} lang={lang} />
      </main>

      <Footer
        settings={siteData.settings}
        categories={siteData.categories}
        onSelectCategory={jumpToCategory}
      />

      <FloatingActions
        whatsappNumber={siteData.settings.whatsappNumber}
        basketCount={basketItems.length}
        compareCount={compareItems.length}
        onOpenBasket={scrollToBulk}
        onOpenCompare={() => setCompareOpen(true)}
      />

      <ProductDetailModal
        product={detailProduct}
        categoryName={detailProduct ? categoryMap[detailProduct.categorySlug] : ''}
        whatsappNumber={siteData.settings.whatsappNumber}
        isFavorite={detailProduct ? favorites.includes(detailProduct.id) : false}
        isInBasket={detailProduct ? basketIds.includes(detailProduct.id) : false}
        onToggleFavorite={handleToggleFavorite}
        onToggleBasket={handleToggleBasket}
        onClose={() => setDetailProduct(null)}
      />

      <CompareModal
        isOpen={compareOpen}
        products={compareItems}
        categoryMap={categoryMap}
        whatsappNumber={siteData.settings.whatsappNumber}
        onRemove={(id) => setCompareIds((prev) => prev.filter((i) => i !== id))}
        onClear={() => setCompareIds([])}
        onClose={() => setCompareOpen(false)}
      />
    </div>
  )
}
