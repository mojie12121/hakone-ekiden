import SectionHeading from './SectionHeading'
import { useContent } from '../i18n/useContent'

export default function About() {
  const { ui, facts } = useContent()

  return (
    <section className="sec" id="about">
      <SectionHeading title={ui.about.heading} en="OVERVIEW" />

      <p className="lead">{ui.about.lead}</p>

      <div className="about-grid">
        <div className="about-text">
          <h3 className="sub-title">{ui.about.subTitle}</h3>
          {ui.about.body.map((paragraph) => (
            <p key={paragraph.slice(0, 12)}>{paragraph}</p>
          ))}
        </div>

        <div className="box about-facts">
          <div className="box__head">
            <h2>{ui.about.factsHead}</h2>
          </div>
          <table className="table table--kv">
            <tbody>
              {facts.map((fact) => (
                <tr key={fact.label}>
                  <th scope="row">{fact.label}</th>
                  <td>{fact.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <h3 className="sub-title">{ui.about.pointsHead}</h3>
      <div className="points">
        {ui.about.points.map((point) => (
          <article className="point" key={point.no}>
            <h4>
              <span className="point__no">{point.no}</span>
              {point.title}
            </h4>
            <p className="point__meta">{point.meta}</p>
            <p className="point__body">{point.body}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
