import logoImg from '../assets/optimized/logo.png'
import exteriorHeroImg from '../assets/optimized/exterior-hero.jpg'
import interiorShopImg from '../assets/optimized/interior-shop.jpg'
import counterViewImg from '../assets/optimized/counter-view.jpg'
import electricalShowcaseImg from '../assets/optimized/electrical-showcase.jpg'
import paintShowcaseImg from '../assets/optimized/paint-showcase.jpg'

/**
 * Verified business details for Kumar Center.
 * Strictly sourced from the shop owner's brief.
 * Update `whatsappNumber` (e.g. "91XXXXXXXXXX") once confirmed by the owner.
 */
export const BUSINESS = {
  name: 'Kumar Center',
  hindiName: 'कुमार सेंटर',
  owner: 'Birendra Kumar',
  established: 2000,
  tagline: 'Serving Getalsud Since 2000',
  heroHeadline: 'Everything Your Home & Project Needs.',
  heroSubtext:
    'Your trusted local destination for hardware, electrical, plumbing and everyday essentials.',
  locationShort: 'Getalsud Bazar, Angara, Ranchi',
  address: 'Getalsud Bazar, Angara, Ranchi, Jharkhand – 835103',
  pinCode: '835103',
  // Leave empty until contact number is officially supplied.
  whatsappNumber: '',
  defaultWhatsappMessage:
    'Hello Kumar Center, I would like to enquire about a product.',
  logo: logoImg,
}

export const MEDIA = {
  exteriorHero: exteriorHeroImg,
  interiorShop: interiorShopImg,
  counterView: counterViewImg,
  electricalShowcase: electricalShowcaseImg,
  paintShowcase: paintShowcaseImg,
}

export const NAV_LINKS = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'products', label: 'Products', href: '#products' },
  { id: 'gallery', label: 'Gallery', href: '#gallery' },
  { id: 'contact', label: 'Contact', href: '#contact' },
]

/**
 * Core pillar highlights aligned with the official logo & photographed departments.
 */
export const CORE_PILLARS = [
  {
    key: 'hardware',
    title: 'Hardware & Tools',
    subtitle: 'Hand tools, agricultural tools & fasteners',
    icon: 'wrench',
  },
  {
    key: 'electrical',
    title: 'Electrical Supplies',
    subtitle: 'Wires, switches, sockets, fans & lighting',
    icon: 'zap',
  },
  {
    key: 'plumbing',
    title: 'Plumbing Supplies',
    subtitle: 'PVC pipes, fittings & installation essentials',
    icon: 'droplets',
  },
  {
    key: 'paints',
    title: 'Paints & Household',
    subtitle: 'Paints, putty, utility goods & daily essentials',
    icon: 'paintRoller',
  },
]

export function getWhatsAppUrl(customMessage) {
  const digits = BUSINESS.whatsappNumber.replace(/\D/g, '')
  if (!digits) return null
  const text = encodeURIComponent(customMessage || BUSINESS.defaultWhatsappMessage)
  return `https://wa.me/${digits}?text=${text}`
}
