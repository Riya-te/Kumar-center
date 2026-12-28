import logoImg from '../assets/optimized/logo.png'
import exteriorHeroImg from '../assets/optimized/exterior-hero.jpg'
import interiorShopImg from '../assets/optimized/interior-shop.jpg'
import counterViewImg from '../assets/optimized/counter-view.jpg'
import electricalShowcaseImg from '../assets/optimized/electrical-showcase.jpg'
import paintShowcaseImg from '../assets/optimized/paint-showcase.jpg'
import fansImg from '../assets/optimized/fans.jpg'
import appliancesImg from '../assets/optimized/appliances.jpg'
import fastenersTraysImg from '../assets/optimized/fasteners-trays.jpg'
import boltsRackImg from '../assets/optimized/bolts-rack.jpg'
import handToolsImg from '../assets/optimized/hand-tools.jpg'
import puttyCementImg from '../assets/optimized/putty-cement.jpg'
import plumbingPipesImg from '../assets/optimized/plumbing-pipes.jpg'
import ownerBirendraImg from '../assets/optimized/owner-birendra.jpg'

// Separate unbranded studio sample visuals (kept strictly apart from real shop photos)
import genBrushesImg from '../assets/generated/gen-brushes.jpg'
import genSeedsImg from '../assets/generated/gen-seeds.jpg'
import genWeldingImg from '../assets/generated/gen-welding.jpg'
import genPesticidesImg from '../assets/generated/gen-pesticides.jpg'
import genLocksImg from '../assets/generated/gen-locks.jpg'
import genLightingImg from '../assets/generated/gen-lighting.jpg'
import genBathroomImg from '../assets/generated/gen-bathroom.jpg'
import genTapsImg from '../assets/generated/gen-taps.jpg'

// Verified local brand logos sourced from Wikimedia Commons / Wikipedia
import brandAsianPaints from '../assets/images/brands/asian-paints.svg'
import brandBosch from '../assets/images/brands/bosch.svg'
import brandHavells from '../assets/images/brands/havells.svg'
import brandGodrej from '../assets/images/brands/godrej.svg'
import brandOrient from '../assets/images/brands/orient.svg'
import brandGoldmedal from '../assets/images/brands/goldmedal.svg'
import brandDuracell from '../assets/images/brands/duracell.svg'
import brandBajaj from '../assets/images/brands/bajaj.svg'
import brandAnchor from '../assets/images/brands/anchor.svg'
import brandSurya from '../assets/images/brands/surya.svg'
import brandBerger from '../assets/images/brands/berger.png'
import brandPrestige from '../assets/images/brands/prestige.svg'
import { resolveAssetUrl } from '../lib/api'

export const BRAND_LOGO_MAP = {
  'asian paints': brandAsianPaints,
  bosch: brandBosch,
  berger: brandBerger,
  havells: brandHavells,
  godrej: brandGodrej,
  orient: brandOrient,
  goldmedal: brandGoldmedal,
  duracell: brandDuracell,
  bajaj: brandBajaj,
  anchor: brandAnchor,
  prestige: brandPrestige,
  surya: brandSurya,
}

export function resolveBrandLogo(brand) {
  if (!brand) return null
  if (brand.logoUrl && brand.logoUrl.trim()) return resolveAssetUrl(brand.logoUrl)
  const key = String(brand.name || '').trim().toLowerCase()
  return BRAND_LOGO_MAP[key] || null
}

export const MEDIA_MAP = {
  // Real uploaded Kumar Center assets
  logo: logoImg,
  exteriorHero: exteriorHeroImg,
  interiorShop: interiorShopImg,
  counterView: counterViewImg,
  electricalShowcase: electricalShowcaseImg,
  paintShowcase: paintShowcaseImg,
  fans: fansImg,
  appliances: appliancesImg,
  fastenersTrays: fastenersTraysImg,
  boltsRack: boltsRackImg,
  handTools: handToolsImg,
  puttyCement: puttyCementImg,
  plumbingPipes: plumbingPipesImg,
  ownerBirendra: ownerBirendraImg,

  // Complete set of 8 unbranded studio sample visuals
  'illus-brushes': genBrushesImg,
  'illus-seeds': genSeedsImg,
  'illus-welding': genWeldingImg,
  'illus-pesticides': genPesticidesImg,
  'illus-locks': genLocksImg,
  'illus-lighting': genLightingImg,
  'illus-bathroom': genBathroomImg,
  'illus-taps': genTapsImg,
}

export const MEDIA_OPTIONS = [
  { key: 'exteriorHero', label: 'Storefront Exterior (Real)' },
  { key: 'interiorShop', label: 'Shop Interior (Real)' },
  { key: 'counterView', label: 'Counter View (Real)' },
  { key: 'electricalShowcase', label: 'Electrical Switches & Wires (Real)' },
  { key: 'fans', label: 'Ceiling Fans (Real)' },
  { key: 'appliances', label: 'Induction & Cooktops (Real)' },
  { key: 'paintShowcase', label: 'Paint Cans Rack (Real)' },
  { key: 'puttyCement', label: 'Wall Putty & Cement (Real)' },
  { key: 'plumbingPipes', label: 'PVC Plumbing Pipes (Real)' },
  { key: 'fastenersTrays', label: 'Fasteners & Screw Trays (Real)' },
  { key: 'boltsRack', label: 'Heavy Hex Bolts Rack (Real)' },
  { key: 'handTools', label: 'Shovels & Hand Tools (Real)' },
  { key: 'illus-brushes', label: 'Sample Photo: Brushes & Rollers' },
  { key: 'illus-welding', label: 'Sample Photo: Welding Gear' },
  { key: 'illus-seeds', label: 'Sample Photo: Seeds & Agri' },
  { key: 'illus-pesticides', label: 'Sample Photo: Crop Care & Sprayer' },
  { key: 'illus-lighting', label: 'Sample Photo: Lighting & LED' },
  { key: 'illus-locks', label: 'Sample Photo: Door Locks & Handles' },
  { key: 'illus-bathroom', label: 'Sample Photo: Bathroom Accessories' },
  { key: 'illus-taps', label: 'Sample Photo: Taps & Valves' },
]

export function isIllustrativeKey(imageKey, imageUrl) {
  if (imageUrl) return false
  return typeof imageKey === 'string' && imageKey.startsWith('illus-')
}

export function resolveImageSrc(item) {
  if (!item) return MEDIA_MAP.interiorShop
  if (item.imageUrl && item.imageUrl.trim()) return resolveAssetUrl(item.imageUrl)
  if (item.imageKey && MEDIA_MAP[item.imageKey]) return MEDIA_MAP[item.imageKey]
  return null
}
