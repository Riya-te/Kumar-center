import GallerySection from '../components/GallerySection'
import PageBanner from '../components/PageBanner'
import PageMeta from '../components/PageMeta'
import { useSite } from '../context/SiteContext'

export default function GalleryPage() {
  const { siteData, lang, t } = useSite()

  return (
    <>
      <PageMeta
        title="Shop Gallery | Kumar Center Getalsud"
        description="View authentic photographs of Kumar Center storefront, stocked shelves, electrical, hardware, paint and plumbing sections at Getalsud Bazar, Angara, Ranchi."
        path="/gallery"
      />
      <PageBanner
        badge={t.gallery.badge}
        title={t.gallery.title}
        subtitle={t.gallery.subtitle}
        crumbs={[{ label: t.nav.gallery }]}
        lang={lang}
      />
      <GallerySection gallery={siteData.gallery} t={t} />
    </>
  )
}
