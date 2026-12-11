import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export const FooterSection: React.FC = () => {
  const footerRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const el = footerRef.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ['.footer-logos', '.footer-rera', '.footer-credit', '.footer-disclaimer'],
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.12,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: 'play none none none' },
        }
      )
    }, el)

    return () => ctx.revert()
  }, [])

  return (
    <footer id="footer" ref={footerRef} className="simple-footer" aria-label="Global Navi Mumbai Footer">
      <div className="container">
        <div className="footer-row">
          <img
            className="footer-logos"
            src="/footer-logos.svg"
            alt="Today Bhadresh & Bhavesh Group and Prachar Developers"
          />

          <span className="footer-divider" aria-hidden="true" />

          <a
            className="footer-rera"
            href="https://maharera.maharashtra.gov.in"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="footer-rera-text">
              <span>MahaRERA Registration No:</span>
              <strong>PM1270002601669</strong>
              <small>https://maharera.maharashtra.gov.in</small>
            </span>
            <img src="/footer-qr.svg" alt="MahaRERA registration QR code" className="footer-qr" />
          </a>
        </div>

        <p className="footer-credit">
          Designed and Developed by:{' '}
          <a href="https://nirosha.org/" target="_blank" rel="noopener noreferrer">
            Team Nirosha
          </a>
        </p>

        <p className="footer-disclaimer">
          All images are for representative purposes only. Any proposed lifestyle facilities, project
          positioning, available views and specifications are subject to developer confirmation.
          *₹54.99 Lacs+ is the advertised starting price from supplied promotional material; final
          prices, taxes, charges, availability and advance-booking status are subject to verification,
          change and applicable terms. We collect the contact information you submit to respond to your
          property enquiry.
        </p>
      </div>

      <style>{`
        .simple-footer {
          background: #FFFFFF;
          color: #231F20;
          padding: clamp(3rem, 7vw, 6rem) 0 clamp(1.5rem, 3vw, 2rem);
        }

        @media (max-width: 767px) {
          .simple-footer { padding-bottom: 6rem; }
        }

        .footer-row {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1.75rem;
          margin-bottom: 1.25rem;
        }

        @media (min-width: 860px) {
          .footer-row { flex-direction: row; gap: clamp(2rem, 4vw, 3.5rem); }
        }

        .footer-logos { height: clamp(64px, 6.2vw, 90px); width: auto; }

        .footer-divider {
          align-self: stretch;
          width: 0;
          border-left: 1px dotted rgba(35, 31, 32, 0.45);
        }

        @media (max-width: 859px) {
          .footer-divider { width: 60%; border-left: 0; border-top: 1px dotted rgba(35, 31, 32, 0.45); align-self: auto; }
        }

        .footer-rera {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-family: var(--font-ui);
          font-weight: 500;
          color: #201C1C;
          text-decoration: none;
        }

        .footer-rera-text { display: flex; flex-direction: column; line-height: 1.25; }
        .footer-rera-text span { font-size: clamp(0.8rem, 1.1vw, 0.95rem); }
        .footer-rera-text strong { font-weight: 500; font-size: clamp(1.25rem, 1.8vw, 1.65rem); letter-spacing: 0.02em; }
        .footer-rera-text small { font-size: 0.68rem; }
        .footer-qr { height: clamp(48px, 4.5vw, 64px); width: auto; }

        .footer-rera:hover strong { color: #DC512B; }

        .footer-disclaimer {
          max-width: 78rem;
          margin: 0 auto;
          text-align: center;
          font-size: clamp(0.62rem, 0.9vw, 0.8rem);
          line-height: 1.5;
          color: #231F20;
        }

        .footer-credit {
          margin: 0 auto clamp(1.5rem, 3vw, 2.5rem);
          text-align: center;
          font-size: clamp(0.85rem, 1vw, 1rem);
          line-height: 1.5;
          color: #000000;
        }

        .footer-credit a {
          color: #DC512B;
          font-weight: 700;
          text-decoration: none;
          transition: color 180ms ease, opacity 180ms ease;
        }

        .footer-credit a:hover {
          color: #B83F20;
          text-decoration: underline;
          text-underline-offset: 3px;
        }

        .footer-credit a:focus-visible {
          outline: 2px solid #DC512B;
          outline-offset: 3px;
          border-radius: 2px;
        }
      `}</style>
    </footer>
  )
}
