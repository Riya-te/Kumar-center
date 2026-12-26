import { MotionConfig } from 'framer-motion'
import { useState } from 'react'
import FoundationBand from './components/FoundationBand'
import Hero from './components/Hero'
import Navbar from './components/Navbar'
import WhatsAppModal from './components/WhatsAppModal'

function App() {
  const [waModalState, setWaModalState] = useState({
    isOpen: false,
    productName: '',
  })

  const openWhatsAppModal = (productName = '') => {
    setWaModalState({ isOpen: true, productName })
  }

  const closeWhatsAppModal = () => {
    setWaModalState((prev) => ({ ...prev, isOpen: false }))
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-svh bg-white text-[#172033]">
        <Navbar onOpenWhatsApp={() => openWhatsAppModal()} />
        <main>
          <Hero />
          <FoundationBand onOpenWhatsApp={() => openWhatsAppModal()} />
        </main>
        <WhatsAppModal
          isOpen={waModalState.isOpen}
          productName={waModalState.productName}
          onClose={closeWhatsAppModal}
        />
      </div>
    </MotionConfig>
  )
}

export default App
