import SectionHeading from './SectionHeading'
import { useContent } from '../i18n/useContent'

export default function History() {
  const { ui, history } = useContent()

  return (
    <section className="sec" id="history">
      <SectionHeading title={ui.history.heading} en="HISTORY" />

      <p className="lead">{ui.history.lead}</p>

      <table className="table table--history">
        <caption>{ui.history.caption}</caption>
        <thead>
          <tr>
            <th scope="col" className="cell-date">
              {ui.history.th[0]}
            </th>
            <th scope="col">{ui.history.th[1]}</th>
          </tr>
        </thead>
        <tbody>
          {history.map((item) => (
            <tr key={item.year}>
              <th scope="row" className="cell-date">
                {item.year}
              </th>
              <td>
                <strong>{item.title}</strong>
                <br />
                {item.body}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="note">{ui.history.note}</p>
    </section>
  )
}
