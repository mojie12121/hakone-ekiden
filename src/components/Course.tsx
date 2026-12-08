import ElevationChart, { SectionProfile } from './ElevationChart'
import SectionHeading from './SectionHeading'
import { useContent } from '../i18n/useContent'

const DAYS = ['往路', '復路'] as const

type Props = {
  selected: number
  onSelect: (id: number) => void
}

function Difficulty({ level, label }: { level: number; label: string }) {
  return (
    <span className="diff" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <i key={n} className={n <= level ? 'is-on' : undefined} aria-hidden="true" />
      ))}
      <b>{level}/5</b>
    </span>
  )
}

export default function Course({ selected, onSelect }: Props) {
  const { ui, sections } = useContent()
  const current = sections.find((s) => s.id === selected) ?? sections[0]

  return (
    <section className="sec" id="course">
      <SectionHeading title={ui.course.heading} en="COURSE" />

      <p className="lead">{ui.course.lead}</p>

      <div className="box">
        <div className="box__head">
          <h2>{ui.course.figTitle}</h2>
          <span className="box__head-note is-hidden-sp">{ui.course.figNote}</span>
        </div>
        <div className="box__body box__body--fig">
          <ElevationChart sections={sections} selected={selected} onSelect={onSelect} />
          <p className="fig-caption">{ui.course.figCaption}</p>
        </div>
      </div>

      <div className="tabs">
        {DAYS.map((day) => (
          <div className="tabs__row" key={day}>
            <div className={`tabs__label ${day === '往路' ? 'is-out' : 'is-ret'}`}>
              {ui.course.dayLabels[day]}
              <small>{ui.course.dayDates[day]}</small>
            </div>
            {sections
              .filter((s) => s.day === day)
              .map((section) => (
                <button
                  key={section.id}
                  type="button"
                  className={`tab ${selected === section.id ? 'is-active' : ''}`}
                  onClick={() => onSelect(section.id)}
                  aria-pressed={selected === section.id}
                >
                  <span className="tab__name">{section.name}</span>
                  <span className="tab__dist">{section.distance.toFixed(1)}km</span>
                </button>
              ))}
          </div>
        ))}
      </div>

      <div className="box detail">
        <div className="box__head detail__head">
          <h2>
            <span className="detail__no">{current.id}</span>
            {current.name}　{current.from} → {current.to}
          </h2>
          <span className="detail__dist">{current.distance.toFixed(1)}km</span>
        </div>

        <div className="detail__grid">
          <div className="detail__main">
            <h3>{current.tagline}</h3>
            <p>{current.body}</p>
            <ul className="detail__keys">
              {current.keys.map((key) => (
                <li key={key}>{key}</li>
              ))}
            </ul>
          </div>

          <div className="detail__side">
            <SectionProfile id={current.id} sections={sections} />
            <table className="table table--kv">
              <tbody>
                <tr>
                  <th scope="row">{ui.course.labGain}</th>
                  <td>+{current.gain}m</td>
                </tr>
                <tr>
                  <th scope="row">{ui.course.labLoss}</th>
                  <td>−{current.loss}m</td>
                </tr>
                <tr>
                  <th scope="row">{ui.course.labDifficulty}</th>
                  <td>
                    <Difficulty level={current.difficulty} label={ui.difficultyAria(current.difficulty)} />
                  </td>
                </tr>
                <tr>
                  <th scope="row">{ui.course.labType}</th>
                  <td>{current.tags.join('・')}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  )
}
