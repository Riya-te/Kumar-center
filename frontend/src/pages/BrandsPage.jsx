import { useNavigate } from 'react-router-dom'
import BrandsSection from '../components/BrandsSection'
import PageBanner from '../components/PageBanner'
import PageMeta from '../components/PageMeta'
import { useSite } from '../context/SiteContext'

export default function BrandsPage() {
  const navigate = useNavigate()
  const { siteData, lang, t } = useSite()

  return (
    <>
      <PageMeta
        title="Brands at Kumar Center | Ranchi"
        description="Explore the complete directory of hardware, electrical, lighting, paint, lock, appliance and agricultural brands stocked at Kumar Center, Getalsud Bazar, Ranchi."
        path="/brands"
      />
      <PageBanner
        badge={t.brands.badge}
        title={t.brands.title}
        subtitle={t.brands.subtitle}
        crumbs={[{ label: t.nav.brands }]}
        lang={lang}
      />
      <BrandsSection
        brands={siteData.brands}
        t={t}
        onSelectBrand={(brandName) =>
          navigate(`/products?brand=${encodeURIComponent(brandName)}`)
        }
      />
    </>
  )
}
