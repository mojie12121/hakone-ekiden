import SectionHeading from './SectionHeading'
import { useContent } from '../i18n/useContent'

export default function Faq() {
  const { ui, faq } = useContent()

  return (
    <section className="sec" id="faq">
      <SectionHeading title={ui.faq.heading} en="Q &amp; A" />

      <p className="lead">{ui.faq.lead}</p>

      <div className="qa">
        {faq.map((item) => (
          <details className="qa__item" key={item.q}>
            <summary>
              <span className="qa__mark qa__mark--q">Q</span>
              <span className="qa__text">{item.q}</span>
              <span className="qa__toggle" aria-hidden="true" />
            </summary>
            <div className="qa__answer">
              <span className="qa__mark qa__mark--a">A</span>
              <p>{item.a}</p>
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
