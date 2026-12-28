import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import PageBanner from '../components/PageBanner'
import PageMeta from '../components/PageMeta'
import ProductCatalogue from '../components/ProductCatalogue'
import { useSite } from '../context/SiteContext'
import { getProductUrl } from '../lib/slugs'

export default function ProductsPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const {
    siteData,
    activeProducts,
    lang,
    t,
    favorites,
    recentlyViewed,
    basketIds,
    compareIds,
    markRecentlyViewed,
    toggleFavorite,
    toggleBasket,
    toggleCompare,
  } = useSite()

  const searchQuery = searchParams.get('q') || ''
  const selectedCategory = searchParams.get('category') || 'all'
  const selectedBrand = searchParams.get('brand') || 'all'
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)

  const updateQueryParam = (key, val, fallback = 'all') => {
    const next = new URLSearchParams(searchParams)
    if (!val || val === fallback) next.delete(key)
    else next.set(key, val)
    setSearchParams(next, { replace: true })
  }

  return (
    <>
      <PageMeta
        title="Products Catalogue | Kumar Center"
        description="Browse hardware, electrical supplies, plumbing pipes, paints, door locks, bathroom accessories, appliances, seeds and agricultural products at Kumar Center, Getalsud, Ranchi."
        path="/products"
      />

      <PageBanner
        badge={t.catalogue.badge}
        title={t.catalogue.title}
        subtitle={t.catalogue.subtitle}
        crumbs={[{ label: t.nav.products }]}
        lang={lang}
      />

      <ProductCatalogue
        categories={siteData.categories}
        products={activeProducts}
        brands={siteData.brands}
        settings={siteData.settings}
        lang={lang}
        t={t}
        searchQuery={searchQuery}
        setSearchQuery={(v) => updateQueryParam('q', v, '')}
        selectedCategory={selectedCategory}
        setSelectedCategory={(v) => updateQueryParam('category', v, 'all')}
        selectedBrand={selectedBrand}
        setSelectedBrand={(v) => updateQueryParam('brand', v, 'all')}
        showFavoritesOnly={showFavoritesOnly}
        setShowFavoritesOnly={setShowFavoritesOnly}
        favorites={favorites}
        recentlyViewed={recentlyViewed}
        basketIds={basketIds}
        compareIds={compareIds}
        onToggleFavorite={toggleFavorite}
        onToggleBasket={toggleBasket}
        onToggleCompare={toggleCompare}
        onOpenDetail={(prod) => {
          markRecentlyViewed(prod.id)
          navigate(getProductUrl(prod))
        }}
      />
    </>
  )
}
