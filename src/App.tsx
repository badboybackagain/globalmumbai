import { useState } from 'react'
import { Navbar } from './components/Navbar'
import { HeroSection } from './components/HeroSection'
import { InfrastructureSection } from './components/InfrastructureSection'
import { FutureCitySection } from './components/FutureCitySection'
import { LifestyleSection } from './components/LifestyleSection'
import { PricingSection } from './components/PricingSection'
import { EnquirySection } from './components/EnquirySection'
import { FooterSection } from './components/FooterSection'
import { EnquiryModal } from './components/EnquiryModal'
import { FloatingContactBar } from './components/FloatingContactBar'

export function App() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalUnit, setModalUnit] = useState<string>('Help me decide')

  const handleOpenModal = (unitType?: string) => {
    if (unitType) {
      setModalUnit(unitType)
    }
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
  }

  return (
    <div className="global-navi-mumbai-landing-page">
      {/* Sticky Navigation */}
      <Navbar onOpenModal={() => handleOpenModal('General Enquiry')} />

      {/* Main Content Sections corresponding to PDF Pages 1-7 */}
      <main id="main-content">
        {/* Section 1 (Page 1): Hero Section */}
        <HeroSection onOpenModal={() => handleOpenModal('1 & 2 BHK Advance Booking')} />

        {/* Section 2 (Page 2): Infrastructure and Growth */}
        <InfrastructureSection />

        {/* Section 3 (Page 3): Township Overview */}
        <FutureCitySection />

        {/* Section 4 (Page 4): Lifestyle */}
        <LifestyleSection />

        {/* Section 5 (Page 5): Pricing and Configuration */}
        <PricingSection onOpenModal={handleOpenModal} />

        {/* Section 6 (Page 6): Visit Us and Lead Generation */}
        <EnquirySection />
      </main>

      {/* Section 7 (Page 7): Footer, Developer Logos, MahaRERA & Disclaimers */}
      <FooterSection />

      {/* Interactive Modals & Floating Mobile Controls */}
      <EnquiryModal
        key={modalUnit}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        initialUnit={modalUnit}
      />

      <FloatingContactBar onOpenModal={() => handleOpenModal('Quick Mobile Booking')} />
    </div>
  )
}

export default App
