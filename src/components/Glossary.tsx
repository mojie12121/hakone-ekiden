import { useState } from 'react'
import SectionHeading from './SectionHeading'
import type { GlossaryCategory } from '../data/race'
import { useContent } from '../i18n/useContent'

type Category = 'all' | GlossaryCategory

export default function Glossary() {
  const { ui, glossary } = useContent()
  const [category, setCategory] = useState<Category>('all')

  const filters: { key: Category; label: string }[] = [
    { key: 'all', label: ui.glossary.all },
    ...ui.glossary.filters.map((item) => ({ key: item.key as Category, label: item.label })),
  ]

  const items = category === 'all' ? glossary : glossary.filter((item) => item.category === category)
  const catLabel = (key: GlossaryCategory) =>
    filters.find((filter) => filter.key === key)?.label ?? key

  return (
    <section className="sec" id="glossary">
      <SectionHeading title={ui.glossary.heading} en="GLOSSARY" />

      <p className="lead">{ui.glossary.lead}</p>

      <div className="chips" role="group" aria-label={ui.glossary.heading}>
        {filters.map((filter) => (
          <button
            key={filter.key}
            type="button"
            className={`chip ${category === filter.key ? 'is-active' : ''}`}
            onClick={() => setCategory(filter.key)}
            aria-pressed={category === filter.key}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <table className="table table--glossary">
        <thead>
          <tr>
            <th scope="col" className="cell-term">
              {ui.glossary.th[0]}
            </th>
            <th scope="col">{ui.glossary.th[1]}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.term}>
              <th scope="row" className="cell-term">
                {item.term}
                {item.reading && <span className="reading">（{item.reading}）</span>}
                <span className="cat">{catLabel(item.category)}</span>
              </th>
              <td>{item.body}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
