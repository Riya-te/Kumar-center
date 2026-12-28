import CinematicShowcase from '../components/CinematicShowcase'
import OwnerSection from '../components/OwnerSection'
import PageBanner from '../components/PageBanner'
import PageMeta from '../components/PageMeta'
import { useSite } from '../context/SiteContext'

export default function OurStoryPage() {
  const { siteData, lang, t } = useSite()

  return (
    <>
      <PageMeta
        title="Our Story – Birendra Kumar | Kumar Center"
        description="Discover the journey of Birendra Kumar and how Kumar Center has served Getalsud Bazar, Angara, Ranchi since 2000 with hardware, electrical, plumbing, paints and agricultural supplies."
        path="/our-story"
      />
      <PageBanner
        badge={lang === 'hi' ? '2000 से गेतलसूद की सेवा में' : 'Serving Getalsud Since 2000'}
        title={lang === 'hi' ? 'हमारी कहानी — बिरेंद्र कुमार' : 'Our Story — Birendra Kumar'}
        subtitle={t.hero.hindiLine}
        crumbs={[{ label: t.nav.founder }]}
        lang={lang}
      />
      <OwnerSection settings={siteData.settings} lang={lang} t={t} />
      {/* Preserve the full approved 5-stage 3D hardware showcase right on Our Story */}
      <CinematicShowcase settings={siteData.settings} lang={lang} />
    </>
  )
}
