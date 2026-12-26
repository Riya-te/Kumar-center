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

// Separate unbranded studio sample visuals for categories without shop photos yet
import genBrushesImg from '../assets/generated/gen-brushes.jpg'
import genSeedsImg from '../assets/generated/gen-seeds.jpg'
import genWeldingImg from '../assets/generated/gen-welding.jpg'
import genPesticidesImg from '../assets/generated/gen-pesticides.jpg'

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

  // Generic unbranded sample visuals (kept separate from real shop photos)
  'illus-brushes': genBrushesImg,
  'illus-seeds': genSeedsImg,
  'illus-welding': genWeldingImg,
  'illus-pesticides': genPesticidesImg,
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
  { key: 'illus-brushes', label: 'Sample Visual: Brushes & Rollers' },
  { key: 'illus-welding', label: 'Sample Visual: Welding Gear' },
  { key: 'illus-seeds', label: 'Sample Visual: Seeds & Agri' },
  { key: 'illus-pesticides', label: 'Sample Visual: Crop Care & Sprayer' },
  { key: 'illus-lighting', label: 'Sample Visual: Lighting & LED' },
  { key: 'illus-locks', label: 'Sample Visual: Door Locks' },
  { key: 'illus-bathroom', label: 'Sample Visual: Bathroom Accessories' },
  { key: 'illus-taps', label: 'Sample Visual: Taps & Valves' },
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
