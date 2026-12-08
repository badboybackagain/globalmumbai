import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export const FutureCitySection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null)
  const imageRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: {
          trigger: el,
          start: 'top 75%',
          toggleActions: 'play none none none',
        },
      })

      // 1. Heading and paragraph entrance
      tl.fromTo(
        '.future-city-anim-text',
        { opacity: 0, y: 26 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.14 }
      )

      // 2. Main landscape image smooth reveal
      if (imageRef.current) {
        tl.fromTo(
          imageRef.current,
          { opacity: 0, y: 32, scale: 0.98 },
          { opacity: 1, y: 0, scale: 1, duration: 0.95, ease: 'power2.out' },
          '-=0.45'
        )
      }

      // 3. Staggered feature items entrance
      tl.fromTo(
        '.future-feature-item',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.65, stagger: 0.12 },
        '-=0.4'
      )
    }, el)

    return () => ctx.revert()
  }, [])

  return (
    <section ref={sectionRef} id="future-city" className="future-city-section">
      <div className="container">
        <div className="future-city-top-grid">
          {/* Header Block matching exact line breaks and colors */}
          <div className="future-city-header">
            <h2 className="future-city-title future-city-anim-text">
              Why settle for just a<br />
              home when you can<br />
              have <span className="text-coral">an entire city?</span>
            </h2>
            <p className="future-city-description future-city-anim-text">
              Surrounded by infrastructure that connects you to every place you would want to be in,
              Global Navi Mumbai is the ideal natural escape in the middle of Navi Mumbai&apos;s future.
            </p>
          </div>

          {/* Main Landscape Image with Exact Upper-Right Curve & Proportion */}
          <div ref={imageRef} className="future-city-image-wrap">
            <img
              src="/assets/future_city_panoramic.jpg"
              alt="Panoramic landscape of Global Navi Mumbai township with modern towers and green hills"
              className="future-city-img"
              loading="lazy"
              width="1024"
              height="571"
            />
          </div>
        </div>

        {/* Three Value Proposition Pillars matching Page 3 of PDF */}
        <div className="future-city-features">
          {/* Feature 1: Largest Land Parcel */}
          <div className="future-feature-item">
            <div className="future-feature-icon-wrap" aria-hidden="true">
              <svg className="future-feature-icon" viewBox="4 8 36 28" fill="none" stroke="#1C3D86" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 28L14 19H30L35 28H9Z" />
                <path d="M11.5 23.5H32.5M18 19L16 28M22 19V28M26 19L28 28" />
                <circle cx="17" cy="14" r="2.1" />
                <path d="M17 16.1V19" />
                <circle cx="22" cy="12" r="2.4" />
                <path d="M22 14.4V19" />
                <circle cx="27" cy="14" r="2.1" />
                <path d="M27 16.1V19" />
                <path d="M6.5 14L10.5 18M6.5 14H9.5M6.5 14V17" />
                <path d="M37.5 14L33.5 18M37.5 14H34.5M37.5 14V17" />
                <path d="M5.5 33.5L9.5 29.5M5.5 33.5H8.5M5.5 33.5V30.5" />
                <path d="M38.5 33.5L34.5 29.5M38.5 33.5H35.5M38.5 33.5V30.5" />
              </svg>
            </div>
            <div className="future-feature-label">
              Largest Land Parcel
            </div>
          </div>

          <div className="future-feature-divider" aria-hidden="true" />

          {/* Feature 2: Excellent Connectivity */}
          <div className="future-feature-item">
            <div className="future-feature-icon-wrap" aria-hidden="true">
              <svg className="future-feature-icon" viewBox="3 10 38 25" fill="none" stroke="#1C3D86" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 25H32C35.5 25 38 22.5 38 19.5C38 17.8 36.8 16.2 35.1 15.5L26 12H10C7.8 12 6 13.8 6 16V25Z" />
                <path d="M12 17H20M24 17H29" />
                <path d="M4 29H39" />
                <path d="M8 33H20" />
              </svg>
            </div>
            <div className="future-feature-label">
              Excellent Connectivity
            </div>
          </div>

          <div className="future-feature-divider" aria-hidden="true" />

          {/* Feature 3: Biggest Investment Opportunity of the Decade */}
          <div className="future-feature-item">
            <div className="future-feature-icon-wrap" aria-hidden="true">
              <svg className="future-feature-icon" viewBox="5 5 34 32" fill="none" stroke="#1C3D86" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="15" cy="14" r="5.5" />
                <path d="M15 11.2V16.8M13.3 12.8C13.3 12.1 14.1 11.8 15 11.8C15.9 11.8 16.7 12.1 16.7 12.8C16.7 13.5 15.9 13.8 15 14C14.1 14.2 13.3 14.5 13.3 15.2C13.3 15.9 14.1 16.2 15 16.2C15.9 16.2 16.7 15.9 16.7 15.2" />
                <path d="M15 6.5V7.5M9.5 8.5L10.3 9.3M7.2 14H8.2M9.5 19.5L10.3 18.7M20.5 8.5L19.7 9.3" strokeWidth="1.2" />
                <rect x="17" y="29" width="3" height="6" />
                <rect x="22" y="26" width="3" height="9" />
                <rect x="27" y="23" width="3" height="12" />
                <rect x="32" y="19" width="3" height="16" />
                <path d="M17 25L24 20L28 21L35 13M35 13H31M35 13V17" />
              </svg>
            </div>
            <div className="future-feature-label">
              Biggest Investment<br />Opportunity of the Decade
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .future-city-section {
          background-color: #FFFFFF;
          padding-top: clamp(3rem, 6vw, 6rem);
          padding-bottom: clamp(3rem, 6vw, 6rem);
          position: relative;
        }

        .future-city-top-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: clamp(1.75rem, 3.5vw, 3.5rem);
          align-items: start;
          margin-bottom: clamp(2.5rem, 4.5vw, 4rem);
        }

        @media (min-width: 900px) {
          .future-city-top-grid {
            grid-template-columns: 0.95fr 1.05fr;
            gap: clamp(2.5rem, 4.5vw, 4.5rem);
          }
        }

        .future-city-header {
          max-width: 34rem;
        }

        .future-city-title {
          font-family: var(--font-heading);
          font-weight: 900;
          font-size: clamp(1.85rem, 3.3vw, 2.95rem);
          line-height: 1.15;
          letter-spacing: -0.02em;
          color: #1C3D86;
          margin-bottom: clamp(1rem, 2vw, 1.5rem);
        }

        .future-city-title .text-coral {
          color: #DC512B !important;
        }

        .future-city-description {
          font-family: var(--font-body);
          font-size: clamp(0.95rem, 1.18vw, 1.1rem);
          line-height: 1.6;
          letter-spacing: 0.02em;
          color: #231F20;
          max-width: 32rem;
        }

        /* Landscape Frame: signature top-right curve matching PDF Page 3 */
        .future-city-image-wrap {
          width: 100%;
          aspect-ratio: 1.42 / 1;
          border-radius: 12px clamp(70px, 12vw, 130px) 12px 12px;
          overflow: hidden;
          background-color: #E6F0FA;
        }

        .future-city-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          display: block;
        }

        /* Feature Pillars Row matching Page 3 of PDF */
        .future-city-features {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: clamp(1rem, 2.5vw, 2.5rem);
          padding: clamp(1.1rem, 2vw, 1.6rem) clamp(0.5rem, 2vw, 1.5rem);
          border-top: 1px solid #C9D3DC;
          border-bottom: 1px solid #C9D3DC;
        }

        .future-feature-item {
          display: flex;
          flex-direction: row;
          align-items: center;
          gap: 1rem;
        }

        .future-feature-icon-wrap {
          display: flex;
          align-items: center;
          justify-content: center;
          height: clamp(2.5rem, 3.5vw, 3.2rem);
          flex-shrink: 0;
        }

        .future-feature-icon {
          height: clamp(2.4rem, 3.4vw, 3.1rem);
          width: auto;
          object-fit: contain;
          display: block;
        }

        .future-feature-label {
          font-family: var(--font-body);
          font-size: clamp(0.82rem, 1.2vw, 1.08rem);
          font-weight: 400;
          letter-spacing: 0.02em;
          color: #231F20;
          line-height: 1.3;
        }

        .future-feature-divider {
          width: 1px;
          height: 44px;
          background-color: #C9D3DC;
          flex-shrink: 0;
        }

        @media (max-width: 899px) {
          .future-city-image-wrap {
            aspect-ratio: 1.25 / 1;
            border-radius: 14px clamp(80px, 24vw, 120px) 14px 14px;
          }
        }

        @media (max-width: 720px) {
          .future-city-features {
            justify-content: space-between;
            gap: 0.4rem;
            padding: 0.25rem 0;
            border-top: 0;
            border-bottom: 0;
          }
          .future-feature-item {
            flex-direction: column;
            flex: 1 1 0;
            min-width: 0;
            align-items: flex-start;
            gap: 0.45rem;
          }
          .future-feature-icon-wrap {
            height: clamp(2rem, 6.8vw, 2.5rem);
          }
          .future-feature-icon {
            height: clamp(1.9rem, 6.5vw, 2.4rem);
          }
          .future-feature-label {
            font-size: clamp(0.6rem, 2.3vw, 0.72rem);
            line-height: 1.2;
          }
          .future-feature-divider {
            height: 36px;
            margin: 0 0.15rem;
          }
        }
      `}</style>
    </section>
  )
}
