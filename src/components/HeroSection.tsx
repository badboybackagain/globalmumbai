import React, { useState, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { GlobalNaviMumbaiLogo } from './BrandIcons'

gsap.registerPlugin(ScrollTrigger)

interface HeroSectionProps {
  onOpenModal: () => void
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenModal }) => {
  const [vashiMins, setVashiMins] = useState(20)
  const [acresCount, setAcresCount] = useState(30)
  const heroRef = useRef<HTMLElement | null>(null)
  const archFrameRef = useRef<HTMLDivElement | null>(null)
  const archImageRef = useRef<HTMLImageElement | null>(null)

  useEffect(() => {
    const heroEl = heroRef.current
    if (!heroEl) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

      // 1. Line-by-line staggered headline reveal
      tl.fromTo(
        '.hero-line-inner',
        { y: '110%', opacity: 0 },
        { y: '0%', opacity: 1, duration: 0.95, stagger: 0.13 },
        0.3
      )

      // 2. Supporting copy fade & slide
      tl.fromTo(
        '.hero-description-anim',
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 0.75 },
        '-=0.45'
      )

      // 3. Price pill and advance booking badge
      tl.fromTo(
        ['.hero-price-pill-anim', '.hero-booking-notice-anim'],
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.7, stagger: 0.14 },
        '-=0.38'
      )

      // 4. Sequential Metric icons & count-up
      tl.fromTo(
        '.metric-item-anim',
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.52,
          stagger: 0.09,
          onStart: () => {
            const numObj = { vashi: 0, acres: 0 }
            gsap.to(numObj, {
              vashi: 20,
              acres: 30,
              duration: 1.4,
              ease: 'power2.out',
              onUpdate: () => {
                setVashiMins(Math.round(numObj.vashi))
                setAcresCount(Math.round(numObj.acres))
              },
            })
          },
        },
        '-=0.3'
      )

      // 5. Cinematic Image landing with dynamic scale, entrance and gentle floating
      if (archFrameRef.current) {
        tl.fromTo(
          archFrameRef.current,
          { opacity: 0, scale: 0.92, y: 45 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 1.3,
            ease: 'power3.out',
          },
          0.2
        )
      }

      if (archImageRef.current) {
        tl.fromTo(
          archImageRef.current,
          { scale: 1.06 },
          { scale: 1, duration: 1.4, ease: 'power2.out' },
          0.25
        )
      }

      tl.fromTo(
        '.hero-arch-logo',
        { opacity: 0, y: -18, scale: 0.92 },
        { opacity: 1, y: 0, scale: 1, duration: 0.85, ease: 'power2.out' },
        0.5
      )

      // 6. Restrained parallax on hero image during scroll
      if (archImageRef.current) {
        gsap.to(archImageRef.current, {
          yPercent: -4,
          ease: 'none',
          scrollTrigger: {
            trigger: heroEl,
            start: 'top top',
            end: 'bottom top',
            scrub: 1.4,
          },
        })
      }

    }, heroEl)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="hero"
      ref={heroRef}
      className="hero-section"
    >
      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        <div className="hero-grid">
          {/* ─── Left Column: Headlines, Highlights, and CTAs ─── */}
          <div className="hero-content">
            {/* Staggered Line Headline */}
            <h1 className="hero-title">
              <span className="hero-line-wrap">
                <span className="hero-line-inner">The Future of</span>
              </span>
              <span className="hero-line-wrap">
                <span className="hero-line-inner">Navi Mumbai Has</span>
              </span>
              <span className="hero-line-wrap">
                <span className="hero-line-inner">Arrived.</span>
              </span>
            </h1>

            <p className="hero-description hero-description-anim">
              Discover a bigger way of life in <strong className="hero-brand-highlight">Global Navi Mumbai</strong>. Panoramic
              mountain &amp; city views, envisioned for the way tomorrow lives.
            </p>

            {/* Price Pill Banner */}
            <div
              className="hero-price-pill hero-price-pill-anim"
              onClick={onOpenModal}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && onOpenModal()}
              aria-label="1 and 2 BHK Homes from 54.99 Lacs plus. Click to enquire."
            >
              <span className="price-label">1 &amp; 2 BHK HOMES FROM</span>
              <span className="price-rupee">₹</span>
              <span className="price-amount">54.99</span>
              <span className="price-label">LACS+</span>
            </div>

            {/* Advance Bookings Open */}
            <div className="hero-booking-notice hero-booking-notice-anim">
              <span className="booking-title">Advance Bookings Open</span>
              <div className="booking-line" />
            </div>

            {/* 5 Project Highlight Metrics Strip with Sequential Reveal */}
            <div className="hero-metrics-strip">
              <div className="metric-item metric-item-anim">
                <img className="metric-icon" src="/icons/hero-vashi.svg" alt="" aria-hidden="true" />
                <div className="metric-text">
                  <strong>{vashiMins || 20} Mins</strong>
                  <span>from Vashi</span>
                </div>
              </div>

              <div className="metric-divider" />

              <div className="metric-item metric-item-anim">
                <img className="metric-icon" src="/icons/hero-acres.svg" alt="" aria-hidden="true" />
                <div className="metric-text">
                  <strong>{acresCount || 30} Acres of</strong>
                  <span>Development</span>
                </div>
              </div>

              <div className="metric-divider" />

              <div className="metric-item metric-item-anim">
                <img className="metric-icon" src="/icons/hero-township.svg" alt="" aria-hidden="true" />
                <div className="metric-text">
                  <strong>Navi Mumbai's</strong>
                  <span>Biggest Township</span>
                </div>
              </div>

              <div className="metric-divider" />

              <div className="metric-item metric-item-anim">
                <img className="metric-icon" src="/icons/hero-business-hub.svg" alt="" aria-hidden="true" />
                <div className="metric-text">
                  <strong>Upcoming</strong>
                  <span>Business Hub</span>
                </div>
              </div>

              <div className="metric-divider" />

              <div className="metric-item metric-item-anim">
                <svg className="metric-icon" viewBox="0 0 36 36" fill="none" stroke="#1C3D86" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 22H28C30.8 22 33 19.8 33 17C33 15.5 32.1 14.1 30.7 13.5L23 10.5H8C5.8 10.5 4 12.3 4 14.5V22Z" />
                  <path d="M10 15H17M20 15H24" />
                  <path d="M3 26H33" />
                  <path d="M7 29H15" />
                </svg>
                <div className="metric-text">
                  <strong>Excellent</strong>
                  <span>Connectivity</span>
                </div>
              </div>
            </div>
          </div>

          {/* ─── Right Column: Architectural Arched Window with Parallax ─── */}
          <div className="hero-arch-column">
            <div ref={archFrameRef} className="hero-arch-frame">
              {/* Top Brand Logo inside Arch */}
              <div className="hero-arch-logo">
                <GlobalNaviMumbaiLogo variant="dark" size="lg" />
              </div>

              {/* Landscape Image with parallax within frame */}
              <div className="hero-arch-image-wrap">
                <img
                  ref={archImageRef}
                  src="/assets/hero_arch_pdf.jpg"
                  alt="Global Navi Mumbai panoramic skyline, bullet train, metro and airport connectivity"
                  className="hero-arch-image"
                  fetchPriority="high"
                  loading="eager"
                  width="474"
                  height="1024"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .hero-section {
          position: relative;
          padding-top: clamp(6.5rem, 9vw, 8rem);
          padding-bottom: 0;
          background-color: #FFFFFF;
          overflow: hidden;
        }

        /* ── Grid Layout ── */
        .hero-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 2.5rem;
          align-items: end;
        }

        @media (min-width: 980px) {
          .hero-grid {
            grid-template-columns: 1.3fr 0.7fr;
            gap: clamp(2.5rem, 5vw, 5.5rem);
          }
        }

        .hero-grid > * { min-width: 0; }

        .hero-content {
          padding-bottom: clamp(2rem, 4vw, 4.5rem);
        }

        /* ── Headline ── */
        .hero-title {
          font-family: var(--font-heading);
          font-weight: 900;
          font-size: clamp(2.3rem, 5.55vw, 5rem);
          line-height: 1.08;
          color: #1C3D86;
          letter-spacing: -0.01em;
          margin-bottom: clamp(1.5rem, 3.5vw, 3.2rem);
        }

        .hero-line-wrap {
          display: block;
          overflow: hidden;
          padding-top: 0.08em;
          padding-bottom: 0.12em;
          padding-right: 0.15em;
          margin-top: -0.08em;
          margin-bottom: -0.12em;
          margin-right: -0.15em;
        }

        .hero-line-inner {
          display: block;
          will-change: transform, opacity;
        }

        /* ── Description ── */
        .hero-description {
          font-weight: 400;
          font-size: clamp(0.95rem, 1.39vw, 1.25rem);
          line-height: 1.5;
          letter-spacing: 0.04em;
          color: #231F20;
          max-width: 36em;
          margin-bottom: clamp(1.25rem, 2.6vw, 2.3rem);
          will-change: opacity, transform;
        }

        .hero-description strong,
        .hero-brand-highlight {
          font-weight: 900;
          letter-spacing: 0;
          color: #1C3D86;
        }

        /* ── Price Pill (bleeds off the left edge of the viewport) ── */
        .hero-price-pill {
          display: inline-flex;
          align-items: baseline;
          gap: 0.35em;
          position: relative;
          background-color: #1C3D86;
          color: #FFFFFF;
          padding: 0.3rem clamp(1.25rem, 2.5vw, 2.25rem) 0.3rem 0;
          border-radius: 0 999px 999px 0;
          margin-bottom: clamp(1.25rem, 2.4vw, 2.2rem);
          font-family: var(--font-heading);
          font-weight: 900;
          font-size: clamp(0.85rem, 1.8vw, 1.63rem);
          cursor: pointer;
          will-change: transform, opacity;
        }

        .hero-price-pill::before {
          content: '';
          position: absolute;
          top: 0;
          bottom: 0;
          right: 100%;
          width: 100vw;
          background: inherit;
        }

        .price-label {
          font-family: var(--font-heading);
          font-weight: 900;
          letter-spacing: 0;
        }

        .price-rupee {
          font-family: 'Myriad', var(--font-heading);
          font-weight: 400;
          margin-right: -0.2em;
        }

        .price-amount {
          font-family: var(--font-heading);
          font-size: 1.54em;
          font-weight: 900;
          letter-spacing: 0.02em;
          line-height: 1.1;
        }

        /* ── Advance Bookings Open ── */
        .hero-booking-notice {
          display: table;
          margin-bottom: clamp(1.5rem, 3.2vw, 3rem);
          will-change: opacity, transform;
        }

        .booking-title {
          font-family: var(--font-heading);
          font-size: clamp(0.95rem, 1.39vw, 1.25rem);
          font-weight: 400;
          letter-spacing: 0.04em;
          color: #231F20;
          display: block;
          margin-bottom: 0.3rem;
        }

        .booking-line {
          width: 100%;
          height: 1px;
          background: #1C3D86;
        }

        /* ── Metrics Strip ── */
        .hero-metrics-strip {
          display: flex;
          align-items: stretch;
          justify-content: flex-start;
        }

        .metric-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          gap: clamp(0.35rem, 0.8vw, 0.7rem);
          padding: 0 clamp(0.5rem, 1.6vw, 1.4rem);
          will-change: opacity, transform;
        }

        .metric-item:first-child { padding-left: 0; }
        .metric-item:last-of-type { padding-right: 0; }

        .metric-icon {
          width: clamp(1.55rem, 2.75vw, 2.45rem);
          height: clamp(1.55rem, 2.75vw, 2.45rem);
          object-fit: contain;
        }

        .metric-text {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          line-height: 1.25;
          font-family: var(--font-ui);
          font-weight: 500;
          font-size: clamp(0.58rem, 0.9vw, 0.8rem);
          color: #231F20;
          white-space: nowrap;
        }

        .metric-text strong,
        .metric-text span {
          font-family: var(--font-ui);
          font-weight: 500;
          font-size: inherit;
          color: inherit;
        }

        .metric-divider {
          width: 1.5px;
          align-self: stretch;
          min-height: 2.8rem;
          background-color: #1C3D86;
          flex-shrink: 0;
        }

        /* ── Arch Column ── */
        .hero-arch-column {
          display: flex;
          justify-content: center;
          align-items: flex-end;
          position: relative;
        }

        .hero-arch-frame {
          width: 100%;
          max-width: 440px;
          aspect-ratio: 1 / 1.62;
          border-radius: 999px 999px 0 0;
          background: #B5DDFB;
          overflow: hidden;
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          will-change: transform, opacity;
        }

        .hero-arch-logo {
          position: absolute;
          top: 13%;
          left: 0;
          right: 0;
          display: flex;
          justify-content: center;
          z-index: 2;
        }

        .hero-arch-image-wrap {
          position: absolute;
          inset: 0;
          overflow: hidden;
        }

        .hero-arch-image {
          width: 100%;
          height: 104%;
          object-fit: cover;
          object-position: 50% 45%;
          will-change: transform;
          display: block;
          -webkit-backface-visibility: hidden;
          backface-visibility: hidden;
          image-rendering: -webkit-optimize-contrast;
        }

        /* ── Reduced Motion ── */
        @media (prefers-reduced-motion: reduce) {
          .hero-arch-frame,
          .hero-arch-image,
          .hero-line-inner,
          .hero-description,
          .metric-item {
            transition: none !important;
            transform: none !important;
            animation: none !important;
          }
        }

        /* ── Mobile Responsive ── */
        @media (max-width: 768px) {
          .hero-arch-frame {
            max-width: 100%;
            aspect-ratio: 1 / 1.42;
          }
          .hero-arch-logo {
            top: 11%;
          }
          .hero-arch-logo img {
            max-width: 56vw;
          }
          .metric-icon {
            width: clamp(1.25rem, 5vw, 1.85rem);
            height: clamp(1.25rem, 5vw, 1.85rem);
          }
          .hero-content {
            padding-bottom: 0;
          }
          .hero-title {
            line-height: 1.1;
          }
          .hero-line-wrap {
            padding-top: 0.12em;
            padding-bottom: 0.12em;
            padding-right: 0.2em;
            margin-top: -0.12em;
            margin-bottom: -0.12em;
            margin-right: -0.2em;
          }
          .hero-metrics-strip {
            width: calc(100% + 1rem);
            max-width: calc(100% + 1rem);
            margin-left: -0.5rem;
            margin-right: -0.5rem;
            justify-content: space-between;
          }
          .metric-item {
            padding: 0 clamp(0.12rem, 0.5vw, 0.3rem);
            flex: 1 1 0;
            min-width: 0;
          }
          .metric-item:first-child {
            padding-left: 0;
          }
          .metric-item:last-of-type {
            padding-right: 0;
          }
          .metric-divider {
            width: 1px;
            margin: 0 1px;
          }
          .metric-text {
            font-size: clamp(0.46rem, 1.9vw, 0.5rem);
          }
        }

        @media (max-width: 360px) {
          .hero-metrics-strip {
            width: calc(100% + 1.2rem);
            max-width: calc(100% + 1.2rem);
            margin-left: -0.6rem;
            margin-right: -0.6rem;
          }
          .metric-item {
            padding: 0 0.08rem;
          }
          .metric-text {
            font-size: 0.45rem;
          }
        }
      `}</style>
    </section>
  )
}
