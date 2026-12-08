import React, { useEffect, useRef, useState } from 'react'
import { Check, ArrowLeft, ShieldCheck } from 'lucide-react'
import gsap from 'gsap'
import { Navbar } from './Navbar'
import { FooterSection } from './FooterSection'
import { EnquiryModal } from './EnquiryModal'

export const ThankYouPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const contentRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    // Set descriptive page title
    document.title = 'Thank You | Global Navi Mumbai'

    // Scroll to top on mount
    window.scrollTo(0, 0)
  }, [])

  // Smooth entrance animation
  useEffect(() => {
    const el = contentRef.current
    if (!el) return
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ['.ty-badge', '.ty-check-circle', '.ty-heading', '.ty-message', '.ty-supporting', '.ty-actions', '.ty-trust-note'],
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
        }
      )
    }, el)

    return () => ctx.revert()
  }, [])

  const handleBackToHome = (e: React.MouseEvent) => {
    e.preventDefault()
    window.location.href = '/'
  }

  return (
    <div className="thank-you-page-root">
      {/* Shared Navigation */}
      <Navbar onOpenModal={() => setIsModalOpen(true)} />

      {/* Main Thank You Section */}
      <main id="main-content" className="ty-main" ref={contentRef}>
        <div className="container">
          <div className="ty-card">
            {/* Top Status Tag */}
            <div className="ty-badge">
              <span className="ty-badge-dot" />
              <span>ENQUIRY RECEIVED</span>
            </div>

            {/* Success Check Icon */}
            <div className="ty-check-circle" aria-hidden="true">
              <Check size={36} strokeWidth={2.6} color="#FFFFFF" />
            </div>

            {/* Main Heading */}
            <h1 className="ty-heading">Thank You!</h1>

            {/* Core Message */}
            <p className="ty-message">
              Thank you for your interest in Global Navi Mumbai. Your enquiry has been submitted successfully.
            </p>

            {/* Supporting Text */}
            <p className="ty-supporting">
              Our team will get in touch with you soon to help you with your enquiry.
            </p>

            {/* Primary Action Button */}
            <div className="ty-actions">
              <a href="/" onClick={handleBackToHome} className="btn-primary ty-btn-home">
                <ArrowLeft size={18} />
                <span>Back to Home</span>
              </a>
            </div>

            {/* Trust & MahaRERA Assurance */}
            <div className="ty-trust-note">
              <ShieldCheck size={16} color="#3DAA73" />
              <span>
                MahaRERA Registered: <strong>PM1270002601669</strong> | Zero Spam Guarantee
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* Shared Reusable Footer */}
      <FooterSection />

      {/* Modal in case user triggers CTA from navbar */}
      <EnquiryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialUnit="Help me decide"
      />

      <style>{`
        .thank-you-page-root {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background-color: var(--color-cream);
        }

        .ty-main {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding-top: clamp(6.5rem, 12vw, 9.5rem);
          padding-bottom: clamp(4rem, 8vw, 6.5rem);
          background: radial-gradient(ellipse at 50% 15%, rgba(193, 228, 175, 0.22) 0%, transparent 65%),
                      radial-gradient(ellipse at 85% 80%, rgba(224, 64, 43, 0.05) 0%, transparent 50%),
                      var(--color-cream);
        }

        .ty-card {
          background-color: #FFFFFF;
          border-radius: var(--radius-xl);
          padding: clamp(2.25rem, 5vw, 4rem) clamp(1.5rem, 4vw, 3.5rem);
          max-width: 860px;
          margin: 0 auto;
          box-shadow: 0 20px 60px rgba(16, 51, 35, 0.08), 0 2px 12px rgba(0, 0, 0, 0.03);
          border: 1px solid rgba(16, 51, 35, 0.08);
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .ty-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          background-color: var(--color-mint-light);
          color: #184D35;
          border: 1px solid #BBE8CE;
          padding: 0.35rem 0.95rem;
          border-radius: var(--radius-pill);
          font-family: var(--font-heading);
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          margin-bottom: 1.5rem;
        }

        .ty-badge-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background-color: var(--color-mint-accent);
          display: inline-block;
        }

        .ty-check-circle {
          width: 72px;
          height: 72px;
          border-radius: 50%;
          background: linear-gradient(135deg, #3DAA73 0%, #2E8A5B 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 1.5rem;
          box-shadow: 0 12px 30px rgba(61, 170, 115, 0.38);
        }

        .ty-heading {
          font-family: var(--font-heading);
          font-size: clamp(2.2rem, 4.5vw, 3.5rem);
          font-weight: 900;
          color: var(--color-forest);
          letter-spacing: -0.02em;
          line-height: 1.15;
          margin-bottom: 0.85rem;
        }

        .ty-message {
          font-family: var(--font-body);
          font-size: clamp(1.05rem, 1.4vw, 1.25rem);
          font-weight: 500;
          color: var(--color-text-dark);
          line-height: 1.5;
          max-width: 640px;
          margin-bottom: 0.65rem;
        }

        .ty-supporting {
          font-size: clamp(0.92rem, 1.15vw, 1.02rem);
          color: var(--color-text-muted);
          line-height: 1.6;
          max-width: 620px;
          margin-bottom: 2rem;
        }

        /* Action Buttons */
        .ty-actions {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          margin-bottom: 2rem;
        }

        .ty-btn-home {
          padding: 1rem 2.4rem;
          font-size: 1rem;
        }

        @media (max-width: 540px) {
          .ty-btn-home {
            width: 100%;
          }
        }

        .ty-trust-note {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.45rem;
          font-size: 0.78rem;
          color: var(--color-text-muted);
          line-height: 1.4;
          text-align: center;
        }

        .ty-trust-note strong {
          color: var(--color-forest);
        }

        @media (prefers-reduced-motion: reduce) {
          .ty-badge,
          .ty-check-circle,
          .ty-heading,
          .ty-message,
          .ty-supporting,
          .ty-ref-box,
          .ty-steps-grid,
          .ty-actions,
          .ty-step-card,
          .btn-primary,
          .btn-forest {
            transition: none !important;
            transform: none !important;
            animation: none !important;
          }
        }
      `}</style>
    </div>
  )
}

export default ThankYouPage
