import { muscleLevels, type Region } from '../utils/muscles'

/*
 * A simple front/back mannequin. Shapes are drawn for the figure's left half
 * and mirrored; centre pieces (head, abs, traps…) are drawn once.
 * Each figure is 100 × 210 units.
 */
type Shape = { d: string; region?: Region; mirror?: boolean }

const ellipse = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx},${cy}a${rx},${ry} 0 1,0 ${rx * 2},0a${rx},${ry} 0 1,0 ${-rx * 2},0Z`

const head = ellipse(50, 15, 9.5, 10.5)
const neck = 'M45.5,23h9v8h-9Z'
const hand = ellipse(22.5, 93, 3.6, 5)
const knee = ellipse(42.5, 151, 4.4, 4)
const foot = ellipse(42.5, 197, 5, 3.2)
const delt = ellipse(30, 39, 7, 7.5)
const upperArm = ellipse(27.5, 54, 5, 10)
const forearm = 'M21,66 C19,74 19.5,82 21.5,88 L25.5,88 C28,81 29,73 28.5,66 Z'

const FRONT: Shape[] = [
  { d: head },
  { d: neck },
  { d: 'M45,29 L39.5,31 L33,34 L45.5,33.5 Z', region: 'traps', mirror: true },
  { d: delt, region: 'delts', mirror: true },
  { d: 'M37,34 C43,32 49,33 49.6,35 L49.6,50 C45,54 39,53 35.6,48 C34,43 34.5,37 37,34 Z', region: 'chest', mirror: true },
  { d: upperArm, region: 'biceps', mirror: true },
  { d: forearm, region: 'forearms', mirror: true },
  { d: hand, mirror: true },
  { d: 'M35.6,50.5 C37,58 38,72 40.5,88 L43,88 L43,55 C40,54.5 37.5,53 35.6,50.5 Z', region: 'obliques', mirror: true },
  { d: 'M44,55h12a3.5,3.5 0 0 1 3.5,3.5v26a3.5,3.5 0 0 1 -3.5,3.5h-12a3.5,3.5 0 0 1 -3.5,-3.5v-26a3.5,3.5 0 0 1 3.5,-3.5Z', region: 'abs' },
  { d: 'M39,89 L61,89 L59.5,102 L50,106.5 L40.5,102 Z' },
  { d: 'M38.6,96 C35,108 35,130 39,147 L46,147 C48,130 48.4,111 47.3,100 Z', region: 'quads', mirror: true },
  { d: 'M47.4,101 C49,109 49.7,121 49.7,133 L47.4,135 C47.8,121 47.4,111 46.2,103 Z', region: 'adductors', mirror: true },
  { d: knee, mirror: true },
  { d: 'M38.6,155 C36.6,165 37.6,180 40.6,191 L45,191 C47,179 47,165 46,155 Z', region: 'calves', mirror: true },
  { d: foot, mirror: true },
]

const BACK: Shape[] = [
  { d: head },
  { d: neck },
  { d: delt, region: 'delts', mirror: true },
  { d: 'M43.5,39 L37,41.5 L37.5,50 L46,57 L49.6,57 Z', region: 'upperBack', mirror: true },
  { d: 'M36,47 C33,57 35,70 42.5,82 L49.6,78 L49.6,60 L38.5,51.5 Z', region: 'lats', mirror: true },
  { d: 'M50,24 L41,31 L33,34.5 L44,38 L50,57 L56,38 L67,34.5 L59,31 Z', region: 'traps' },
  { d: 'M44.5,74h11a3,3 0 0 1 3,3v11a3,3 0 0 1 -3,3h-11a3,3 0 0 1 -3,-3v-11a3,3 0 0 1 3,-3Z', region: 'lowerBack' },
  { d: upperArm, region: 'triceps', mirror: true },
  { d: forearm, region: 'forearms', mirror: true },
  { d: hand, mirror: true },
  { d: 'M39,91 C36,97 37,106.5 42,108.5 C46,109.5 49.6,106 49.6,100 L49.6,91 Z', region: 'glutes', mirror: true },
  { d: 'M38.6,110 C36,121 36.5,136 40,148 L46.5,148 C48.5,134 49,121 48,111 Z', region: 'hamstrings', mirror: true },
  { d: knee, mirror: true },
  { d: 'M38,155 C35,163 36,175 40,184 L45.5,184 C48,174 48,163 46.5,155 Z', region: 'calves', mirror: true },
  { d: 'M40.5,184h4.5v8h-4.5Z', mirror: true },
  { d: foot, mirror: true },
]

const MIRROR = 'translate(100,0) scale(-1,1)'

function Figure({ shapes, levels, x, label }: { shapes: Shape[]; levels: Map<Region, 1 | 2>; x: number; label: string }) {
  const fill = (region?: Region) => {
    const level = region ? levels.get(region) : undefined
    return level === 2 ? 'body-main' : level === 1 ? 'body-also' : 'body-base'
  }
  return (
    <g transform={`translate(${x},0)`}>
      {shapes.map((s, i) => (
        <g key={i}>
          <path d={s.d} className={fill(s.region)} />
          {s.mirror && <path d={s.d} className={fill(s.region)} transform={MIRROR} />}
        </g>
      ))}
      <text x={50} y={214} textAnchor="middle" className="body-label">
        {label}
      </text>
    </g>
  )
}

/** Front and back of a body with the trained muscles highlighted. */
export default function BodyMap({ primary, secondary }: { primary: string[]; secondary: string[] }) {
  const levels = muscleLevels(primary, secondary)
  const main = [...levels].filter(([, l]) => l === 2).map(([r]) => r)
  return (
    <div className="body-map">
      <svg viewBox="0 0 210 218" role="img" aria-label={`Muscles worked: ${main.join(', ') || 'none'}`}>
        <Figure shapes={FRONT} levels={levels} x={0} label="Front" />
        <Figure shapes={BACK} levels={levels} x={110} label="Back" />
      </svg>
      <div className="body-legend" aria-hidden>
        <span>
          <i className="swatch body-main" /> Main muscles
        </span>
        <span>
          <i className="swatch body-also" /> Also worked
        </span>
      </div>
    </div>
  )
}
