import SectionHeading from './SectionHeading'
import { useContent } from '../i18n/useContent'

export default function Teams() {
  const { ui, slots, flow } = useContent()
  const line = ui.teams.totalLine

  return (
    <section className="sec" id="teams">
      <SectionHeading title={ui.teams.heading} en="ENTRY" />

      <p className="lead">{ui.teams.lead}</p>

      <div className="slots">
        {slots.map((slot) => (
          <article className={`slot slot--${slot.tone}`} key={slot.title}>
            <p className="slot__num">
              {slot.count}
              <small>{slot.unit === 'team' ? ui.teams.teamUnit : ui.teams.slotUnit}</small>
            </p>
            <h3>{slot.title}</h3>
            {slot.reading && <p className="slot__reading">{slot.reading}</p>}
            <p className="slot__body">{slot.body}</p>
          </article>
        ))}
      </div>

      <p className="slots__total">
        {line.a} 10 ＋ {line.b} 10 ＋ {line.c} 1 {line.eq} <b>21</b> {line.unit}
      </p>

      <table className="table">
        <caption>{ui.teams.caption}</caption>
        <thead>
          <tr>
            <th scope="col" className="cell-date">
              {ui.teams.th[0]}
            </th>
            <th scope="col">{ui.teams.th[1]}</th>
          </tr>
        </thead>
        <tbody>
          {flow.map((item) => (
            <tr key={item.step}>
              <th scope="row" className="cell-date">
                {item.step}
              </th>
              <td>
                <strong>{item.title}</strong>　{item.body}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
