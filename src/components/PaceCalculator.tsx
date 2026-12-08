import { useMemo, useState } from 'react'
import SectionHeading from './SectionHeading'
import { OUTBOUND_DISTANCE, RETURN_DISTANCE, TOTAL_DISTANCE } from '../data/race'
import { clockToSeconds, fmtPace, fmtTime } from '../lib/format'
import { useContent } from '../i18n/useContent'

const PRESET_SECONDS = [10 * 3600 + 40 * 60, 11 * 3600, 11 * 3600 + 20 * 60, 12 * 3600]
const MIN = 8 * 3600
const MAX = 13 * 3600

export default function PaceCalculator() {
  const { ui, sections } = useContent()
  const [total, setTotal] = useState(11 * 3600)

  const parSum = useMemo(() => sections.reduce((sum, s) => sum + s.parSeconds, 0), [sections])

  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60

  const setPart = (part: 'h' | 'm' | 's', value: number) => {
    const next = { h, m, s, [part]: Number.isFinite(value) ? value : 0 }
    next.h = Math.min(14, Math.max(0, next.h))
    next.m = Math.min(59, Math.max(0, next.m))
    next.s = Math.min(59, Math.max(0, next.s))
    setTotal(clockToSeconds(next.h, next.m, next.s))
  }

  const rows = useMemo(() => {
    const factor = total / parSum
    let cumulative = 0
    return sections.map((section) => {
      const split = section.parSeconds * factor
      cumulative += split
      return { section, split, cumulative }
    })
  }, [total, sections, parSum])

  const outbound = rows.slice(0, 5).reduce((sum, r) => sum + r.split, 0)
  const ret = rows.slice(5).reduce((sum, r) => sum + r.split, 0)
  const valid = total >= MIN && total <= MAX

  return (
    <section className="sec" id="pace">
      <SectionHeading title={ui.pace.heading} en="PACE CALCULATOR" />

      <p className="lead">{ui.pace.lead}</p>

      <div className="pace">
        <div className="pace__col">
          <div className="box pace__input">
            <div className="box__head">
              <h2>{ui.pace.inputHead}</h2>
            </div>
            <div className="box__body">
              <p className="form-label">
                {ui.pace.totalLabel}
                <span className="form-label__small">{ui.pace.totalUnit}</span>
              </p>
              <div className="time-input">
                <input
                  type="number"
                  min={8}
                  max={13}
                  value={h}
                  onChange={(e) => setPart('h', e.target.valueAsNumber)}
                  aria-label={ui.pace.units[0]}
                />
                <span>{ui.pace.units[0]}</span>
                <input
                  type="number"
                  min={0}
                  max={59}
                  value={m}
                  onChange={(e) => setPart('m', e.target.valueAsNumber)}
                  aria-label={ui.pace.units[1]}
                />
                <span>{ui.pace.units[1]}</span>
                <input
                  type="number"
                  min={0}
                  max={59}
                  value={s}
                  onChange={(e) => setPart('s', e.target.valueAsNumber)}
                  aria-label={ui.pace.units[2]}
                />
                <span>{ui.pace.units[2]}</span>
              </div>

              <input
                className="range"
                type="range"
                min={MIN}
                max={MAX}
                step={10}
                value={Math.min(MAX, Math.max(MIN, total))}
                onChange={(e) => setTotal(e.target.valueAsNumber)}
                aria-label={ui.pace.totalLabel}
              />

              <p className="form-label">{ui.pace.presetLabel}</p>
              <div className="chips">
                {PRESET_SECONDS.map((seconds, i) => (
                  <button
                    key={seconds}
                    type="button"
                    className={`chip ${total === seconds ? 'is-active' : ''}`}
                    onClick={() => setTotal(seconds)}
                  >
                    {ui.pace.presets[i]}
                    <small>{fmtTime(seconds)}</small>
                  </button>
                ))}
              </div>

              <p className={`note ${valid ? '' : 'is-warn'}`}>
                {valid ? ui.pace.hint : ui.pace.hintRange(fmtTime(MIN), fmtTime(MAX))}
              </p>

              <dl className="pace__avg">
                <dt>{ui.pace.avg}</dt>
                <dd>{fmtPace(total, TOTAL_DISTANCE)}</dd>
              </dl>
            </div>
          </div>

          <div className="box pace__tips">
            <div className="box__head">
              <h2>{ui.pace.tipsHead}</h2>
            </div>
            <div className="box__body">
              {ui.pace.tips.map((tip) => (
                <p key={tip.slice(0, 10)}>{tip}</p>
              ))}
            </div>
          </div>
        </div>

        <div className="box pace__result">
          <div className="box__head">
            <h2>{ui.pace.resultHead}</h2>
            <span className="box__head-note">{ui.pace.resultNote(fmtTime(outbound + ret))}</span>
          </div>
          <div className="box__body">
            <table className="table table--summary">
              <thead>
                <tr>
                  {ui.pace.summaryTh.map((label) => (
                    <th scope="col" key={label}>
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{fmtTime(outbound + ret)}</td>
                  <td>{fmtTime(outbound)}</td>
                  <td>{fmtTime(ret)}</td>
                </tr>
                <tr className="row-sub">
                  <td>{TOTAL_DISTANCE.toFixed(1)} km</td>
                  <td>{OUTBOUND_DISTANCE} km</td>
                  <td>{RETURN_DISTANCE} km</td>
                </tr>
              </tbody>
            </table>

            <div className="table-scroll">
              <table className="table table--splits">
                <caption>{ui.pace.splitsCaption}</caption>
                <thead>
                  <tr>
                    {ui.pace.splitsTh.map((label) => (
                      <th scope="col" key={label}>
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ section, split, cumulative }) => (
                    <tr
                      key={section.id}
                      className={section.id === 5 || section.id === 6 ? 'is-hill' : undefined}
                    >
                      <th scope="row">
                        {ui.secName(section.id)}
                        <span className="cell-day">{ui.day(section.day)}</span>
                      </th>
                      <td className="cell-num">{section.distance.toFixed(1)}</td>
                      <td className="cell-num">{fmtTime(split)}</td>
                      <td className="cell-num">{fmtPace(split, section.distance)}</td>
                      <td className="cell-num">{fmtTime(cumulative)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th scope="row">{ui.pace.total}</th>
                    <td className="cell-num">{TOTAL_DISTANCE.toFixed(1)}</td>
                    <td className="cell-num">{fmtTime(outbound + ret)}</td>
                    <td className="cell-num">{fmtPace(total, TOTAL_DISTANCE)}</td>
                    <td className="cell-num">{fmtTime(outbound + ret)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <p className="note">{ui.pace.note}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
