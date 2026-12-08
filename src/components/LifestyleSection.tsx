import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export const LifestyleSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null)

  const lifestyleCards = [
    {
      id: 1,
      image: '/assets/lifestyle_kids_design.jpg',
      title: 'A brighter tomorrow for your kids.',
      alt: 'Children happily playing with a dog in lush greenery',
    },
    {
      id: 2,
      image: '/assets/lifestyle_tennis_design.jpg',
      title: 'Active living.',
      alt: 'Tennis court surrounded by trees with active players',
    },
    {
      id: 3,
      image: '/assets/lifestyle_nature_design.webp',
      title: 'Nature\u2019s backdrop.',
      alt: 'Lush green rolling hills with morning mist and serenity',
    },
  ]

  // GSAP ScrollTrigger Entrance & Card Stagger
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: { trigger: el, start: 'top 70%', toggleActions: 'play none none none' },
      })

      // Heading lines slide up out of a mask, intro fades in
      tl.fromTo('.lifestyle-line-inner', { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.12 })
        .fromTo('.lifestyle-intro-anim', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7 }, '-=0.6')
        // Cards unveil bottom-to-top while the photo settles from a slight zoom
        .fromTo(
          '.lifestyle-card-anim',
          { clipPath: 'inset(100% 0% 0% 0% round 16px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 16px)', duration: 1.1, stagger: 0.18, ease: 'power4.inOut' },
          '-=0.4'
        )
        .fromTo('.lifestyle-img', { scale: 1.25 }, { scale: 1, duration: 1.4, stagger: 0.18 }, '<')
        .fromTo('.lifestyle-card-title', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.18 }, '-=0.7')

      // Gentle parallax of each photo while scrolling
      gsap.utils.toArray<HTMLElement>('.lifestyle-parallax').forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: 'none',
            scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true },
          }
        )
      })
    }, el)

    return () => ctx.revert()
  }, [])

  return (
    <section id="lifestyle" ref={sectionRef} className="lifestyle-section">
      <div className="container">
        <div className="lifestyle-header">
          <h2 className="lifestyle-title">
            <span className="lifestyle-line">
              <span className="lifestyle-line-inner">
                Live. <span className="lifestyle-red">Shop.</span>
              </span>
            </span>
            <span className="lifestyle-line">
              <span className="lifestyle-line-inner">Play. Repeat.</span>
            </span>
          </h2>

          <p className="lifestyle-intro lifestyle-intro-anim">
            The best investment you could make in MMR&apos;s future. Surrounded by infrastructure
            that connects you to every place you would want to be in, Global Navi Mumbai is the
            ideal natural escape in the middle of the city&apos;s future.
          </p>
        </div>

        <div className="lifestyle-cards-grid">
          {lifestyleCards.map((card) => (
            <div key={card.id} className="lifestyle-card lifestyle-card-anim">
              <img
                src={card.image}
                alt={card.alt}
                className="lifestyle-img lifestyle-parallax"
                loading="lazy"
                decoding="async"
              />
              <div className="lifestyle-overlay" />
              <h3 className="lifestyle-card-title">{card.title}</h3>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .lifestyle-section {
          background-color: #F5F4E9;
          padding: clamp(3rem, 7vw, 6rem) 0 clamp(3.5rem, 8vw, 7rem);
        }

        .lifestyle-header {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1.25rem;
          align-items: end;
          margin-bottom: clamp(1.75rem, 3.5vw, 3rem);
        }

        @media (min-width: 860px) {
          .lifestyle-header { grid-template-columns: 1fr 1fr; gap: 2rem; }
        }

        .lifestyle-title {
          font-family: var(--font-heading);
          font-weight: 900;
          font-size: clamp(2rem, 4.17vw, 3.75rem);
          line-height: 1.17;
          letter-spacing: 0;
          color: #1C3D86;
        }

        .lifestyle-red { color: #E53D33; }

        .lifestyle-line { display: block; overflow: hidden; padding-bottom: 0.08em; margin-bottom: -0.08em; }
        .lifestyle-line-inner { display: block; will-change: transform; }

        @media (max-width: 859px) {
          .lifestyle-line { display: inline; overflow: visible; }
          .lifestyle-line-inner { display: inline; }
        }

        .lifestyle-intro {
          font-size: clamp(0.95rem, 1.39vw, 1.25rem);
          line-height: 1.5;
          letter-spacing: 0.04em;
          color: #231F20;
          max-width: 34em;
        }

        .lifestyle-cards-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1.1rem;
        }

        @media (min-width: 860px) {
          .lifestyle-cards-grid { grid-template-columns: repeat(3, 1fr); gap: 0.8rem; }
        }

        .lifestyle-card {
          position: relative;
          overflow: hidden;
          border-radius: 16px;
          aspect-ratio: 2.15 / 1;
          background: #0A1E15;
        }

        @media (min-width: 860px) {
          .lifestyle-card { aspect-ratio: 361 / 338; }
        }

        .lifestyle-img {
          position: absolute;
          left: 0;
          top: -8%;
          width: 100%;
          height: 116%;
          object-fit: cover;
          will-change: transform;
        }

        .lifestyle-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0, 0, 0, 0.55) 100%);
          pointer-events: none;
        }

        .lifestyle-card-title {
          position: absolute;
          left: 1.4rem;
          right: 1rem;
          bottom: 1.1rem;
          font-family: var(--font-heading);
          font-weight: 900;
          font-size: clamp(0.95rem, 1.39vw, 1.25rem);
          line-height: 1.3;
          letter-spacing: 0.01em;
          color: #F5F4E9;
        }

      `}</style>
    </section>
  )
}
