import React, { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { PETALS, PIN_PATH, WHEEL_CENTER } from './infraWheelData'

// Wheel geometry comes from the design PDF; the stage is a 852x549 box.
const ITEMS = [
  { title: ['Emerging Growth Corridor'], desc: ['Planned 140-hectare', 'Kharghar corporate district.'] },
  { title: ['Road & Transit Upgrades'], desc: ['Upcoming internal', 'Kharghar road network.'] },
  { title: ['Navi Mumbai', 'International Airport'], desc: ['Domestic and international', 'flights operational.'] },
  { title: ['Mumbra–Panvel', 'Highway Expansion'], desc: ['Highway expansion for', 'smoother commute.'] },
  { title: ['Metro Line 12'], desc: ['23.57 km Kalyan–Taloja', 'Elevated metro corridor.'] },
  { title: ['Kharghar–Turbhe', 'Link Road'], desc: ['5.9 km road with', 'twin tunnels.'] },
  { title: ['Bullet Train'], desc: ['Mumbai–Ahmedabad', 'high-speed rail via Thane.'] },
]

const HOLD_MS = 2000
const TURN_S = 0.9
// Petal angles unwrapped so they increase clockwise from petal 1 (top)
const ANGLES = PETALS.map((p, i) => (i === PETALS.length - 1 && p.angle < 0 ? p.angle + 360 : p.angle))

const VIEW = '553 179 852 549'

export const InfrastructureSection: React.FC = () => {
  const [step, setStep] = useState(0)
  const wheelRef = useRef<SVGGElement | null>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const active = step % PETALS.length

  const setCounterRotation = (rot: number) => {
    svgRef.current?.querySelectorAll<SVGGElement>('[data-counter]').forEach((g) => {
      g.setAttribute('transform', `rotate(${-rot} ${g.dataset.cx} ${g.dataset.cy})`)
    })
  }

  useEffect(() => {
    const id = window.setInterval(() => setStep((n) => n + 1), (HOLD_MS / 1000 + TURN_S) * 1000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    const wheel = wheelRef.current
    if (!wheel) return
    const laps = Math.floor(step / PETALS.length)
    const target = -(ANGLES[step % PETALS.length] - ANGLES[0]) - 360 * laps
    const instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const tween = gsap.to(wheel, {
      rotation: target,
      svgOrigin: `${WHEEL_CENTER.x} ${WHEEL_CENTER.y}`,
      duration: instant ? 0 : TURN_S,
      ease: 'power2.inOut',
      onUpdate: () => setCounterRotation(Number(gsap.getProperty(wheel, 'rotation'))),
    })
    return () => {
      tween.kill()
    }
  }, [step])

  const item = ITEMS[active]
  return (
    <section id="infrastructure" className="infra-section">
      <div className="infra-bg" aria-hidden="true" />
      <div className="infra-canvas">
        <h2 className="infra-heading">
          Big infrastructure moves.
          <br />
          Bigger growth potential.
        </h2>
        <p className="infra-subhead">
          Planned roads, metro links and business hubs{' '}
          <br />
          bring more to look forward to better{' '}
          <br />
          connectivity and greater growth potential.
        </p>

        <div className="infra-stage">
          <svg ref={svgRef} className="infra-diagram" viewBox={VIEW} aria-hidden="true">
            <g ref={wheelRef}>
              {PETALS.map((p, i) => (
                <g key={i}>
                  {p.light.map((d, j) => (
                    <path key={j} d={d} fill="#B8E6FA" />
                  ))}
                  <path d={p.green} fill="#8CD6F7" />
                  <path d={p.circle.d} fill="#FFFFFF" />
                  <path d={p.stroke.d} transform={p.stroke.transform} fill="none" stroke="#1C3D86" strokeWidth="1.172" />
                  <g data-counter data-cx={p.circle.cx} data-cy={p.circle.cy}>
                    <text
                      x={p.circle.cx}
                      y={p.circle.cy}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#1C3D86"
                      fontFamily="'Nunito Sans', sans-serif"
                      fontWeight="400"
                      fontSize="16.7"
                    >
                      {i + 1}
                    </text>
                  </g>
                  <g data-counter data-cx={p.iconCenter.x} data-cy={p.iconCenter.y} fill="#1C3D86">
                    {p.icon.map((d, j) => (
                      <path key={j} d={d} />
                    ))}
                  </g>
                </g>
              ))}
            </g>
            <path d={PIN_PATH} fill="#FFFFFF" />
          </svg>

          <div className="infra-center">
            GLOBAL
            <br />
            NAVI MUMBAI
          </div>

          <div className="infra-label" key={active} aria-live="polite">
            <strong>
              {item.title.map((t, i) => (
                <React.Fragment key={i}>
                  {i > 0 && <br />}
                  {t}
                </React.Fragment>
              ))}
            </strong>
            <span>
              {item.desc.map((t, i) => (
                <React.Fragment key={i}>
                  {i > 0 && <br />}
                  {t}
                </React.Fragment>
              ))}
            </span>
          </div>
        </div>
      </div>

      <style>{`
        .infra-section {
          position: relative;
          background: #071936;
          color: #FFFFFF;
          overflow: hidden;
          padding: clamp(3rem, 8vw, 4rem) 0;
        }

        .infra-bg {
          position: absolute;
          inset: 0;
          background:
            linear-gradient(180deg, rgba(7, 25, 54, 0.92) 0%, rgba(7, 25, 54, 0.76) 55%, rgba(7, 25, 54, 0.62) 100%),
            url(/assets/infra_highway_night.jpg) center / cover no-repeat;
        }

        .infra-canvas {
          position: relative;
          width: min(100%, 1600px);
          margin: 0 auto;
          padding: 0 clamp(1.25rem, 4vw, 3.5rem);
          container-type: inline-size;
        }

        .infra-heading {
          font-family: var(--font-heading);
          font-weight: 900;
          font-size: clamp(1.6rem, 6.6vw, 3.5rem);
          line-height: 1.15;
          letter-spacing: 0;
          color: #FFFFFF;
          margin-bottom: 1rem;
        }

        .infra-subhead {
          font-weight: 400;
          font-size: clamp(0.9rem, 3.6vw, 1.15rem);
          line-height: 1.5;
          letter-spacing: 0.04em;
          color: #FFFFFF;
          margin-bottom: 2.5rem;
          max-width: 34em;
        }

        .infra-subhead br { display: none; }

        .infra-stage {
          position: relative;
          width: 100%;
          aspect-ratio: 852 / 549;
          container-type: inline-size;
          font-family: var(--font-body);
        }

        .infra-diagram {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
        }

        .infra-center {
          position: absolute;
          left: 48.9%;
          top: 53.9%;
          transform: translateX(-50%);
          text-align: center;
          font-weight: 700;
          font-size: 2.35cqw;
          line-height: 1.17;
          color: #8CD6F7;
        }

        .infra-label {
          position: absolute;
          left: 49.2%;
          bottom: 87.5%;
          transform: translateX(-50%);
          text-align: center;
          animation: infraLabelIn 0.5s ease 0.5s both;
          font-size: 2cqw;
          line-height: 1.17;
          font-weight: 400;
          color: #FFFFFF;
          white-space: nowrap;
        }

        .infra-label strong {
          display: block;
          font-weight: 500;
          font-size: 1.12em;
          line-height: 1.19;
          color: #8CD6F7;
        }

        .infra-label span { display: block; }
        @keyframes infraLabelIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @media (min-width: 900px) {
          .infra-section { padding: 0; }

          .infra-canvas {
            aspect-ratio: 1440 / 768;
            padding: 0;
          }

          .infra-heading {
            position: absolute;
            left: 10.42cqw;
            top: 3.5cqw;
            margin: 0;
            font-size: 4.17cqw;
            line-height: 1.17;
          }

          .infra-subhead {
            position: absolute;
            left: 10.42cqw;
            top: 15.1cqw;
            margin: 0;
            max-width: none;
            font-size: 1.39cqw;
            white-space: nowrap;
          }

          .infra-subhead br { display: inline; }

          .infra-stage {
            position: absolute;
            left: 38.4cqw;
            top: 12.43cqw;
            width: 59.17cqw;
          }
        }

        @media (max-width: 899px) {
          .infra-stage {
            width: auto;
            margin: 14cqw calc(-1 * clamp(1.25rem, 4vw, 3.5rem)) 0;
          }
          .infra-label { font-size: 3.2cqw; }
          .infra-center { font-size: 2.6cqw; }
        }
      `}</style>
    </section>
  )
}
