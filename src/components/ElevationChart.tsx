import { useEffect, useMemo, useRef, useState } from 'react'
import { TOTAL_DISTANCE, type CourseSection } from '../data/race'
import { useContent } from '../i18n/useContent'

const TOP = 26
const BOTTOM = 34
const MAX_EL = 900
const PAD_X = 6

type Props = {
  sections: CourseSection[]
  selected: number | null
  onSelect?: (id: number) => void
}

export default function ElevationChart({ sections, selected, onSelect }: Props) {
  const { ui } = useContent()
  const wrapRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(1000)
  const [hovered, setHovered] = useState<number | null>(null)
  const active = hovered ?? selected

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const measure = () => {
      const next = el.clientWidth
      if (next > 0) setWidth(next)
    }
    measure()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure)
      return () => window.removeEventListener('resize', measure)
    }
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const geom = useMemo(() => {
    const offsets = sections.map((_, i) =>
      sections.slice(0, i).reduce((sum, s) => sum + s.distance, 0),
    )
    const W = Math.max(280, Math.round(width))
    const H = Math.round(Math.min(300, Math.max(176, W * 0.3)))
    const toX = (km: number) => PAD_X + (km / TOTAL_DISTANCE) * (W - PAD_X * 2)
    const toY = (m: number) => H - BOTTOM - (m / MAX_EL) * (H - TOP - BOTTOM)

    const points = sections.flatMap((section, i) =>
      section.profile.map(([km, el]) => [offsets[i] + km, el] as [number, number]),
    )
    const line = points
      .map(([km, el], i) => `${i === 0 ? 'M' : 'L'}${toX(km).toFixed(1)},${toY(el).toFixed(1)}`)
      .join(' ')
    const area = `${line} L${toX(TOTAL_DISTANCE).toFixed(1)},${H - BOTTOM} L${toX(0).toFixed(1)},${H - BOTTOM} Z`

    return {
      W,
      H,
      offsets,
      toX,
      toY,
      line,
      area,
      ticks: H >= 230 ? [200, 400, 600, 800] : [400, 800],
      showWatermark: W >= 430,
    }
  }, [width, sections])

  const { W, H, offsets, toX, toY, line, area, ticks, showWatermark } = geom

  return (
    <div className="elev-wrap" ref={wrapRef}>
      <svg
        className="elev"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={ui.chart.aria}
      >
        <defs>
          <linearGradient id="elev-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0d3f6e" stopOpacity="0.3" />
            <stop offset="55%" stopColor="#0d3f6e" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#0d3f6e" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="elev-stroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#1a5b92" />
            <stop offset="48%" stopColor="#0a3358" />
            <stop offset="100%" stopColor="#1a5b92" />
          </linearGradient>
        </defs>

        {ticks.map((m) => (
          <g key={m}>
            <line
              x1={PAD_X}
              x2={W - PAD_X}
              y1={toY(m)}
              y2={toY(m)}
              stroke="#d6e0e9"
              strokeWidth="1"
              strokeDasharray="2 6"
            />
            <text x={W - PAD_X} y={toY(m) - 5} textAnchor="end" className="elev__tick">
              {m}m
            </text>
          </g>
        ))}
        <line
          x1={PAD_X}
          x2={W - PAD_X}
          y1={H - BOTTOM}
          y2={H - BOTTOM}
          stroke="#b9c8d6"
          strokeWidth="1"
        />

        {showWatermark && (
          <>
            <text x={toX(53.75)} y={toY(430)} textAnchor="middle" className="elev__watermark">
              {ui.course.dayLabels['往路']}
            </text>
            <text x={toX(163.3)} y={toY(430)} textAnchor="middle" className="elev__watermark">
              {ui.course.dayLabels['復路']}
            </text>
          </>
        )}

        <path d={area} fill="url(#elev-fill)" />
        <path
          d={line}
          fill="none"
          stroke="url(#elev-stroke)"
          strokeWidth="2.4"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {sections.map((section, i) => {
          const x1 = toX(offsets[i])
          const x2 = toX(offsets[i] + section.distance)
          const isActive = active === section.id
          return (
            <g key={section.id}>
              {isActive && (
                <rect
                  x={x1}
                  y={TOP - 6}
                  width={x2 - x1}
                  height={H - BOTTOM - TOP + 6}
                  fill="#0d3f6e"
                  opacity="0.07"
                  rx="2"
                />
              )}
              <rect
                x={x1}
                y={0}
                width={x2 - x1}
                height={H}
                fill="transparent"
                className={onSelect ? 'elev__hit' : undefined}
                onMouseEnter={() => setHovered(section.id)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => onSelect?.(section.id)}
              >
                <title>
                  {ui.chart.tooltip(
                    section.name,
                    `${section.distance.toFixed(1)}km`,
                    section.from,
                    section.to,
                  )}
                </title>
              </rect>
              <line
                x1={x1}
                x2={x1}
                y1={TOP - 10}
                y2={H - BOTTOM}
                stroke="#dbe3ea"
                strokeWidth="1"
                strokeDasharray="1 4"
              />
            </g>
          )
        })}

        <line
          x1={toX(107.5)}
          x2={toX(107.5)}
          y1={toY(874)}
          y2={H - BOTTOM}
          stroke="#c0141c"
          strokeWidth="1"
          strokeDasharray="4 4"
          opacity="0.6"
        />
        <circle cx={toX(107.5)} cy={toY(874)} r="3.5" fill="#c0141c" />
        <text x={toX(107.5)} y={toY(874) - 12} textAnchor="middle" className="elev__peak">
          {ui.course.peak}
        </text>

        {sections.map((section, i) => {
          const mid = offsets[i] + section.distance / 2
          return (
            <text
              key={section.id}
              x={toX(mid)}
              y={H - 12}
              textAnchor="middle"
              className={`elev__num ${selected === section.id ? 'is-active' : ''}`}
            >
              {section.id}
            </text>
          )
        })}
      </svg>
    </div>
  )
}

/** 選択区間だけを描く小さなプロファイル */
export function SectionProfile({ id, sections }: { id: number; sections: CourseSection[] }) {
  const section = sections.find((s) => s.id === id) ?? sections[0]
  const w = 320
  const h = 96
  const minEl = Math.min(...section.profile.map((p) => p[1]))
  const maxEl = Math.max(...section.profile.map((p) => p[1]))
  const span = Math.max(maxEl - minEl, 40)
  const x = (km: number) => (km / section.distance) * (w - 12) + 6
  const y = (el: number) => h - 12 - ((el - minEl) / span) * (h - 30)
  const line = section.profile
    .map(([km, el], i) => `${i === 0 ? 'M' : 'L'}${x(km).toFixed(1)},${y(el).toFixed(1)}`)
    .join(' ')
  const area = `${line} L${x(section.distance).toFixed(1)},${h - 6} L6,${h - 6} Z`

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="spark" aria-hidden="true">
      <path d={area} fill="#0d3f6e" opacity="0.09" />
      <path d={line} fill="none" stroke="#0d3f6e" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
      <text x={6} y={h - 40} className="spark__label">
        {Math.round(maxEl)}m
      </text>
      <text x={6} y={h - 2} className="spark__label">
        {Math.round(minEl)}m
      </text>
    </svg>
  )
}
