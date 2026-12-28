import { motion } from 'framer-motion'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Heart,
  Layers,
  Search,
  Sparkles,
  X,
} from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { isIllustrativeKey, resolveImageSrc } from '../data/media'
import IllustrativeVisual from './IllustrativeVisual'
import LightAmbientBackdrop from './LightAmbientBackdrop'
import OrnamentalDivider from './OrnamentalDivider'
import ProductCard from './ProductCard'

function CarouselRow({ children, title, subtitle, badge }) {
  const railRef = useRef(null)

  const scrollByAmount = (dir) => {
    if (!railRef.current) return
    const width = Math.min(railRef.current.clientWidth * 0.8, 520)
    railRef.current.scrollBy({ left: dir * width, behavior: 'smooth' })
  }

  return (
    <div>
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          {badge && (
            <p className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-[#102F68]/8 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#102F68]">
              {badge}
            </p>
          )}
          <h3 className="font-display text-xl font-extrabold tracking-tight text-[#102F68] sm:text-2xl">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-1 text-sm text-[#172033]/70">{subtitle}</p>
          )}
        </div>
        <div className="hidden shrink-0 items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={() => scrollByAmount(-1)}
            aria-label={`Scroll ${title} left`}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DCE4F0] bg-white text-[#102F68] shadow-sm transition hover:border-[#102F68] hover:bg-[#102F68] hover:text-[#FFC400]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(1)}
            aria-label={`Scroll ${title} right`}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DCE4F0] bg-white text-[#102F68] shadow-sm transition hover:border-[#102F68] hover:bg-[#102F68] hover:text-[#FFC400]"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        ref={railRef}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 pt-1 scroll-smooth"
      >
        {children}
      </div>
    </div>
  )
}

// 8 curated homepage preview sections mapped to existing database category slugs (zero duplicates).
const HOME_CATEGORY_SECTIONS = [
  {
    id: 'sec-hardware',
    primarySlug: 'hardware-hand-tools',
    matchSlugs: [
      'hardware-hand-tools',
      'nuts-bolts-screws-fasteners',
      'welding-products',
      'construction-repair-essentials',
    ],
    titleEn: 'Hardware & Hand Tools',
    titleHi: 'हार्डवेयर और औज़ार',
  },
  {
    id: 'sec-electrical',
    primarySlug: 'electrical-supplies',
    matchSlugs: [
      'electrical-supplies',
      'switches-sockets-accessories',
      'lighting-led-products',
    ],
    titleEn: 'Electrical Supplies',
    titleHi: 'इलेक्ट्रिकल सामग्री',
  },
  {
    id: 'sec-plumbing',
    primarySlug: 'plumbing-pipes-fittings',
    matchSlugs: ['plumbing-pipes-fittings', 'taps-valves-sanitary'],
    titleEn: 'Plumbing Pipes & Fittings',
    titleHi: 'प्लंबिंग पाइप और फिटिंग',
  },
  {
    id: 'sec-paints',
    primarySlug: 'paints-painting-accessories',
    matchSlugs: ['paints-painting-accessories', 'paint-brushes-rollers'],
    titleEn: 'Paints & Painting Accessories',
    titleHi: 'पेंट्स और पेंटिंग सामग्री',
  },
  {
    id: 'sec-locks',
    primarySlug: 'door-locks-security',
    matchSlugs: ['door-locks-security'],
    titleEn: 'Door Locks & Security Fittings',
    titleHi: 'ताले और सुरक्षा फिटिंग',
  },
  {
    id: 'sec-bathroom',
    primarySlug: 'bathroom-accessories',
    matchSlugs: ['bathroom-accessories'],
    titleEn: 'Bathroom Accessories',
    titleHi: 'बाथरूम एक्सेसरीज़',
  },
  {
    id: 'sec-appliances',
    primarySlug: 'fans-electrical-appliances',
    matchSlugs: ['fans-electrical-appliances'],
    titleEn: 'Electrical Appliances',
    titleHi: 'इलेक्ट्रिकल उपकरण',
  },
  {
    id: 'sec-household-agri',
    primarySlug: 'household-utility-products',
    matchSlugs: [
      'household-utility-products',
      'seeds-agricultural-products',
      'pesticides-agricultural-supplies',
    ],
    titleEn: 'Household & Agriculture Products',
    titleHi: 'घरेलू और कृषि उत्पाद',
  },
]

const CATALOGUE_PAGE_STEP = 12

export default function ProductCatalogue({
  categories,
  products,
  brands,
  settings,
  lang,
  t,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  selectedBrand,
  setSelectedBrand,
  showFavoritesOnly,
  setShowFavoritesOnly,
  favorites,
  recentlyViewed,
  basketIds,
  compareIds,
  onToggleFavorite,
  onToggleBasket,
  onToggleCompare,
  onOpenDetail,
}) {
  const [visibleCount, setVisibleCount] = useState(CATALOGUE_PAGE_STEP)

  const localizedCatName = (cat) =>
    lang === 'hi'
      ? t.categoryNames?.[cat.slug] || cat.hindiName || cat.name
      : cat.name

  const categoryMap = useMemo(() => {
    const map = {}
    categories.forEach((c) => {
      map[c.slug] =
        lang === 'hi'
          ? t.categoryNames?.[c.slug] || c.hindiName || c.name
          : c.name
    })
    return map
  }, [categories, lang, t])

  // Defense-in-depth: never expose inactive products publicly
  const activeProducts = useMemo(
    () => products.filter((p) => p.active !== false),
    [products],
  )

  const countByCategory = useMemo(() => {
    const counts = {}
    activeProducts.forEach((p) => {
      counts[p.categorySlug] = (counts[p.categorySlug] || 0) + 1
    })
    return counts
  }, [activeProducts])

  // Homepage Featured selection: strictly Active + Featured, capped at 8
  const featuredProducts = useMemo(
    () => activeProducts.filter((p) => p.featured).slice(0, 8),
    [activeProducts],
  )

  // Smart category preview sections: max 4 active items each, prioritizing Featured first
  const categorySections = useMemo(() => {
    return HOME_CATEGORY_SECTIONS.map((sec) => {
      const matched = activeProducts
        .filter((p) => sec.matchSlugs.includes(p.categorySlug))
        .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
      return {
        ...sec,
        totalCount: matched.length,
        previewItems: matched.slice(0, 4),
      }
    }).filter((sec) => sec.totalCount > 0)
  }, [activeProducts])

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return activeProducts.filter((p) => {
      if (selectedCategory !== 'all' && p.categorySlug !== selectedCategory) {
        return false
      }
      if (
        selectedBrand !== 'all' &&
        !(p.brand || '').toLowerCase().includes(selectedBrand.toLowerCase())
      ) {
        return false
      }
      if (showFavoritesOnly && !favorites.includes(p.id)) {
        return false
      }
      if (!q) return true
      const catName = (categoryMap[p.categorySlug] || '').toLowerCase()
      return (
        p.name.toLowerCase().includes(q) ||
        (p.brand || '').toLowerCase().includes(q) ||
        (p.subcategory || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        catName.includes(q)
      )
    })
  }, [
    activeProducts,
    searchQuery,
    selectedCategory,
    selectedBrand,
    showFavoritesOnly,
    favorites,
    categoryMap,
  ])

  const displayedProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount],
  )
  const hasMoreProducts = filteredProducts.length > displayedProducts.length

  const jumpToFullCatalogue = (slug = 'all') => {
    setSelectedCategory(slug)
    setSelectedBrand('all')
    setVisibleCount(CATALOGUE_PAGE_STEP)
    document
      .getElementById('catalogue-grid')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const recentProducts = useMemo(
    () =>
      recentlyViewed
        .map((id) => products.find((p) => p.id === id))
        .filter(Boolean)
        .slice(0, 6),
    [recentlyViewed, products],
  )

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedCategory('all')
    setSelectedBrand('all')
    setShowFavoritesOnly(false)
  }

  const hasActiveFilter =
    searchQuery.trim() ||
    selectedCategory !== 'all' ||
    selectedBrand !== 'all' ||
    showFavoritesOnly

  return (
    <section
      id="products"
      className="relative overflow-hidden bg-[#FAF8F2] py-16 sm:py-24"
    >
      <LightAmbientBackdrop preset="catalogue" />
      <div className="relative z-10 mx-auto w-full max-w-7xl space-y-14 px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          className="flex flex-col items-start justify-between gap-4 border-b border-[#DCE4F0] pb-6 md:flex-row md:items-end"
        >
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE4F0] bg-white px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#102F68]">
              <Layers className="h-3.5 w-3.5 text-[#FFC400]" />
              <span>{t.catalogue.badge}</span>
            </p>
            <h2
              className={`font-display mt-3 text-3xl font-extrabold tracking-[-0.025em] text-[#102F68] sm:text-4xl ${
                lang === 'hi' ? 'font-hindi' : ''
              }`}
            >
              {t.catalogue.title}
            </h2>
            <div className="mt-2.5">
              <OrnamentalDivider />
            </div>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#172033]/75 sm:text-base">
              {t.catalogue.subtitle}
            </p>
          </div>
          <p className="rounded-xl border border-[#DCE4F0] bg-white px-4 py-2 text-xs font-semibold text-[#102F68] shadow-sm">
            {categories.length} {t.catalogue.categoriesWord} · {products.length}{' '}
            {t.catalogue.listingsWord}
          </p>
        </motion.div>

        {/* 1. Categories Horizontal Carousel */}
        <CarouselRow
          badge={
            <>
              <Layers className="h-3 w-3 text-[#FFC400]" />
              {t.catalogue.browseDeptBadge}
            </>
          }
          title={t.catalogue.shopByCategory}
          subtitle={t.catalogue.categorySub}
        >
          {categories.map((cat) => {
            const count = countByCategory[cat.slug] || 0
            const active = selectedCategory === cat.slug
            const src = resolveImageSrc(cat)
            const isSample =
              cat.isIllustrative || isIllustrativeKey(cat.imageKey, cat.imageUrl)

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(active ? 'all' : cat.slug)
                  document
                    .getElementById('catalogue-grid')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }}
                className={`group flex w-[235px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border text-left transition-all duration-300 sm:w-[255px] ${
                  active
                    ? 'border-[#FFC400] bg-[#102F68] text-white shadow-xl ring-2 ring-[#FFC400]/50'
                    : 'border-[#DCE4F0] bg-white text-[#172033] hover:-translate-y-1 hover:border-[#FFC400]/70 hover:shadow-lg'
                }`}
              >
                <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden border-b border-[#EAE2D0]/60 bg-[#FAF8F2] p-2">
                  {src ? (
                    <img
                      src={src}
                      alt={localizedCatName(cat)}
                      loading="lazy"
                      className="h-full w-full object-contain object-center transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <IllustrativeVisual
                      imageKey={cat.imageKey}
                      compact
                      sampleLabel={t.catalogue.sampleVisual}
                    />
                  )}
                  <span
                    className={`absolute right-2.5 top-2.5 rounded-full px-2 py-0.5 text-[10px] font-bold shadow-sm ${
                      active
                        ? 'bg-[#FFC400] text-[#102F68]'
                        : 'bg-white/95 text-[#102F68]'
                    }`}
                  >
                    {count}{' '}
                    {count === 1
                      ? t.catalogue.itemSingular
                      : t.catalogue.itemPlural}
                  </span>
                  {src && isSample && (
                    <span className="absolute bottom-1.5 left-1.5 rounded bg-white/90 px-1.5 py-0.5 text-[9px] font-semibold text-[#102F68]">
                      {t.catalogue.sampleVisual}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-3.5">
                  <h4
                    className={`font-display text-sm font-extrabold leading-snug ${
                      active ? 'text-white' : 'text-[#102F68]'
                    } ${lang === 'hi' ? 'font-hindi' : ''}`}
                  >
                    {localizedCatName(cat)}
                  </h4>
                  {lang === 'en' && cat.hindiName && (
                    <p
                      className={`font-hindi mt-0.5 text-[11px] font-medium ${
                        active ? 'text-[#FFC400]' : 'text-[#172033]/60'
                      }`}
                    >
                      {cat.hindiName}
                    </p>
                  )}
                  <p
                    className={`mt-1.5 line-clamp-2 text-xs leading-relaxed ${
                      active ? 'text-[#DCE4F0]' : 'text-[#172033]/70'
                    }`}
                  >
                    {cat.description}
                  </p>
                </div>
              </button>
            )
          })}
        </CarouselRow>

        {/* 2. Featured Products Horizontal Carousel (Active + Featured, max 8) */}
        {featuredProducts.length > 0 && (
          <div className="space-y-4">
            <CarouselRow
              badge={
                <>
                  <Sparkles className="h-3 w-3 text-[#FFC400]" />
                  {t.catalogue.featuredBadge}
                </>
              }
              title={t.catalogue.featuredTitle}
              subtitle={t.catalogue.featuredSub}
            >
              {featuredProducts.map((product) => (
                <div
                  key={product.id}
                  className="w-[272px] shrink-0 snap-start sm:w-[298px]"
                >
                  <ProductCard
                    product={product}
                    categoryName={categoryMap[product.categorySlug] || 'Hardware'}
                    whatsappNumber={settings.whatsappNumber}
                    lang={lang}
                    t={t}
                    isFavorite={favorites.includes(product.id)}
                    isInBasket={basketIds.includes(product.id)}
                    isComparing={compareIds.includes(product.id)}
                    onToggleFavorite={onToggleFavorite}
                    onToggleBasket={onToggleBasket}
                    onToggleCompare={onToggleCompare}
                    onOpenDetail={onOpenDetail}
                  />
                </div>
              ))}
            </CarouselRow>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => jumpToFullCatalogue('all')}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE4F0] bg-white px-4 py-2 text-xs font-bold text-[#102F68] shadow-xs transition hover:border-[#FFC400] hover:bg-[#102F68] hover:text-[#FFC400]"
              >
                <span>{lang === 'hi' ? 'सभी उत्पाद देखें' : 'View All Products'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* 2b. Smart Category-Based Preview Sections (max 4 active items, Featured first) */}
        {categorySections.length > 0 && (
          <div className="space-y-10">
            {categorySections.map((sec) => (
              <div
                key={sec.id}
                className="rounded-3xl border border-[#EAE2D0] bg-white/85 p-5 shadow-xs backdrop-blur-[2px] sm:p-6"
              >
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#9A7200]">
                      {sec.totalCount}{' '}
                      {sec.totalCount === 1
                        ? t.catalogue.itemSingular
                        : t.catalogue.itemPlural}
                    </p>
                    <h3
                      className={`font-display mt-0.5 text-lg font-extrabold text-[#102F68] sm:text-xl ${
                        lang === 'hi' ? 'font-hindi' : ''
                      }`}
                    >
                      {lang === 'hi' ? sec.titleHi : sec.titleEn}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => jumpToFullCatalogue(sec.primarySlug)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#E6DEC9] bg-[#FAF7F0] px-3.5 py-1.5 text-xs font-bold text-[#102F68] transition hover:border-[#FFC400] hover:bg-[#102F68] hover:text-[#FFC400]"
                  >
                    <span>{lang === 'hi' ? 'सभी देखें' : 'View All'}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {sec.previewItems.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      categoryName={categoryMap[product.categorySlug] || sec.titleEn}
                      whatsappNumber={settings.whatsappNumber}
                      lang={lang}
                      t={t}
                      isFavorite={favorites.includes(product.id)}
                      isInBasket={basketIds.includes(product.id)}
                      isComparing={compareIds.includes(product.id)}
                      onToggleFavorite={onToggleFavorite}
                      onToggleBasket={onToggleBasket}
                      onToggleCompare={onToggleCompare}
                      onOpenDetail={onOpenDetail}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 3. Full Filterable Multi-Row Product Grid */}
        <div
          id="catalogue-grid"
          className="scroll-mt-24 rounded-3xl border border-[#DCE4F0] bg-white p-5 shadow-sm sm:p-7"
        >
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3
                className={`font-display text-xl font-extrabold text-[#102F68] sm:text-2xl ${
                  lang === 'hi' ? 'font-hindi' : ''
                }`}
              >
                {t.catalogue.allProducts}
              </h3>
              <p className="mt-0.5 text-xs text-[#172033]/65 sm:text-sm">
                {t.catalogue.showingPrefix}{' '}
                <span className="font-bold text-[#102F68]">
                  {filteredProducts.length}
                </span>{' '}
                {t.catalogue.ofWord} {products.length} {t.catalogue.itemsWord}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-[220px] flex-1 sm:w-64 sm:flex-initial">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#102F68]/50" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.catalogue.filterPlaceholder}
                  className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] pl-9 pr-3 text-sm text-[#172033] placeholder:text-[#172033]/45 focus:border-[#102F68] focus:bg-white focus:outline-none"
                />
              </div>

              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                aria-label={t.catalogue.allBrands}
                className="h-10 rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3 text-sm font-medium text-[#102F68] focus:border-[#102F68] focus:bg-white focus:outline-none"
              >
                <option value="all">{t.catalogue.allBrands}</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setShowFavoritesOnly((v) => !v)}
                className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition ${
                  showFavoritesOnly
                    ? 'border-[#FFC400] bg-[#FFC400] text-[#102F68]'
                    : 'border-[#DCE4F0] bg-[#F4F6FA] text-[#102F68] hover:border-[#102F68]/30'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${showFavoritesOnly ? 'fill-current' : ''}`} />
                <span>
                  {t.catalogue.saved} ({favorites.length})
                </span>
              </button>

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex h-10 items-center gap-1 rounded-xl border border-[#DCE4F0] bg-white px-3 text-xs font-bold text-[#172033] hover:bg-[#F4F6FA]"
                >
                  <X className="h-3.5 w-3.5" />
                  {t.catalogue.clear}
                </button>
              )}
            </div>
          </div>

          <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                selectedCategory === 'all'
                  ? 'bg-[#102F68] text-[#FFC400]'
                  : 'border border-[#DCE4F0] bg-[#F4F6FA] text-[#172033] hover:border-[#102F68]/30'
              }`}
            >
              {t.catalogue.allCategories}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === cat.slug
                    ? 'bg-[#102F68] text-[#FFC400]'
                    : 'border border-[#DCE4F0] bg-[#F4F6FA] text-[#172033] hover:border-[#102F68]/30'
                }`}
              >
                {localizedCatName(cat)}
              </button>
            ))}
          </div>

          {filteredProducts.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {displayedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    categoryName={categoryMap[product.categorySlug] || 'Hardware'}
                    whatsappNumber={settings.whatsappNumber}
                    lang={lang}
                    t={t}
                    isFavorite={favorites.includes(product.id)}
                    isInBasket={basketIds.includes(product.id)}
                    isComparing={compareIds.includes(product.id)}
                    onToggleFavorite={onToggleFavorite}
                    onToggleBasket={onToggleBasket}
                    onToggleCompare={onToggleCompare}
                    onOpenDetail={onOpenDetail}
                  />
                ))}
              </div>
              {hasMoreProducts && (
                <div className="mt-8 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + CATALOGUE_PAGE_STEP)}
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#102F68] px-6 text-xs font-bold text-[#FFC400] shadow-sm transition hover:bg-[#1A428A]"
                  >
                    <span>
                      {lang === 'hi'
                        ? `और उत्पाद देखें (${filteredProducts.length - displayedProducts.length} शेष)`
                        : `Load More Products (${filteredProducts.length - displayedProducts.length} remaining)`}
                    </span>
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#DCE4F0] bg-[#F4F6FA] px-6 py-12 text-center">
              <p className="font-display text-lg font-bold text-[#102F68]">
                {t.catalogue.noMatchesTitle}
              </p>
              <p className="mt-1 text-sm text-[#172033]/70">
                {t.catalogue.noMatchesSub}
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 inline-flex h-10 items-center rounded-xl bg-[#102F68] px-5 text-xs font-bold text-[#FFC400]"
              >
                {t.catalogue.showAllBtn}
              </button>
            </div>
          )}
        </div>

        {/* 4. Recently Viewed Products */}
        {recentProducts.length > 0 && (
          <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2 text-[#102F68]">
              <Clock className="h-4.5 w-4.5 text-[#FFC400]" />
              <h3 className="font-display text-base font-extrabold sm:text-lg">
                {t.catalogue.recentlyViewed}
              </h3>
            </div>
            <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
              {recentProducts.map((item) => {
                const src = resolveImageSrc(item)
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenDetail?.(item)}
                    className="flex w-52 shrink-0 items-center gap-3 rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] p-2.5 text-left transition hover:border-[#102F68]/30 hover:bg-white"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#EAE2D0] bg-white p-1">
                      {src ? (
                        <img
                          src={src}
                          alt={item.name}
                          className="h-full w-full object-contain object-center"
                        />
                      ) : (
                        <IllustrativeVisual imageKey={item.imageKey} compact />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#102F68]">
                        {item.name}
                      </p>
                      <p className="truncate text-[11px] text-[#172033]/65">
                        {item.brand || categoryMap[item.categorySlug]}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
