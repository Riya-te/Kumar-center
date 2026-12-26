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

export const MEDIA_MAP = {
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
}

export const MEDIA_OPTIONS = [
  { key: 'exteriorHero', label: 'Storefront Exterior' },
  { key: 'interiorShop', label: 'Shop Interior' },
  { key: 'counterView', label: 'Counter View' },
  { key: 'electricalShowcase', label: 'Electrical Switches & Wires' },
  { key: 'fans', label: 'Ceiling Fans' },
  { key: 'appliances', label: 'Induction & Cooktops' },
  { key: 'paintShowcase', label: 'Paint Cans Rack' },
  { key: 'puttyCement', label: 'Wall Putty & Cement' },
  { key: 'plumbingPipes', label: 'PVC Plumbing Pipes' },
  { key: 'fastenersTrays', label: 'Fasteners & Screw Trays' },
  { key: 'boltsRack', label: 'Heavy Hex Bolts Rack' },
  { key: 'handTools', label: 'Shovels & Hand Tools' },
  { key: 'illus-lighting', label: 'Illustrative: Lighting & LED' },
  { key: 'illus-locks', label: 'Illustrative: Door Locks' },
  { key: 'illus-bathroom', label: 'Illustrative: Bathroom Accessories' },
  { key: 'illus-taps', label: 'Illustrative: Taps & Valves' },
  { key: 'illus-brushes', label: 'Illustrative: Brushes & Rollers' },
  { key: 'illus-welding', label: 'Illustrative: Welding Gear' },
  { key: 'illus-seeds', label: 'Illustrative: Seeds & Agri' },
  { key: 'illus-pesticides', label: 'Illustrative: Pesticides & Crop Care' },
]

export function isIllustrativeKey(imageKey, imageUrl) {
  if (imageUrl) return false
  return typeof imageKey === 'string' && imageKey.startsWith('illus-')
}

export function resolveImageSrc(item) {
  if (!item) return MEDIA_MAP.interiorShop
  if (item.imageUrl && item.imageUrl.trim()) return item.imageUrl.trim()
  if (item.imageKey && MEDIA_MAP[item.imageKey]) return MEDIA_MAP[item.imageKey]
  return null
}
