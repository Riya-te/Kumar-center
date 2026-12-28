import {
  ArrowLeft,
  Check,
  ChevronRight,
  ClipboardPlus,
  Heart,
  MessageCircle,
  Phone,
  Scale,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import IllustrativeVisual from '../components/IllustrativeVisual'
import LightAmbientBackdrop from '../components/LightAmbientBackdrop'
import PageMeta from '../components/PageMeta'
import ProductCard from '../components/ProductCard'
import { useSite } from '../context/SiteContext'
import { isIllustrativeKey, resolveImageSrc } from '../data/media'
import {
  buildWhatsAppLink,
  formatProductPrice,
  normalizeAvailability,
} from '../lib/api'
import { findProductBySlug, getProductUrl } from '../lib/slugs'

export default function ProductDetailPage() {
  const { slug } = useParams()
  const {
    siteData,
    activeProducts,
    categoryMap,
    lang,
    t,
    favorites,
    basketIds,
    compareIds,
    markRecentlyViewed,
    toggleFavorite,
    toggleBasket,
    toggleCompare,
  } = useSite()

  const product = useMemo(
    () => findProductBySlug(activeProducts, slug),
    [activeProducts, slug],
  )
  const [failedSrc, setFailedSrc] = useState(null)

  useEffect(() => {
    if (product?.id) markRecentlyViewed(product.id)
  }, [product?.id, markRecentlyViewed])

  const related = useMemo(() => {
    if (!product) return []
    return activeProducts
      .filter((p) => p.id !== product.id && p.categorySlug === product.categorySlug)
      .slice(0, 4)
  }, [activeProducts, product])

  if (!product) {
    return (
      <>
        <PageMeta
          title="Product Not Found | Kumar Center"
          description="Browse all available products at Kumar Center, Getalsud Bazar, Ranchi."
          path={`/products/${slug || ''}`}
        />
        <section className="flex min-h-[60svh] flex-col items-center justify-center bg-[#FAF8F2] px-4 pb-20 pt-32 text-center">
          <h1 className="font-display text-2xl font-extrabold text-[#102F68]">
            {lang === 'hi' ? 'उत्पाद नहीं मिला' : 'Product Not Found'}
          </h1>
          <p className="mt-2 max-w-md text-sm text-[#172033]/75">
            {lang === 'hi'
              ? 'यह उत्पाद अभी उपलब्ध नहीं है या हटाया जा चुका है।'
              : 'This product may be inactive or no longer listed in the catalogue.'}
          </p>
          <Link
            to="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#102F68] px-5 py-3 text-xs font-bold text-[#FFC400]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{lang === 'hi' ? 'सभी उत्पाद देखें' : 'Back to All Products'}</span>
          </Link>
        </section>
      </>
    )
  }

  const rawImgSrc = resolveImageSrc(product)
  const imgSrc = rawImgSrc && rawImgSrc !== failedSrc ? rawImgSrc : null
  const isSample =
    product.isIllustrative || isIllustrativeKey(product.imageKey, product.imageUrl)
  const categoryName = categoryMap[product.categorySlug] || product.categorySlug
  const availKey = normalizeAvailability(product.availability)
  const availMap = {
    in_stock: { label: t.catalogue.inStock, cls: 'border-emerald-200 bg-emerald-50 text-emerald-800' },
    confirm: { label: t.catalogue.confirmAvailability, cls: 'border-[#FFC400]/50 bg-[#FFF8DC] text-[#7A5900]' },
    out_of_stock: { label: t.catalogue.unavailable, cls: 'border-slate-300 bg-slate-100 text-slate-700' },
  }
  const avail = availMap[availKey] || availMap.confirm
  const localizedDesc =
    lang === 'hi' && t.productDescriptions?.[product.id]
      ? t.productDescriptions[product.id]
      : product.description
  const isFavorite = favorites.includes(product.id)
  const isInBasket = basketIds.includes(product.id)
  const isComparing = compareIds.includes(product.id)
  const priceLabel = formatProductPrice(product, lang)

  const waUrl = buildWhatsAppLink(
    siteData.settings.whatsappNumber,
    `Hello Kumar Center, I would like availability and price details for "${product.name}"${
      product.brand ? ` (${product.brand})` : ''
    }.`,
  )

  return (
    <>
      <PageMeta
        title={`${product.name} | Kumar Center`}
        description={`${product.name}${product.brand ? ` by ${product.brand}` : ''} — ${product.description || categoryName}. ${priceLabel}. Enquire at Kumar Center, Getalsud Bazar, Ranchi.`}
        path={getProductUrl(product)}
        image={imgSrc || '/og-logo.png'}
        type="product"
      />

      {/* Slim Navy Top Bar behind fixed navbar */}
      <div className="bg-[#0B214B] pb-6 pt-24 text-white sm:pt-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#DCE4F0]">
            <Link to="/" className="font-semibold hover:text-[#FFC400]">
              {lang === 'hi' ? 'होम' : 'Home'}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#FFC400]/70" />
            <Link to="/products" className="font-semibold hover:text-[#FFC400]">
              {t.nav.products}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#FFC400]/70" />
            <Link
              to={`/products?category=${encodeURIComponent(product.categorySlug)}`}
              className="font-semibold hover:text-[#FFC400]"
            >
              {categoryName}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#FFC400]/70" />
            <span className="truncate font-bold text-[#FFC400]">{product.name}</span>
          </nav>
        </div>
      </div>

      <section className="relative overflow-hidden bg-[#FAF8F2] py-10 sm:py-16">
        <LightAmbientBackdrop preset="catalogue" />
        <div className="relative z-10 mx-auto max-w-7xl space-y-14 px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 overflow-hidden rounded-3xl border border-[#E6DEC9] bg-white p-5 shadow-md sm:p-8 lg:grid-cols-12 lg:gap-10">
            {/* Large Product Image */}
            <div className="lg:col-span-6">
              <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border border-[#EAE2D0] bg-white p-3 sm:p-4">
                {imgSrc ? (
                  <img
                    src={imgSrc}
                    alt={product.name}
                    decoding="async"
                    onError={() => setFailedSrc(imgSrc)}
                    className="h-full w-full object-contain object-center"
                  />
                ) : (
                  <IllustrativeVisual
                    imageKey={product.imageKey}
                    sampleLabel={t.catalogue.sampleVisual}
                  />
                )}
                {imgSrc && (
                  <span
                    className={`absolute bottom-3 left-3 rounded-md px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm ${
                      isSample
                        ? 'border border-[#102F68]/10 bg-white/92 text-[#102F68]'
                        : 'bg-[#0B214B]/75 text-white'
                    }`}
                  >
                    {isSample ? t.catalogue.sampleVisual : t.catalogue.shopPhoto}
                  </span>
                )}
              </div>
            </div>

            {/* Product Information */}
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#102F68]/70">
                  <Link
                    to={`/products?category=${encodeURIComponent(product.categorySlug)}`}
                    className="hover:text-[#102F68] hover:underline"
                  >
                    {categoryName}
                  </Link>
                  {product.subcategory && (
                    <>
                      <span>/</span>
                      <span className="text-[#9A7200]">{product.subcategory}</span>
                    </>
                  )}
                </div>

                <h1 className="font-display mt-2 text-2xl font-extrabold leading-tight text-[#102F68] sm:text-3xl">
                  {product.name}
                </h1>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <span className={`rounded-full border px-3 py-1 text-xs font-bold ${avail.cls}`}>
                    {avail.label}
                  </span>
                  {product.brand && (
                    <Link
                      to={`/products?brand=${encodeURIComponent(product.brand)}`}
                      className="rounded-full border border-[#DCE4F0] bg-[#F4F6FA] px-3 py-1 text-xs font-bold text-[#102F68] hover:border-[#FFC400]"
                    >
                      {t.catalogue.brandLabel}: {product.brand}
                    </Link>
                  )}
                </div>

                <div className="mt-5 rounded-2xl border border-[#FFC400]/45 bg-[#FFFBF0] px-4 py-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#9A7200]">
                    {product.priceType === 'fixed' ? 'Price' : 'Pricing'}
                  </p>
                  <p className={`font-display mt-0.5 text-2xl font-extrabold text-[#102F68] ${lang === 'hi' ? 'font-hindi' : ''}`}>
                    {priceLabel}
                  </p>
                  <p className="mt-1 text-[11px] text-[#172033]/65">
                    {t.catalogue.priceNote}
                  </p>
                </div>

                {localizedDesc && (
                  <p className={`mt-5 text-sm leading-relaxed text-[#172033]/85 sm:text-base ${lang === 'hi' ? 'font-hindi' : ''}`}>
                    {localizedDesc}
                  </p>
                )}

                {product.specifications && (
                  <div className="mt-5 rounded-2xl border border-[#EAE2D0] bg-[#FAF7F0] p-4">
                    <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#102F68]">
                      {t.catalogue.specsLabel}
                    </h2>
                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[#172033]">
                      {product.specifications}
                    </p>
                  </div>
                )}
              </div>

              {/* Enquiry Actions (no checkout or online payments) */}
              <div className="mt-7 space-y-3">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#FFC400] px-5 text-sm font-extrabold text-[#102F68] shadow-sm transition hover:bg-[#FFD02C]"
                  >
                    <MessageCircle className="h-4.5 w-4.5" />
                    <span>{t.catalogue.enquireWhatsapp}</span>
                  </a>
                  <a
                    href={`tel:+91${siteData.settings.phone}`}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#102F68] px-5 text-sm font-bold text-white transition hover:bg-[#1A428A]"
                  >
                    <Phone className="h-4 w-4 text-[#FFC400]" />
                    <span>{t.nav.callShop}</span>
                  </a>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => toggleBasket(product)}
                    className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-bold transition ${
                      isInBasket
                        ? 'border-[#102F68] bg-[#102F68] text-white'
                        : 'border-[#DCE4F0] bg-[#F4F6FA] text-[#102F68] hover:border-[#FFC400]'
                    }`}
                  >
                    {isInBasket ? (
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#FFC400]" />
                    ) : (
                      <ClipboardPlus className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span className="truncate">
                      {isInBasket ? t.catalogue.addedBtn : t.catalogue.bulkListBtn}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleFavorite(product.id)}
                    className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-bold transition ${
                      isFavorite
                        ? 'border-[#FFC400] bg-[#FFF8DC] text-[#102F68]'
                        : 'border-[#DCE4F0] bg-[#F4F6FA] text-[#102F68] hover:border-[#FFC400]'
                    }`}
                  >
                    <Heart className={`h-3.5 w-3.5 shrink-0 ${isFavorite ? 'fill-[#FFC400] text-[#FFC400]' : ''}`} />
                    <span className="truncate">
                      {isFavorite ? t.catalogue.savedBtn : t.catalogue.saveBtn}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleCompare(product.id)}
                    className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-bold transition ${
                      isComparing
                        ? 'border-[#102F68] bg-[#102F68] text-[#FFC400]'
                        : 'border-[#DCE4F0] bg-[#F4F6FA] text-[#102F68] hover:border-[#FFC400]'
                    }`}
                  >
                    <Scale className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{t.catalogue.compareFloating}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {related.length > 0 && (
            <div>
              <h2 className="font-display mb-5 text-xl font-extrabold text-[#102F68]">
                {lang === 'hi' ? 'इसी श्रेणी के अन्य उत्पाद' : `More in ${categoryName}`}
              </h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {related.map((item) => (
                  <ProductCard
                    key={item.id}
                    product={item}
                    categoryName={categoryMap[item.categorySlug] || categoryName}
                    whatsappNumber={siteData.settings.whatsappNumber}
                    lang={lang}
                    t={t}
                    isFavorite={favorites.includes(item.id)}
                    isInBasket={basketIds.includes(item.id)}
                    isComparing={compareIds.includes(item.id)}
                    onToggleFavorite={toggleFavorite}
                    onToggleBasket={toggleBasket}
                    onToggleCompare={toggleCompare}
                    onOpenDetail={(p) => markRecentlyViewed(p.id)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
