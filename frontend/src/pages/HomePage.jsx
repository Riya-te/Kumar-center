import { ArrowRight, Clock, MapPin, MessageCircle, Phone, Sparkles } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import CallOwnerButton from '../components/CallOwnerButton'
import ExploreSection from '../components/ExploreSection'
import Hero from '../components/Hero'
import LightAmbientBackdrop from '../components/LightAmbientBackdrop'
import OrnamentalDivider from '../components/OrnamentalDivider'
import PageMeta from '../components/PageMeta'
import ProductCard from '../components/ProductCard'
import { useSite } from '../context/SiteContext'
import { MEDIA_MAP, resolveBrandLogo, resolveImageSrc } from '../data/media'
import { buildWhatsAppLink } from '../lib/api'
import { getProductUrl } from '../lib/slugs'

/**
 * Concise, curated homepage displaying ONLY the 8 approved sections:
 * 1. Hero  2. Featured Products (max 6)  3. Selected Categories
 * 4. Selected Brands  5. Short Owner Intro  6. Small Gallery Preview
 * 7. Contact & Store Info Preview  8. Footer (in SiteLayout)
 */
export default function HomePage() {
  const navigate = useNavigate()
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

  const { settings, categories, brands, gallery } = siteData

  // Strictly Active + Featured, maximum 6 on homepage
  const featuredPreview = useMemo(
    () => activeProducts.filter((p) => p.featured).slice(0, 6),
    [activeProducts],
  )

  // Compact curated brand preview (top 6 brands with logos first)
  const selectedBrands = useMemo(() => {
    return [...brands]
      .sort((a, b) => (resolveBrandLogo(a) ? 0 : 1) - (resolveBrandLogo(b) ? 0 : 1))
      .slice(0, 6)
  }, [brands])

  // Compact 4-photo authentic gallery preview
  const galleryPreview = useMemo(
    () =>
      [...gallery]
        .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
        .slice(0, 4),
    [gallery],
  )

  const waUrl = buildWhatsAppLink(
    settings.whatsappNumber,
    `Hello ${settings.businessName}, I visited your website and would like to enquire.`,
  )

  return (
    <>
      <PageMeta
        title="Kumar Center | Serving Getalsud Since 2000"
        description="Kumar Center (कुमार सेंटर) — Hardware, electrical, plumbing, paints, household and agricultural supplies at Getalsud Bazar, Angara, Ranchi, Jharkhand – 835103. Open daily 7 AM – 8 PM."
        path="/"
      />

      {/* 1. Hero Introduction */}
      <Hero
        settings={settings}
        products={activeProducts}
        categories={categories}
        lang={lang}
        t={t}
        onSelectProduct={(prod) => {
          markRecentlyViewed(prod.id)
          navigate(getProductUrl(prod))
        }}
        onJumpToCategory={(slug) =>
          navigate(`/products?category=${encodeURIComponent(slug)}`)
        }
        onJumpToSearch={(q) =>
          navigate(`/products?q=${encodeURIComponent(q)}`)
        }
      />

      {/* 2. Featured Products (4–6 max) */}
      {featuredPreview.length > 0 && (
        <section className="relative overflow-hidden bg-[#FAF8F2] py-14 sm:py-20">
          <LightAmbientBackdrop preset="catalogue" />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE4F0] bg-white px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#102F68]">
                  <Sparkles className="h-3.5 w-3.5 text-[#FFC400]" />
                  <span>{t.catalogue.featuredBadge}</span>
                </p>
                <h2 className={`font-display mt-2.5 text-2xl font-extrabold tracking-[-0.025em] text-[#102F68] sm:text-3xl ${lang === 'hi' ? 'font-hindi' : ''}`}>
                  {t.catalogue.featuredTitle}
                </h2>
                <div className="mt-2">
                  <OrnamentalDivider />
                </div>
              </div>
              <Link
                to="/products"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#102F68] px-5 py-2.5 text-xs font-bold text-[#FFC400] shadow-sm transition hover:bg-[#1A428A]"
              >
                <span>{lang === 'hi' ? 'सभी उत्पाद देखें' : 'View All Products'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featuredPreview.map((product) => (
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
                  onToggleFavorite={toggleFavorite}
                  onToggleBasket={toggleBasket}
                  onToggleCompare={toggleCompare}
                  onOpenDetail={(p) => markRecentlyViewed(p.id)}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. Selected Product Categories */}
      <ExploreSection
        lang={lang}
        t={t}
        onSelectCategory={(slug) =>
          navigate(`/products?category=${encodeURIComponent(slug)}`)
        }
      />

      {/* 4. Selected Brands Preview */}
      <section className="relative overflow-hidden border-y border-[#E9E2D2] bg-gradient-to-b from-white via-[#FFFEFA] to-white py-14 sm:py-16">
        <LightAmbientBackdrop preset="brands" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-7 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#102F68] sm:text-3xl">
                {t.brands.title}
              </h2>
              <div className="mt-2">
                <OrnamentalDivider />
              </div>
              <p className="mt-2 max-w-xl text-sm text-[#172033]/75">
                {t.brands.subtitle}
              </p>
            </div>
            <Link
              to="/brands"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE4F0] bg-white px-5 py-2.5 text-xs font-bold text-[#102F68] shadow-xs transition hover:border-[#FFC400] hover:bg-[#102F68] hover:text-[#FFC400]"
            >
              <span>{lang === 'hi' ? 'सभी ब्रांड देखें' : 'View All Brands'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
            {selectedBrands.map((brand) => {
              const logoSrc = resolveBrandLogo(brand)
              return (
                <Link
                  key={brand.id}
                  to={`/products?brand=${encodeURIComponent(brand.name)}`}
                  className="flex h-28 flex-col items-center justify-between rounded-2xl border border-[#DCE4F0] bg-white p-3.5 text-center shadow-xs transition hover:-translate-y-0.5 hover:border-[#FFC400] hover:shadow-md"
                >
                  <div className="flex h-12 w-full items-center justify-center">
                    {logoSrc ? (
                      <img
                        src={logoSrc}
                        alt={`${brand.name} logo`}
                        loading="lazy"
                        decoding="async"
                        className="max-h-10 max-w-[120px] object-contain"
                      />
                    ) : (
                      <span className="rounded-lg bg-[#102F68] px-2.5 py-1 font-display text-xs font-extrabold text-[#FFC400]">
                        {brand.name}
                      </span>
                    )}
                  </div>
                  <p className="font-display truncate text-xs font-extrabold text-[#102F68]">
                    {brand.name}
                  </p>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* 5. Short Owner Introduction */}
      <section className="relative overflow-hidden bg-[#FBF8F1] py-14 sm:py-20">
        <LightAmbientBackdrop preset="story" />
        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 sm:px-6 md:grid-cols-12 lg:gap-12 lg:px-8">
          <div className="mx-auto w-full max-w-xs md:col-span-4 md:max-w-none">
            <div className="overflow-hidden rounded-3xl border-4 border-white bg-white shadow-[0_22px_50px_-18px_rgba(16,47,104,0.35)]">
              <img
                src={MEDIA_MAP.ownerBirendra}
                alt={`${settings.ownerName}, Founder of Kumar Center`}
                loading="lazy"
                decoding="async"
                className="aspect-[4/5] w-full object-cover object-top"
              />
            </div>
          </div>

          <div className="md:col-span-8">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DEC9] bg-white px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#102F68]">
              {lang === 'hi' ? 'संस्थापक परिचय' : 'Meet the Founder'}
            </p>
            <h2 className="font-display mt-3 text-2xl font-extrabold text-[#102F68] sm:text-3xl lg:text-4xl">
              {settings.ownerName}
            </h2>
            <p className="font-hindi mt-1 text-sm font-semibold text-[#9A7200]">
              {t.hero.hindiLine}
            </p>
            <div className="mt-3">
              <OrnamentalDivider />
            </div>
            <p className={`mt-4 max-w-2xl text-sm leading-relaxed text-[#172033]/80 sm:text-base ${lang === 'hi' ? 'font-hindi' : ''}`}>
              {lang === 'hi'
                ? 'बिहार में जन्मे और गेतलसूद, रांची में बसे बिरेंद्र कुमार ने वर्ष 2000 में कुमार सेंटर की स्थापना की। वर्षों की मेहनत और ग्राहकों के विश्वास के साथ आज यह स्टोर हार्डवेयर, इलेक्ट्रिकल, प्लंबिंग, पेंट्स और कृषि उत्पादों की एक भरोसेमंद पहचान है।'
                : 'Born in Bihar and settled in Getalsud, Ranchi, Birendra Kumar established Kumar Center in 2000. Built on steady effort and community trust, the store serves local hardware, electrical, plumbing, paint, household, and agricultural needs.'}
            </p>
            <Link
              to="/our-story"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#102F68] px-5 py-3 text-xs font-bold text-[#FFC400] shadow-md transition hover:bg-[#1A428A] sm:text-sm"
            >
              <span>{lang === 'hi' ? 'हमारी पूरी कहानी पढ़ें' : 'Read Our Story & 3D Showcase'}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Small Gallery Preview (4 real shop photos) */}
      <section className="relative overflow-hidden border-t border-[#EAE2D0] bg-[#FAF7F0] py-14 sm:py-20">
        <LightAmbientBackdrop preset="gallery" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-7 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[#102F68] sm:text-3xl">
                {t.gallery.title}
              </h2>
              <div className="mt-2">
                <OrnamentalDivider />
              </div>
              <p className="mt-2 max-w-xl text-sm text-[#172033]/75">
                {t.gallery.subtitle}
              </p>
            </div>
            <Link
              to="/gallery"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE4F0] bg-white px-5 py-2.5 text-xs font-bold text-[#102F68] shadow-xs transition hover:border-[#FFC400] hover:bg-[#102F68] hover:text-[#FFC400]"
            >
              <span>{lang === 'hi' ? 'पूरी गैलरी देखें' : 'View Full Gallery'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {galleryPreview.map((item) => (
              <Link
                key={item.id}
                to="/gallery"
                className="group relative overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white shadow-xs transition hover:border-[#FFC400] hover:shadow-md"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={resolveImageSrc(item)}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <p className="truncate px-3.5 py-2.5 font-display text-xs font-extrabold text-[#102F68]">
                  {item.title}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Contact & Store Info Preview */}
      <section className="relative overflow-hidden border-t border-[#EAE2D0] bg-[#FBF9F4] py-14 sm:py-18">
        <LightAmbientBackdrop preset="contact" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-[#FFC400]/35 bg-gradient-to-br from-[#0B214B] via-[#102F68] to-[#173D78] p-6 text-white shadow-xl sm:p-10 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <p className="inline-flex items-center gap-1.5 rounded-full border border-[#FFC400]/40 bg-[#FFC400]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FFC400]">
                {t.contact.badge}
              </p>
              <h2 className="font-display mt-3 text-2xl font-extrabold sm:text-3xl">
                {lang === 'hi' ? 'कुमार सेंटर पर पधारें' : 'Visit Kumar Center in Getalsud'}
              </h2>
              <div className="mt-4 space-y-2 text-sm text-[#DCE4F0]">
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FFC400]" />
                  <span>{settings.address}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="h-4 w-4 shrink-0 text-[#FFC400]" />
                  <span>{settings.openingHoursLabel || 'Monday – Sunday, 7:00 AM – 8:00 PM'}</span>
                </p>
                <p className="flex items-center gap-2 font-semibold text-white">
                  <Phone className="h-4 w-4 shrink-0 text-[#FFC400]" />
                  <span>{settings.phone}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-start gap-3">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#FFC400] px-5 text-sm font-extrabold text-[#102F68] shadow-md transition hover:bg-[#FFD02C]"
              >
                <MessageCircle className="h-4.5 w-4.5" />
                <span>{t.nav.whatsapp}</span>
              </a>
              <CallOwnerButton
                phone={settings.phone}
                ownerName={settings.ownerName}
                variant="dark"
              />
              <Link
                to="/contact"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 text-sm font-bold text-white transition hover:border-[#FFC400] hover:bg-white/20"
              >
                <span>{lang === 'hi' ? 'संपर्क और दिशा-निर्देश' : 'Contact & Directions'}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
