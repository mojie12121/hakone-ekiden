import { nextEdition } from '../lib/format'
import { SITE_UPDATED_AT, SITE_UPDATES } from '../data/updates'
import { useContent } from '../i18n/useContent'

export default function Hero() {
  const { ui, lang } = useContent()
  const { edition, year, days, phase } = nextEdition()
  const weekday = new Date(year, 0, 2).toLocaleDateString(lang === 'ja' ? 'ja-JP' : 'zh-CN', {
    weekday: 'short',
  })

  return (
    <section className="hero" id="top">
      <div className="banner">
        <svg className="banner__art" viewBox="0 0 600 160" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 160 L110 60 L200 120 L300 40 L390 115 L470 70 L600 160 Z" fill="#ffffff" opacity="0.06" />
          <path d="M0 160 L70 115 L160 145 L250 105 L350 150 L450 118 L540 145 L600 125 L600 160 Z" fill="#ffffff" opacity="0.05" />
        </svg>

        <div className="banner__inner">
          <div className="banner__main">
            <p className="banner__kicker">{ui.hero.kicker}</p>
            <h1 className="banner__title">{ui.hero.title}</h1>
            <p className="banner__lead">{ui.hero.lead}</p>
            <p className="banner__actions">
              <a href="#course">{ui.hero.ctaCourse} ≫</a>
              <a href="#pace">{ui.hero.ctaPace} ≫</a>
            </p>
          </div>

          <div className="banner__aside">
            <p className="banner__edition">{ui.edition(edition)}</p>
            <p className="banner__date">{ui.dateRange(year, weekday)}</p>
            <p className={`banner__count${phase === 'during' ? ' is-live' : ''}`}>
              {phase === 'during' ? (
                <b>{ui.raceInProgress}</b>
              ) : (
                <>
                  <b>{days}</b>
                  <span>{ui.daysUnit}</span>
                </>
              )}
            </p>
            <p className="banner__count-label">
              {phase === 'during' ? ui.hero.countLabelDuring : ui.hero.countLabel}
            </p>
            <ul className="banner__stats">
              {ui.hero.stats.map((stat) => (
                <li key={stat.label}>
                  <b>
                    {stat.value}
                    <small>{stat.unit}</small>
                  </b>
                  <span>{stat.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="topics">
        <div className="box__head">
          <h2>{ui.hero.topicsHead}</h2>
          <span className="box__head-note">{ui.hero.updated(SITE_UPDATED_AT)}</span>
        </div>
        <ul className="topics__list">
          {SITE_UPDATES.map((topic, i) => (
            <li key={topic.date}>
              <span className="topics__date">{topic.date}</span>
              <span className={`badge-new ${topic.isNew ? '' : 'is-hidden'}`}>NEW</span>
              <a href={topic.href}>{ui.hero.topics[i]}</a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
