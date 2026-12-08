import { useContent } from '../i18n/useContent'

type Props = {
  selected: number
  onSelect: (id: number) => void
}

const PICK_HREFS = ['#pace', '#entry', '#glossary', '#faq']

export default function Sidebar({ selected, onSelect }: Props) {
  const { ui, sections } = useContent()

  return (
    <aside className="side">
      <div className="box">
        <div className="box__head">
          <h2>{ui.side.navHead}</h2>
        </div>
        <ul className="side-nav">
          {sections.map((section) => (
            <li key={section.id}>
              <button
                type="button"
                className={selected === section.id ? 'is-active' : undefined}
                onClick={() => onSelect(section.id)}
              >
                <span className="side-nav__name">
                  {ui.secName(section.id)}　{section.to}
                </span>
                <span className="side-nav__dist">{section.distance.toFixed(1)}km</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="box">
        <div className="box__head">
          <h2>{ui.side.picksHead}</h2>
        </div>
        <ul className="side-links">
          {ui.side.picks.map((label, i) => (
            <li key={label}>
              <a href={PICK_HREFS[i]}>{label}</a>
            </li>
          ))}
        </ul>
      </div>

      <div className="box box--note">
        <div className="box__head">
          <h2>{ui.side.noteHead}</h2>
        </div>
        <p>{ui.side.note}</p>
      </div>
    </aside>
  )
}
