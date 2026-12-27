import { useCallback, useEffect, useMemo, useState } from 'react'
import BrandLoader from '../components/BrandLoader'
import BrandsSection from '../components/BrandsSection'
import BulkEnquirySection from '../components/BulkEnquirySection'
import CinematicShowcase from '../components/CinematicShowcase'
import ContactSection from '../components/ContactSection'
import ExploreSection from '../components/ExploreSection'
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
import ScrollProgressBar from '../components/ScrollProgressBar'
import StoreInfoStrip from '../components/StoreInfoStrip'
import { FALLBACK_SITE_DATA } from '../data/fallbackData'
import { TRANSLATIONS } from '../i18n/translations'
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

function loadBasketEntries() {
  try {
    const raw = localStorage.getItem('kc_basket')
    const parsed = raw ? JSON.parse(raw) : []
    if (!Array.isArray(parsed)) return []
    return parsed
      .map((item) => {
        if (typeof item === 'string') return { id: item, qty: 1 }
        if (item && typeof item.id === 'string') {
          return { id: item.id, qty: Math.max(1, Number(item.qty) || 1) }
        }
        return null
      })
      .filter(Boolean)
  } catch {
    return []
  }
}

function loadInitialLang() {
  try {
    const saved = localStorage.getItem('kc_lang')
    return saved === 'hi' ? 'hi' : 'en'
  } catch {
    return 'en'
  }
}

export default function HomePage() {
  const [siteData, setSiteData] = useState(FALLBACK_SITE_DATA)
  const [lang, setLang] = useState(loadInitialLang)
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en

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
  const [basket, setBasket] = useState(() => loadBasketEntries())
  const [compareIds, setCompareIds] = useState([])

  // Modals
  const [detailProduct, setDetailProduct] = useState(null)
  const [compareOpen, setCompareOpen] = useState(false)

  // Persist language choice across refreshes (no page reload!)
  useEffect(() => {
    try {
      localStorage.setItem('kc_lang', lang)
      document.documentElement.lang = lang
    } catch {
      // Ignore
    }
  }, [lang])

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
      // Ignore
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
      localStorage.setItem('kc_basket', JSON.stringify(basket))
    } catch {
      // Ignore
    }
  }, [basket])

  const categoryMap = useMemo(() => {
    const map = {}
    siteData.categories.forEach((c) => {
      map[c.slug] =
        lang === 'hi'
          ? t.categoryNames?.[c.slug] || c.hindiName || c.name
          : c.name
    })
    return map
  }, [siteData.categories, lang, t])

  const basketIds = useMemo(() => basket.map((b) => b.id), [basket])

  const basketItems = useMemo(
    () =>
      basket
        .map((entry) => {
          const prod = siteData.products.find((p) => p.id === entry.id)
          return prod ? { ...prod, qty: entry.qty } : null
        })
        .filter(Boolean),
    [basket, siteData.products],
  )

  const compareItems = useMemo(
    () =>
      compareIds
        .map((id) => siteData.products.find((p) => p.id === id))
        .filter(Boolean),
    [compareIds, siteData.products],
  )

  const handleOpenDetail = useCallback((product) => {
    setDetailProduct(product)
    setRecentlyViewed((prev) =>
      [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 8),
    )
  }, [])

  const handleToggleFavorite = useCallback((productId) => {
    setFavorites((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    )
  }, [])

  const handleToggleBasket = useCallback((product) => {
    setBasket((prev) =>
      prev.some((b) => b.id === product.id)
        ? prev.filter((b) => b.id !== product.id)
        : [...prev, { id: product.id, qty: 1 }],
    )
  }, [])

  const handleUpdateBasketQty = useCallback((productId, qty) => {
    const safeQty = Math.max(1, Math.min(9999, Number(qty) || 1))
    setBasket((prev) =>
      prev.map((b) => (b.id === productId ? { ...b, qty: safeQty } : b)),
    )
  }, [])

  const handleToggleCompare = useCallback((productId) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) return prev.filter((id) => id !== productId)
      if (prev.length >= 3) return [...prev.slice(1), productId]
      return [...prev, productId]
    })
  }, [])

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
      <BrandLoader />
      <ScrollProgressBar />

      <Navbar
        settings={siteData.settings}
        lang={lang}
        t={t}
        onSetLang={setLang}
        basketCount={basketItems.length}
        onOpenBasket={scrollToBulk}
      />

      <main>
        <Hero
          settings={siteData.settings}
          products={siteData.products}
          categories={siteData.categories}
          lang={lang}
          t={t}
          onSelectProduct={handleOpenDetail}
          onJumpToCategory={jumpToCategory}
          onJumpToSearch={jumpToSearch}
        />

        <ExploreSection
          lang={lang}
          t={t}
          onSelectCategory={jumpToCategory}
        />

        <CinematicShowcase
          settings={siteData.settings}
          lang={lang}
        />

        <StoreInfoStrip settings={siteData.settings} lang={lang} t={t} />

        <ProductCatalogue
          categories={siteData.categories}
          products={siteData.products}
          brands={siteData.brands}
          settings={siteData.settings}
          lang={lang}
          t={t}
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
          t={t}
          onSelectBrand={jumpToBrand}
        />

        <OwnerSection settings={siteData.settings} lang={lang} t={t} />

        <GallerySection gallery={siteData.gallery} t={t} />

        <BulkEnquirySection
          settings={siteData.settings}
          categories={siteData.categories}
          basketItems={basketItems}
          lang={lang}
          t={t}
          onUpdateQty={handleUpdateBasketQty}
          onRemoveBasketItem={(id) =>
            setBasket((prev) => prev.filter((item) => item.id !== id))
          }
          onClearBasket={() => setBasket([])}
        />

        <FaqSection settings={siteData.settings} t={t} />

        <ContactSection settings={siteData.settings} lang={lang} t={t} />
      </main>

      <Footer
        settings={siteData.settings}
        categories={siteData.categories}
        lang={lang}
        t={t}
        onSelectCategory={jumpToCategory}
      />

      <FloatingActions
        whatsappNumber={siteData.settings.whatsappNumber}
        basketCount={basketItems.length}
        compareCount={compareItems.length}
        t={t}
        onOpenBasket={scrollToBulk}
        onOpenCompare={() => setCompareOpen(true)}
      />

      <ProductDetailModal
        product={detailProduct}
        categoryName={detailProduct ? categoryMap[detailProduct.categorySlug] : ''}
        whatsappNumber={siteData.settings.whatsappNumber}
        lang={lang}
        t={t}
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
        lang={lang}
        t={t}
        onRemove={(id) => setCompareIds((prev) => prev.filter((i) => i !== id))}
        onClear={() => setCompareIds([])}
        onClose={() => setCompareOpen(false)}
      />
    </div>
  )
}
