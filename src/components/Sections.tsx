import SectionHeading from './SectionHeading'
import { useContent } from '../i18n/useContent'

type Props = {
  onSelect: (id: number) => void
}

export default function Sections({ onSelect }: Props) {
  const { ui, sections } = useContent()
  const th = ui.sections.th

  return (
    <section className="sec" id="sections">
      <SectionHeading title={ui.sections.heading} en="SECTION LIST" />

      <p className="lead">{ui.sections.lead}</p>

      <div className="table-scroll">
        <table className="table table--sections">
          <caption>{ui.sections.caption}</caption>
          <thead>
            <tr>
              <th scope="col">{th[0]}</th>
              <th scope="col">{th[1]}</th>
              <th scope="col">{th[2]}</th>
              <th scope="col">{th[3]}</th>
              <th scope="col" className="cell-link">
                {th[4]}
              </th>
            </tr>
          </thead>
          <tbody>
            {sections.map((section) => (
              <tr key={section.id}>
                <th scope="row" className="cell-sec">
                  <span className={`day-mark ${section.day === '往路' ? 'is-out' : 'is-ret'}`}>
                    {ui.day(section.day)}
                  </span>
                  {section.name}
                </th>
                <td className="cell-num">{section.distance.toFixed(1)} km</td>
                <td className="cell-num">
                  <span className="diff" aria-label={ui.difficultyAria(section.difficulty)}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <i key={n} className={n <= section.difficulty ? 'is-on' : undefined} aria-hidden="true" />
                    ))}
                  </span>
                </td>
                <td>{section.tagline}</td>
                <td className="cell-link">
                  <button type="button" className="btn-link" onClick={() => onSelect(section.id)}>
                    {ui.sections.link} ≫
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="note">
        <span className="sp-only">
          {ui.sections.spOnly}
          <br />
        </span>
        {ui.sections.note}
      </p>
    </section>
  )
}
