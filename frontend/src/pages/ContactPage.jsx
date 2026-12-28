import BulkEnquirySection from '../components/BulkEnquirySection'
import ContactSection from '../components/ContactSection'
import FaqSection from '../components/FaqSection'
import PageBanner from '../components/PageBanner'
import PageMeta from '../components/PageMeta'
import StoreInfoStrip from '../components/StoreInfoStrip'
import { useSite } from '../context/SiteContext'

export default function ContactPage() {
  const {
    siteData,
    lang,
    t,
    basketItems,
    updateBasketQty,
    removeBasketItem,
    clearBasket,
  } = useSite()

  return (
    <>
      <PageMeta
        title="Contact & Directions | Kumar Center"
        description="Visit or contact Kumar Center at Getalsud Bazar, Angara, Ranchi, Jharkhand – 835103. Open daily 7:00 AM – 8:00 PM. Phone/WhatsApp: 6206772179."
        path="/contact"
      />
      <PageBanner
        badge={t.contact.badge}
        title={t.contact.title}
        subtitle={t.contact.subtitle}
        crumbs={[{ label: t.nav.contact }]}
        lang={lang}
      />
      <StoreInfoStrip settings={siteData.settings} lang={lang} t={t} />
      <ContactSection settings={siteData.settings} lang={lang} t={t} />
      <BulkEnquirySection
        settings={siteData.settings}
        categories={siteData.categories}
        basketItems={basketItems}
        lang={lang}
        t={t}
        onUpdateQty={updateBasketQty}
        onRemoveBasketItem={removeBasketItem}
        onClearBasket={clearBasket}
      />
      <FaqSection settings={siteData.settings} t={t} />
    </>
  )
}
