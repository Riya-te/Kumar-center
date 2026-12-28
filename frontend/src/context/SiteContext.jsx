import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { FALLBACK_SITE_DATA } from '../data/fallbackData'
import { TRANSLATIONS } from '../i18n/translations'
import { api } from '../lib/api'

const SiteContext = createContext(null)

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
    return localStorage.getItem('kc_lang') === 'hi' ? 'hi' : 'en'
  } catch {
    return 'en'
  }
}

export function SiteProvider({ children }) {
  const [siteData, setSiteData] = useState(FALLBACK_SITE_DATA)
  const [lang, setLang] = useState(loadInitialLang)
  const [favorites, setFavorites] = useState(() => loadLocalArray('kc_favorites'))
  const [recentlyViewed, setRecentlyViewed] = useState(() => loadLocalArray('kc_recent'))
  const [basket, setBasket] = useState(() => loadBasketEntries())
  const [compareIds, setCompareIds] = useState([])
  const [compareOpen, setCompareOpen] = useState(false)

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en

  useEffect(() => {
    try {
      localStorage.setItem('kc_lang', lang)
      document.documentElement.lang = lang
    } catch {
      // Ignore
    }
  }, [lang])

  // Fetch public site data ONCE across all routes from the existing backend API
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
          products: (data.products || FALLBACK_SITE_DATA.products).filter(
            (p) => p.active !== false,
          ),
          gallery: data.gallery || FALLBACK_SITE_DATA.gallery,
        })
      })
      .catch(() => {
        // Retain verified fallback dataset smoothly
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

  const activeProducts = useMemo(
    () => (siteData.products || []).filter((p) => p.active !== false),
    [siteData.products],
  )

  const categoryMap = useMemo(() => {
    const map = {}
    ;(siteData.categories || []).forEach((c) => {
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
          const prod = activeProducts.find((p) => p.id === entry.id)
          return prod ? { ...prod, qty: entry.qty } : null
        })
        .filter(Boolean),
    [basket, activeProducts],
  )

  const compareItems = useMemo(
    () =>
      compareIds
        .map((id) => activeProducts.find((p) => p.id === id))
        .filter(Boolean),
    [compareIds, activeProducts],
  )

  const markRecentlyViewed = useCallback((productId) => {
    if (!productId) return
    setRecentlyViewed((prev) =>
      [productId, ...prev.filter((id) => id !== productId)].slice(0, 8),
    )
  }, [])

  const toggleFavorite = useCallback((productId) => {
    setFavorites((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    )
  }, [])

  const toggleBasket = useCallback((product) => {
    setBasket((prev) =>
      prev.some((b) => b.id === product.id)
        ? prev.filter((b) => b.id !== product.id)
        : [...prev, { id: product.id, qty: 1 }],
    )
  }, [])

  const updateBasketQty = useCallback((productId, qty) => {
    const safeQty = Math.max(1, Math.min(9999, Number(qty) || 1))
    setBasket((prev) =>
      prev.map((b) => (b.id === productId ? { ...b, qty: safeQty } : b)),
    )
  }, [])

  const removeBasketItem = useCallback((productId) => {
    setBasket((prev) => prev.filter((b) => b.id !== productId))
  }, [])

  const clearBasket = useCallback(() => setBasket([]), [])

  const toggleCompare = useCallback((productId) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) return prev.filter((id) => id !== productId)
      if (prev.length >= 3) return [...prev.slice(1), productId]
      return [...prev, productId]
    })
  }, [])

  const removeCompare = useCallback((productId) => {
    setCompareIds((prev) => prev.filter((id) => id !== productId))
  }, [])

  const clearCompare = useCallback(() => setCompareIds([]), [])

  const value = useMemo(
    () => ({
      siteData,
      activeProducts,
      categoryMap,
      lang,
      setLang,
      t,
      favorites,
      recentlyViewed,
      basket,
      basketIds,
      basketItems,
      compareIds,
      compareItems,
      compareOpen,
      setCompareOpen,
      markRecentlyViewed,
      toggleFavorite,
      toggleBasket,
      updateBasketQty,
      removeBasketItem,
      clearBasket,
      toggleCompare,
      removeCompare,
      clearCompare,
    }),
    [
      siteData,
      activeProducts,
      categoryMap,
      lang,
      t,
      favorites,
      recentlyViewed,
      basket,
      basketIds,
      basketItems,
      compareIds,
      compareItems,
      compareOpen,
      markRecentlyViewed,
      toggleFavorite,
      toggleBasket,
      updateBasketQty,
      removeBasketItem,
      clearBasket,
      toggleCompare,
      removeCompare,
      clearCompare,
    ],
  )

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSite() {
  const ctx = useContext(SiteContext)
  if (!ctx) {
    throw new Error('useSite must be used inside SiteProvider')
  }
  return ctx
}
