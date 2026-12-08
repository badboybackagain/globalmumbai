import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Scroll-pinned story: the camera dives into the hills, pulls across to the city,
// then widens to show both together. The headline lights up in step with the photo.
export const LocationSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: '+=260%',
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
        },
      })

      const camera = '.hc-camera'
      gsap.set(camera, { transformOrigin: '50% 100%' })
      gsap.set('.hc-hills', { opacity: 0.3 })
      gsap.set('.hc-city', { opacity: 0.3 })
      gsap.set('.hc-both', { opacity: 0.3 })

      // 1. The hills: dive into the forest, dim the skyline
      tl.to(camera, { scale: 1.5, duration: 1.2 }, 0)
        .to('.hc-dim-hills', { opacity: 1, duration: 1 }, 0)
        .to('.hc-hills', { opacity: 1, duration: 0.6 }, 0.2)
        .to('.hc-stage-hills', { opacity: 1, y: 0, duration: 0.6 }, 0.3)
        // 2. The city: slide across to the skyline, spotlight it, dim the forest
        .to('.hc-stage-hills', { opacity: 0, duration: 0.4 }, 1.7)
        .to('.hc-hills', { opacity: 0.3, duration: 0.5 }, 1.7)
        .to('.hc-dim-hills', { opacity: 0, duration: 0.6 }, 1.7)
        .set(camera, { transformOrigin: '50% 56%' }, 1.7)
        .to(camera, { scale: 2.2, duration: 1.2 }, 1.7)
        .to('.hc-dim-city', { opacity: 1, duration: 0.9 }, 1.8)
        .to('.hc-city', { opacity: 1, duration: 0.6 }, 1.9)
        .to('.hc-stage-city', { opacity: 1, y: 0, duration: 0.6 }, 2.2)
        // 3. Both worlds: pull back, lights on everywhere
        .to('.hc-stage-city', { opacity: 0, duration: 0.4 }, 3.4)
        .to('.hc-dim-city', { opacity: 0, duration: 0.8 }, 3.4)
        .to(camera, { scale: 1, duration: 1.4 }, 3.4)
        .to(['.hc-hills', '.hc-city'], { opacity: 1, duration: 0.8 }, 3.6)
        .to('.hc-both', { opacity: 1, duration: 0.8 }, 3.8)
        .to({}, { duration: 1 }) // hold the final frame
    }, el)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="location"
      ref={sectionRef}
      className="hc-section"
      aria-label="The hills and the city: the best of both worlds"
    >
      <div className="hc-camera" aria-hidden="true">
        <img className="hc-photo" src="/assets/hero_arch_design.jpg" alt="" />
        <div className="hc-dim hc-dim-hills" />
        <div className="hc-dim hc-dim-city" />
      </div>

      <div className="hc-stage hc-stage-hills" aria-hidden="true">
        <span>The hills</span>
        <small>Cool breezes, green slopes, room to breathe.</small>
      </div>
      <div className="hc-stage hc-stage-city" aria-hidden="true">
        <span>The city</span>
        <small>Metro, airport and business hubs, minutes away.</small>
      </div>

      <div className="hc-card">
        <h2 className="hc-title">
          <span className="hc-hills">The hills.</span> <span className="hc-city">The city.</span>
          <br />
          <span className="hc-both">
            The best of
            <br />
            both worlds.
          </span>
        </h2>
        <p className="hc-text">
          Surrounded by infrastructure that connects you to every place you would want to be in,
          Kharghar Hills in Navi Mumbai is the ideal natural escape in the middle of the future of
          the city.
        </p>
      </div>

      <style>{`
        .hc-section {
          position: relative;
          height: 100vh;
          min-height: 560px;
          overflow: hidden;
          background: #0B2016;
        }

        .hc-camera {
          position: absolute;
          inset: 0;
          will-change: transform;
        }

        .hc-photo {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: 50% 50%;
        }

        .hc-dim {
          position: absolute;
          inset: 0;
          opacity: 0;
          pointer-events: none;
        }

        /* Everything above the forest line goes dark so the hills carry the frame */
        .hc-dim-hills {
          background: linear-gradient(180deg, rgba(6, 20, 13, 0.82) 0%, rgba(6, 20, 13, 0.78) 50%, rgba(6, 20, 13, 0) 66%);
        }

        /* Spotlight on the skyline, everything else falls away */
        .hc-dim-city {
          background: radial-gradient(ellipse 42% 14% at 50% 56%, rgba(6, 20, 13, 0) 0%, rgba(6, 20, 13, 0) 55%, rgba(6, 20, 13, 0.82) 100%);
        }

        .hc-card {
          position: absolute;
          top: 0;
          left: clamp(1rem, 5.7vw, 5rem);
          width: min(610px, calc(100% - 2rem));
          background: #FFFFFF;
          border-radius: 0 0 20px 20px;
          padding: clamp(6rem, 9vw, 7.5rem) clamp(1.5rem, 4.5vw, 4rem) clamp(1.75rem, 3vw, 2.5rem);
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.18);
        }

        .hc-title {
          font-family: var(--font-heading);
          font-weight: 900;
          font-size: clamp(1.7rem, 4.17vw, 3.75rem);
          line-height: 1.17;
          letter-spacing: 0;
          color: #1B332C;
          margin-bottom: clamp(1rem, 2vw, 1.75rem);
        }

        .hc-title span { transition: color 0.2s; }
        .hc-title .hc-both { color: #E62C2F; }

        .hc-text {
          font-size: clamp(0.9rem, 1.39vw, 1.25rem);
          line-height: 1.5;
          letter-spacing: 0.04em;
          color: #231F20;
        }

        /* Floating captions that name what the camera is looking at */
        .hc-stage {
          position: absolute;
          right: clamp(1.25rem, 6vw, 6rem);
          bottom: clamp(2rem, 9vh, 5rem);
          max-width: 320px;
          text-align: right;
          color: #FFFFFF;
          opacity: 0;
          transform: translateY(16px);
          pointer-events: none;
          text-shadow: 0 2px 18px rgba(0, 0, 0, 0.55);
        }

        .hc-stage span {
          display: block;
          font-family: var(--font-heading);
          font-weight: 900;
          font-size: clamp(1.6rem, 3.2vw, 2.8rem);
          line-height: 1.1;
        }

        .hc-stage small {
          display: block;
          margin-top: 0.4rem;
          font-size: clamp(0.85rem, 1.1vw, 1rem);
          letter-spacing: 0.03em;
        }

        @media (max-width: 767px) {
          .hc-card { left: 1rem; right: 1rem; width: auto; }
          .hc-stage { left: 1.25rem; right: 1.25rem; max-width: none; }
        }

        @media (prefers-reduced-motion: reduce) {
          .hc-section { height: auto; min-height: 0; aspect-ratio: 16 / 10; }
        }
      `}</style>
    </section>
  )
}
