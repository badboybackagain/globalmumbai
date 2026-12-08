import React, { useState, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, Loader2 } from 'lucide-react'
import { submitEnquiry } from '../services/enquiryAdapter'

gsap.registerPlugin(ScrollTrigger)

export const EnquirySection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    interestedIn: 'Help me decide',
    agreed: false,
  })

  const [metricCounts, setMetricCounts] = useState({
    years: 20,
    landmarks: 30,
    families: 2500,
  })

  const [errors, setErrors] = useState<{ [key: string]: string }>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // GSAP ScrollTrigger for 2x2 Metrics Count-up and Staggered Entrance
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      // Metric boxes entrance & count-up
      ScrollTrigger.create({
        trigger: '.metrics-2x2-grid',
        start: 'top 80%',
        onEnter: () => {
          const counterObj = { years: 0, landmarks: 0, families: 0 }
          gsap.to(counterObj, {
            years: 20,
            landmarks: 30,
            families: 2500,
            duration: 1.6,
            ease: 'power2.out',
            onUpdate: () => {
              setMetricCounts({
                years: Math.round(counterObj.years),
                landmarks: Math.round(counterObj.landmarks),
                families: Math.round(counterObj.families),
              })
            },
          })
        },
      })

      // Heading, copy and stats rise in one after another
      gsap.fromTo(
        ['.enquiry-heading', '.enquiry-subhead', '.metric-box'],
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.enquiry-info-col', start: 'top 75%', toggleActions: 'play none none none' },
        }
      )

      // Form card entrance
      gsap.fromTo(
        '.enquiry-card-anim',
        { opacity: 0, y: 35 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.enquiry-card',
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        }
      )
    }, el)

    return () => ctx.revert()
  }, [])

  const validate = () => {
    const errs: { [key: string]: string } = {}
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      errs.name = 'Please enter your full name'
    }

    const cleanPhone = formData.phone.replace(/\D/g, '')
    if (!cleanPhone || cleanPhone.length < 10) {
      errs.phone = 'Please enter a valid 10-digit mobile number'
    }

    if (!formData.agreed) {
      errs.agreed = 'Please consent to receive project details'
    }

    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setIsSubmitting(true)
    const result = await submitEnquiry({
      name: formData.name,
      phone: formData.phone,
      interestedIn: formData.interestedIn,
      agreed: formData.agreed,
      source: 'Visit Us Callback Form',
    })

    if (result.success) {
      try {
        sessionStorage.setItem(
          'kh_enquiry_success',
          JSON.stringify({
            referenceId: result.referenceId,
            interestedIn: formData.interestedIn,
            timestamp: result.timestamp,
          })
        )
      } catch {
        // storage fallback
      }
      window.location.href = '/thank-you'
    } else {
      setIsSubmitting(false)
      setErrors({ form: result.message })
    }
  }

  return (
    <section
      id="enquiry"
      ref={sectionRef}
      style={{
        position: 'relative',
        backgroundColor: '#9AD6F5',
        color: '#1C3D86',
        paddingTop: 'clamp(5rem, 8vw, 7.5rem)',
        paddingBottom: 'clamp(5rem, 8vw, 7.5rem)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '1px',
          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)',
        }}
      />

      <div className="container">
        <div className="enquiry-grid">
          {/* Left Column: Heading, Advisory Copy, and 4 Metrics */}
          <div className="enquiry-info-col">
            <h2 className="enquiry-heading">Visit us.</h2>

            <p className="enquiry-subhead">
              Schedule a call with us. Our advisor will guide you on the next steps towards buying
              your own home in Global Navi Mumbai.
            </p>

            {/* Developer Logos matching Page 6 of PDF */}
            <div className="enquiry-logos-wrap">
              <img
                src="/footer-logos.svg"
                alt="Today Bhadresh & Bhavesh Group and Prachar Developers"
                className="enquiry-dev-logos"
              />
            </div>

            {/* 4 Metrics in 2x2 Grid with Animated Count-Up */}
            <div className="metrics-2x2-grid">
              {/* Metric 1 */}
              <div className="metric-box box-top-left">
                <span className="metric-big-num">{metricCounts.years || 20}+</span>
                <span className="metric-big-label">Years of Experience</span>
              </div>

              {/* Metric 2 */}
              <div className="metric-box box-top-right">
                <span className="metric-big-num">{metricCounts.landmarks || 30}+</span>
                <span className="metric-big-label">Landmarks Delivered</span>
              </div>

              {/* Metric 3 */}
              <div className="metric-box box-bottom-left">
                <span className="metric-big-num">1.5 MN</span>
                <span className="metric-big-label">Sq.Ft. Delivered</span>
              </div>

              {/* Metric 4 */}
              <div className="metric-box box-bottom-right">
                <span className="metric-big-num">
                  {metricCounts.families ? metricCounts.families.toLocaleString() : '2,500'}+
                </span>
                <span className="metric-big-label">Happy Families</span>
              </div>
            </div>


          </div>

          {/* Right Column: White Card Form matching Page 6 */}
          <div className="enquiry-form-col">
            <div className="enquiry-card enquiry-card-anim">
              <span className="card-sub-tag">GET IN TOUCH</span>
              <h3 className="card-main-title">Request a callback</h3>
              <p className="card-desc">
                Share your details and we'll help you explore the project.
              </p>

              <form onSubmit={handleSubmit} noValidate className="enquiry-form">
                  {errors.form && <div className="form-alert-error">{errors.form}</div>}

                  {/* Name Field */}
                  <div className="form-group">
                    <label htmlFor="fullName" className="form-label">
                      Your name *
                    </label>
                    <input
                      id="fullName"
                      type="text"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={(e) => {
                        setFormData({ ...formData, name: e.target.value })
                        if (errors.name) setErrors({ ...errors, name: '' })
                      }}
                      className={`form-input ${errors.name ? 'has-error' : ''}`}
                      required
                    />
                    {errors.name && <span className="error-text">{errors.name}</span>}
                  </div>

                  {/* Mobile Field */}
                  <div className="form-group">
                    <label htmlFor="mobileNumber" className="form-label">
                      Mobile number *
                    </label>
                    <div className={`phone-input-wrap ${errors.phone ? 'has-error' : ''}`}>
                      <span className="phone-prefix">+91</span>
                      <input
                        id="mobileNumber"
                        type="tel"
                        maxLength={10}
                        placeholder="10-digit mobile number"
                        value={formData.phone}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '')
                          setFormData({ ...formData, phone: val })
                          if (errors.phone) setErrors({ ...errors, phone: '' })
                        }}
                        className="phone-input"
                        required
                      />
                    </div>
                    {errors.phone && <span className="error-text">{errors.phone}</span>}
                  </div>

                  {/* Interested In Field */}
                  <div className="form-group">
                    <label htmlFor="interestedIn" className="form-label">
                      Interested in
                    </label>
                    <select
                      id="interestedIn"
                      value={formData.interestedIn}
                      onChange={(e) => setFormData({ ...formData, interestedIn: e.target.value })}
                      className="form-select"
                    >
                      <option value="Help me decide">Help me decide</option>
                      <option value="1 BHK (Starting ₹54.99 Lacs+)">1 BHK (Starting ₹54.99 Lacs+)</option>
                      <option value="2 BHK (Starting ₹84.99 Lacs+)">2 BHK (Starting ₹84.99 Lacs+)</option>
                      <option value="1 & 2 BHK Portfolio">1 &amp; 2 BHK Portfolio</option>
                    </select>
                  </div>

                  {/* Agreement Checkbox */}
                  <div className="form-checkbox-group">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={formData.agreed}
                        onChange={(e) => {
                          setFormData({ ...formData, agreed: e.target.checked })
                          if (errors.agreed) setErrors({ ...errors, agreed: '' })
                        }}
                        className="checkbox-input"
                      />
                      <span className="checkbox-text">
                        I agree to be contacted by this independent channel partner about
                        Global Navi Mumbai by call, SMS or WhatsApp.{' '}
                        <a href="#footer" className="privacy-link">
                          Privacy information.
                        </a>
                      </span>
                    </label>
                    {errors.agreed && <span className="error-text">{errors.agreed}</span>}
                  </div>

                  {/* Submit Button with Loading State */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-primary form-submit-btn"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={17} className="btn-spinner" />
                        <span>Verifying Details...</span>
                      </>
                    ) : (
                      <>
                        <span>Request callback</span>
                        <ArrowUpRight size={17} />
                      </>
                    )}
                  </button>

                  <p className="form-footer-note">
                    Your details are used to respond to your property enquiry.
                  </p>
                </form>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .enquiry-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 3.5rem;
          align-items: center;
        }

        @media (min-width: 980px) {
          .enquiry-grid {
            grid-template-columns: 1.15fr 0.85fr;
            gap: 4rem;
          }
        }

        .enquiry-heading {
          font-family: var(--font-heading);
          font-size: clamp(2.2rem, 4.17vw, 3.75rem);
          font-weight: 900;
          color: #1C3D86;
          line-height: 1.17;
          letter-spacing: 0;
          margin-bottom: 0.75rem;
        }

        .enquiry-subhead {
          font-size: clamp(0.95rem, 1.39vw, 1.25rem);
          line-height: 1.5;
          letter-spacing: 0.04em;
          color: #231F20;
          max-width: 36em;
          margin-bottom: clamp(1.25rem, 2.5vw, 2rem);
        }

        .enquiry-logos-wrap {
          margin-bottom: clamp(1.5rem, 3vw, 2.5rem);
        }

        .enquiry-dev-logos {
          height: clamp(50px, 5vw, 72px);
          width: auto;
        }

        /* 2x2 Metrics Grid with dotted dividers */
        .metrics-2x2-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          position: relative;
          max-width: 36em;
          margin-bottom: 2.5rem;
        }

        .metric-box {
          display: flex;
          flex-direction: column;
          padding: 0.5rem 0 clamp(1rem, 2.5vw, 2rem) clamp(0.5rem, 1vw, 0.75rem);
        }

        .metric-big-num {
          font-family: var(--font-heading);
          font-size: clamp(2.4rem, 5vw, 4.4rem);
          font-weight: 900;
          color: #1C3D86;
          line-height: 1;
          margin-bottom: 0.2rem;
        }

        .metric-big-label {
          font-size: clamp(0.85rem, 1.39vw, 1.25rem);
          letter-spacing: 0.04em;
          color: #1C3D86;
          line-height: 1.3;
        }

        .box-top-left, .box-top-right { border-bottom: 2px dotted rgba(28, 61, 134, 0.35); }
        .box-top-left { padding-left: 0; }
        .box-top-right { border-left: 2px dotted rgba(28, 61, 134, 0.35); padding-left: clamp(1rem, 3vw, 2.5rem); }
        .box-bottom-left { padding-top: clamp(1rem, 2.5vw, 2rem); padding-left: 0; }
        .box-bottom-right {
          padding-top: clamp(1rem, 2.5vw, 2rem);
          padding-left: clamp(1rem, 3vw, 2.5rem);
          border-left: 2px dotted rgba(28, 61, 134, 0.35);
        }

        .metric-box.box-top-left, .metric-box.box-top-right { padding-bottom: clamp(1rem, 2.5vw, 2rem); }

        @media (max-width: 767px) {
          .enquiry-grid {
            gap: 1.75rem;
          }
          .metrics-2x2-grid {
            grid-template-columns: repeat(4, minmax(0, 1fr));
            max-width: 100%;
            margin-bottom: 0;
          }
          .metric-box,
          .metric-box.box-top-left,
          .metric-box.box-top-right,
          .box-bottom-left,
          .box-bottom-right {
            padding: 0 0.45rem;
            border-bottom: 0;
            border-left: 1.5px dotted rgba(28, 61, 134, 0.4);
          }
          .metric-box.box-top-left {
            padding-left: 0;
            border-left: 0;
          }
          .metric-big-num {
            font-size: clamp(1.1rem, 4.6vw, 1.65rem);
            white-space: nowrap;
          }
          .metric-big-label {
            font-size: clamp(0.52rem, 2.1vw, 0.72rem);
            letter-spacing: 0.01em;
          }
        }

        /* Right Column Form Card */
        .enquiry-card {
          background-color: #FFFFFF;
          color: #1E2421;
          font-family: 'Nunito Sans', sans-serif;
          border-radius: 0;
          padding: clamp(2rem, 4vw, 3.25rem);
          box-shadow: 0 24px 64px rgba(0, 0, 0, 0.35);
          will-change: transform, opacity;
        }

        .enquiry-card input,
        .enquiry-card select,
        .enquiry-card button {
          font-family: 'Nunito Sans', sans-serif;
        }

        .card-sub-tag {
          font-family: 'Nunito Sans', sans-serif;
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--color-coral);
          display: block;
          margin-bottom: 0.4rem;
        }

        .card-main-title {
          font-family: 'Nunito Sans', sans-serif;
          font-size: clamp(1.8rem, 2.5vw, 2.2rem);
          font-weight: 800;
          color: #11221B;
          letter-spacing: -0.02em;
          margin-bottom: 0.45rem;
        }

        .card-desc {
          font-size: 0.92rem;
          color: #525B56;
          margin-bottom: 1.75rem;
        }

        .enquiry-form {
          display: flex;
          flex-direction: column;
          gap: 1.15rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }

        .form-label {
          font-family: 'Nunito Sans', sans-serif;
          font-size: 0.82rem;
          font-weight: 700;
          color: #1E2421;
        }

        .form-input, .form-select {
          width: 100%;
          padding: 0.8rem 1rem;
          border-radius: var(--radius-sm);
          border: 1px solid #D5DBD8;
          background-color: #FAF9F5;
          color: var(--color-text-dark);
          font-size: 0.92rem;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .form-input:focus, .form-select:focus {
          border-color: var(--color-coral);
          background-color: #FFFFFF;
          box-shadow: 0 0 0 3px rgba(224, 64, 43, 0.12);
          outline: none;
        }

        .phone-input-wrap {
          display: flex;
          align-items: center;
          border-radius: var(--radius-sm);
          border: 1px solid #D5DBD8;
          background-color: #FAF9F5;
          overflow: hidden;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .phone-input-wrap:focus-within {
          border-color: var(--color-coral);
          background-color: #FFFFFF;
          box-shadow: 0 0 0 3px rgba(224, 64, 43, 0.12);
        }

        .phone-prefix {
          padding: 0.8rem 0.9rem;
          background-color: #EEEDE6;
          color: var(--color-forest);
          font-weight: 700;
          font-size: 0.88rem;
          border-right: 1px solid #D5DBD8;
        }

        .phone-input {
          flex: 1;
          border: none;
          background: transparent;
          padding: 0.8rem 1rem;
          font-size: 0.92rem;
          color: var(--color-text-dark);
          outline: none;
        }

        .form-input.has-error, .phone-input-wrap.has-error {
          border-color: #E0402B;
          background-color: #FFF6F5;
        }

        .error-text {
          font-size: 0.74rem;
          color: #E0402B;
          font-weight: 600;
        }

        .form-checkbox-group {
          margin-top: 0.25rem;
        }

        .checkbox-label {
          display: flex;
          align-items: flex-start;
          gap: 0.55rem;
          font-size: 0.76rem;
          line-height: 1.45;
          color: var(--color-text-muted);
          cursor: pointer;
        }

        .checkbox-input {
          margin-top: 2px;
          accent-color: var(--color-coral);
          width: 15px;
          height: 15px;
          flex-shrink: 0;
        }

        .privacy-link {
          color: var(--color-coral);
          text-decoration: underline;
        }

        .form-submit-btn {
          width: 100%;
          padding: 0.95rem 1.35rem;
          font-size: 1rem;
          font-weight: 700;
          justify-content: space-between;
          border-radius: 4px;
          margin-top: 0.5rem;
        }

        .btn-spinner {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .form-footer-note {
          text-align: center;
          font-size: 0.72rem;
          color: var(--color-text-muted);
          margin-top: 0.25rem;
        }

        .webhook-status-card {
          display: flex;
          align-items: flex-start;
          gap: 0.5rem;
          background: #EBF8F0;
          border: 1px solid #BBE8CE;
          color: #184D35;
          padding: 0.75rem 0.9rem;
          border-radius: var(--radius-sm);
          font-size: 0.78rem;
          line-height: 1.4;
          text-align: left;
          margin-top: 0.5rem;
        }

        /* Success State */
        .form-success-state {
          padding: 1rem 0;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .success-badge {
          width: 56px;
          height: 56px;
          border-radius: 50%;
          background-color: #3DAA73;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 1.25rem;
          box-shadow: 0 8px 24px rgba(61, 170, 115, 0.35);
        }

        .success-title {
          font-family: var(--font-heading);
          font-size: 1.4rem;
          font-weight: 800;
          color: var(--color-forest);
          margin-bottom: 0.5rem;
        }

        .success-message {
          font-size: 0.92rem;
          line-height: 1.55;
          color: var(--color-text-body);
          margin-bottom: 0.75rem;
        }

        @media (prefers-reduced-motion: reduce) {
          .instant-contact-btn,
          .form-submit-btn,
          .form-input,
          .phone-input-wrap,
          .enquiry-card {
            transition: none !important;
            transform: none !important;
          }
        }
      `}</style>
    </section>
  )
}
