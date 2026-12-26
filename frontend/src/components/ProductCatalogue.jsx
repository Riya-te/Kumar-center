import { motion } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Heart,
  Layers,
  Search,
  Sparkles,
  X,
} from 'lucide-react'
import { useMemo, useRef } from 'react'
import { isIllustrativeKey, resolveImageSrc } from '../data/media'
import IllustrativeVisual from './IllustrativeVisual'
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

export default function ProductCatalogue({
  categories,
  products,
  brands,
  settings,
  lang,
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
  const categoryMap = useMemo(() => {
    const map = {}
    categories.forEach((c) => {
      map[c.slug] = c.name
    })
    return map
  }, [categories])

  // Real calculated product count per category
  const countByCategory = useMemo(() => {
    const counts = {}
    products.forEach((p) => {
      counts[p.categorySlug] = (counts[p.categorySlug] || 0) + 1
    })
    return counts
  }, [products])

  const featuredProducts = useMemo(
    () => products.filter((p) => p.featured),
    [products],
  )

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return products.filter((p) => {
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
        (p.description || '').toLowerCase().includes(q) ||
        catName.includes(q)
      )
    })
  }, [
    products,
    searchQuery,
    selectedCategory,
    selectedBrand,
    showFavoritesOnly,
    favorites,
    categoryMap,
  ])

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
    <section id="products" className="relative bg-[#F4F6FA] py-16 sm:py-24">
      <div className="mx-auto w-full max-w-7xl space-y-14 px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          className="flex flex-col items-start justify-between gap-4 border-b border-[#DCE4F0] pb-6 md:flex-row md:items-end"
        >
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE4F0] bg-white px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#102F68]">
              <Layers className="h-3.5 w-3.5 text-[#FFC400]" />
              <span>{lang === 'hi' ? 'उत्पाद सूची' : 'Product Catalogue'}</span>
            </p>
            <h2 className="font-display mt-3 text-3xl font-extrabold tracking-[-0.025em] text-[#102F68] sm:text-4xl">
              {lang === 'hi'
                ? 'घर और निर्माण की हर श्रेणी'
                : 'Explore Categories & Products'}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#172033]/75 sm:text-base">
              Browse real items photographed at Kumar Center alongside
              clearly labelled illustrative categories. Contact us on WhatsApp
              to confirm current availability and pricing.
            </p>
          </div>
          <p className="rounded-xl border border-[#DCE4F0] bg-white px-4 py-2 text-xs font-semibold text-[#102F68]">
            {categories.length} Categories · {products.length} Listings
          </p>
        </motion.div>

        {/* 1. Categories Horizontal Carousel */}
        <CarouselRow
          badge={
            <>
              <Layers className="h-3 w-3 text-[#FFC400]" />
              Browse Departments
            </>
          }
          title={lang === 'hi' ? 'सभी श्रेणियाँ' : 'Shop by Category'}
          subtitle="Swipe or scroll to explore all 15 hardware & household categories."
        >
          {categories.map((cat) => {
            const count = countByCategory[cat.slug] || 0
            const active = selectedCategory === cat.slug
            const src = resolveImageSrc(cat)
            const illustrative =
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
                className={`group flex w-[230px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border text-left transition-all duration-300 sm:w-[250px] ${
                  active
                    ? 'border-[#FFC400] bg-[#102F68] text-white shadow-xl ring-2 ring-[#FFC400]/50'
                    : 'border-[#DCE4F0] bg-white text-[#172033] hover:-translate-y-1 hover:border-[#102F68]/30 hover:shadow-lg'
                }`}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#102F68]/5">
                  {illustrative || !src ? (
                    <IllustrativeVisual imageKey={cat.imageKey} compact />
                  ) : (
                    <img
                      src={src}
                      alt={cat.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <span
                    className={`absolute right-2.5 top-2.5 rounded-full px-2 py-0.5 text-[10px] font-bold shadow-sm ${
                      active
                        ? 'bg-[#FFC400] text-[#102F68]'
                        : 'bg-white/95 text-[#102F68]'
                    }`}
                  >
                    {count} {count === 1 ? 'item' : 'items'}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-3.5">
                  <h4
                    className={`font-display text-sm font-extrabold leading-snug ${
                      active ? 'text-white' : 'text-[#102F68]'
                    }`}
                  >
                    {cat.name}
                  </h4>
                  {cat.hindiName && (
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

        {/* 2. Featured Products Horizontal Carousel */}
        {featuredProducts.length > 0 && (
          <CarouselRow
            badge={
              <>
                <Sparkles className="h-3 w-3 text-[#FFC400]" />
                Featured Picks
              </>
            }
            title={
              lang === 'hi'
                ? 'मुख्य उत्पाद'
                : 'Featured from Our Shelves'
            }
            subtitle="Real photographs captured inside Kumar Center, Getalsud Bazar."
          >
            {featuredProducts.map((product) => (
              <div
                key={product.id}
                className="w-[270px] shrink-0 snap-start sm:w-[295px]"
              >
                <ProductCard
                  product={product}
                  categoryName={categoryMap[product.categorySlug] || 'Hardware'}
                  whatsappNumber={settings.whatsappNumber}
                  isFavorite={favorites.includes(product.id)}
                  isInBasket={basketIds.includes(product.id)}
                  isComparing={compareIds.includes(product.id)}
                  onToggleFavorite={onToggleFavorite}
                  onToggleBasket={onToggleBasket}
                  onToggleCompare={onToggleCompare}
                  onOpenDetail={onOpenDetail}
                  compact
                />
              </div>
            ))}
          </CarouselRow>
        )}

        {/* 3. Full Filterable Product Grid */}
        <div
          id="catalogue-grid"
          className="scroll-mt-24 rounded-3xl border border-[#DCE4F0] bg-white p-5 shadow-sm sm:p-7"
        >
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="font-display text-xl font-extrabold text-[#102F68] sm:text-2xl">
                {lang === 'hi' ? 'सभी उत्पाद देखें' : 'All Products'}
              </h3>
              <p className="mt-0.5 text-xs text-[#172033]/65 sm:text-sm">
                Showing <span className="font-bold text-[#102F68]">{filteredProducts.length}</span> of {products.length} items
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Search */}
              <div className="relative min-w-[220px] flex-1 sm:w-64 sm:flex-initial">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#102F68]/50" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by product or brand..."
                  className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] pl-9 pr-3 text-sm text-[#172033] placeholder:text-[#172033]/45 focus:border-[#102F68] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Brand Select */}
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                aria-label="Filter by brand"
                className="h-10 rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3 text-sm font-medium text-[#102F68] focus:border-[#102F68] focus:bg-white focus:outline-none"
              >
                <option value="all">All Brands</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>

              {/* Favorites Filter */}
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
                <span>Saved ({favorites.length})</span>
              </button>

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex h-10 items-center gap-1 rounded-xl border border-[#DCE4F0] bg-white px-3 text-xs font-bold text-[#172033] hover:bg-[#F4F6FA]"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Horizontal Category Filter Chips */}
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
              All Categories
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
                {cat.name}
              </button>
            ))}
          </div>

          {/* Multi-Row Product Grid */}
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  categoryName={categoryMap[product.categorySlug] || 'Hardware'}
                  whatsappNumber={settings.whatsappNumber}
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
          ) : (
            <div className="rounded-2xl border border-dashed border-[#DCE4F0] bg-[#F4F6FA] px-6 py-12 text-center">
              <p className="font-display text-lg font-bold text-[#102F68]">
                No matching items found
              </p>
              <p className="mt-1 text-sm text-[#172033]/70">
                Try clearing your filters or message Kumar Center directly on
                WhatsApp to ask about any specific item.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 inline-flex h-10 items-center rounded-xl bg-[#102F68] px-5 text-xs font-bold text-[#FFC400]"
              >
                Show All Products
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
                Recently Viewed
              </h3>
            </div>
            <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
              {recentProducts.map((item) => {
                const src = resolveImageSrc(item)
                const illus =
                  item.isIllustrative || isIllustrativeKey(item.imageKey, item.imageUrl)
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenDetail?.(item)}
                    className="flex w-52 shrink-0 items-center gap-3 rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] p-2.5 text-left transition hover:border-[#102F68]/30 hover:bg-white"
                  >
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#102F68]/10">
                      {illus || !src ? (
                        <IllustrativeVisual imageKey={item.imageKey} compact />
                      ) : (
                        <img
                          src={src}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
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
