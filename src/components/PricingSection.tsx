import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

interface PricingSectionProps {
  onOpenModal: (unitType?: string) => void
}

const UNITS = [
  { type: '1 BHK', sub: 'Your own smart space.', price: 54.99 },
  { type: '2 BHK', sub: 'More room for your family.', price: 84.99 },
]

export const PricingSection: React.FC<PricingSectionProps> = ({ onOpenModal }) => {
  const sectionRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: { trigger: el, start: 'top 65%', toggleActions: 'play none none none' },
      })

      tl.fromTo('.pricing-panel', { xPercent: -12, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1 })
        .fromTo('.pricing-title-anim', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, '-=0.6')
        .fromTo('.pricing-box', { x: -40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8, stagger: 0.18 }, '-=0.4')
        .fromTo('.pricing-cta', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, '-=0.3')

      // Prices count up to their final value
      el.querySelectorAll<HTMLElement>('.pricing-num').forEach((num, i) => {
        const target = Number(num.dataset.value)
        const counter = { v: 0 }
        tl.to(
          counter,
          {
            v: target,
            duration: 1.4,
            ease: 'power2.out',
            onUpdate: () => {
              num.textContent = counter.v.toFixed(2)
            },
          },
          0.9 + i * 0.18
        )
      })

      // Slow push-in on the room photo while the section is on screen
      gsap.fromTo(
        '.pricing-photo',
        { scale: 1.12 },
        { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } }
      )
    }, el)

    return () => ctx.revert()
  }, [])

  return (
    <section id="pricing" ref={sectionRef} className="pricing-section">
      <div className="pricing-photo" aria-hidden="true" />

      <div className="pricing-panel">
        <h2 className="pricing-title pricing-title-anim">
          Your home. <span className="pricing-red">Your budget.</span>
        </h2>

        {UNITS.map((u) => (
          <div
            key={u.type}
            className="pricing-box"
            onClick={() => onOpenModal(u.type)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onOpenModal(u.type)}
            aria-label={`${u.type} starting from ${u.price} Lacs plus`}
          >
            <div className="pricing-unit">
              <span className="pricing-type">{u.type}</span>
              <span className="pricing-sub">{u.sub}</span>
            </div>
            <div className="pricing-price">
              <span className="pricing-from">STARTING FROM</span>
              <span className="pricing-amount">
                <span className="pricing-rupee">₹</span>
                <span className="pricing-num" data-value={u.price}>
                  {u.price.toFixed(2)}
                </span>
                <small>Lacs+</small>
              </span>
            </div>
          </div>
        ))}

        <button type="button" className="pricing-cta" onClick={() => onOpenModal('All Configurations')}>
          Request full details
        </button>
      </div>

      <style>{`
        .pricing-section {
          position: relative;
          min-height: max(560px, 53.3vw);
          overflow: hidden;
          background: #D9CFBA;
        }

        .pricing-photo {
          position: absolute;
          inset: 0;
          background: url(/assets/pricing_living_design.jpg) center / cover no-repeat;
          will-change: transform;
        }

        .pricing-panel {
          position: absolute;
          top: 0;
          bottom: 11%;
          left: 5.7vw;
          width: 54.3vw;
          background: #FFFFFF;
          border-radius: 0 0 20px 20px;
          padding: 5.5rem 4.5vw 2rem;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: clamp(1.1rem, 2.4vw, 2.3rem);
        }

        .pricing-title {
          font-family: var(--font-heading);
          font-weight: 900;
          font-size: clamp(1.8rem, 4.17vw, 3.75rem);
          line-height: 1.17;
          letter-spacing: 0;
          color: #1C3D86;
        }

        .pricing-red { color: #E53D33; }

        .pricing-box {
          display: flex;
          align-items: center;
          background: #F6F5EC;
          padding: clamp(1rem, 2.4vw, 2rem) clamp(1rem, 2.4vw, 3.3rem);
          cursor: pointer;
          transition: box-shadow 0.3s ease, transform 0.3s ease;
        }

        .pricing-box:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 28px rgba(28, 61, 134, 0.12);
        }

        .pricing-unit {
          flex: 0 0 44%;
          display: flex;
          flex-direction: column;
          align-self: stretch;
          justify-content: center;
          padding-right: 1.5rem;
          border-right: 1px solid rgba(35, 31, 32, 0.45);
        }

        .pricing-type {
          font-family: var(--font-heading);
          font-weight: 900;
          font-size: clamp(1.3rem, 2.78vw, 2.5rem);
          line-height: 1.1;
          color: #E53D33;
        }

        .pricing-sub {
          font-size: clamp(0.8rem, 1.39vw, 1.25rem);
          line-height: 1.2;
          color: #231F20;
        }

        .pricing-price {
          display: flex;
          flex-direction: column;
          padding-left: clamp(1rem, 2.4vw, 2.6rem);
        }

        .pricing-from {
          font-size: clamp(0.58rem, 0.88vw, 0.8rem);
          letter-spacing: 0.1em;
          color: #231F20;
        }

        .pricing-amount {
          display: flex;
          align-items: baseline;
          font-family: var(--font-heading);
          font-weight: 900;
          font-size: clamp(1.7rem, 4.2vw, 3.8rem);
          line-height: 1.1;
          color: #E53D33;
          white-space: nowrap;
        }

        .pricing-rupee { font-family: 'Myriad', var(--font-heading); font-weight: 400; margin-right: -0.05em; }
        .pricing-amount small { font-size: 0.58em; font-weight: 900; margin-left: 0.3em; }

        .pricing-cta {
          align-self: flex-end;
          background: #E53D33;
          color: #FFFFFF;
          border: 0;
          padding: 0.85rem 2.4rem;
          font-family: var(--font-heading);
          font-weight: 400;
          font-size: clamp(0.9rem, 1.39vw, 1.25rem);
          letter-spacing: 0.04em;
          cursor: pointer;
          transition: background 0.25s ease, transform 0.25s ease;
        }

        .pricing-cta:hover { background: #C9201F; transform: translateY(-2px); }

        @media (max-width: 767px) {
          .pricing-section { min-height: 168vw; }
          .pricing-photo { background-position: center bottom; background-size: auto 74%; background-color: #D9CFBA; }
          .pricing-panel {
            left: 0;
            width: 100%;
            bottom: auto;
            background: transparent;
            border-radius: 0;
            padding: 3rem 1.25rem 2rem;
            justify-content: flex-start;
          }
          .pricing-unit { flex-basis: 42%; padding-right: 0.75rem; }
          .pricing-cta { align-self: flex-start; }
        }
      `}</style>
    </section>
  )
}
