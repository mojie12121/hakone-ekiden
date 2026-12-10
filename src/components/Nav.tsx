import { useEffect, useRef, useState } from 'react'
import { nextEdition } from '../lib/format'
import { useContent } from '../i18n/useContent'
import { LANGS } from '../i18n/LanguageContext'

export default function Nav() {
  const { ui, lang, setLang } = useContent()
  const [active, setActive] = useState('about')
  const navRef = useRef<HTMLDivElement>(null)
  const { edition, year, days, phase } = nextEdition()
  const weekday = new Date(year, 0, 2).toLocaleDateString(lang === 'ja' ? 'ja-JP' : 'zh-CN', {
    weekday: 'short',
  })
  const countLabel = phase === 'during' ? ui.raceInProgress : ui.daysUntil(days)

  const links = [
    { id: 'about', label: ui.nav.about },
    { id: 'course', label: ui.nav.course },
    { id: 'sections', label: ui.nav.sections },
    { id: 'pace', label: ui.nav.pace },
    { id: 'teams', label: ui.nav.teams },
    { id: 'entry', label: ui.nav.entry },
    { id: 'glossary', label: ui.nav.glossary },
    { id: 'history', label: ui.nav.history },
    { id: 'history-teams', label: ui.nav.historyTeams },
    { id: 'faq', label: ui.nav.faq },
  ]

  useEffect(() => {
    const onScroll = () => {
      let current = ''
      for (const link of links) {
        const el = document.getElementById(link.id)
        if (el && el.getBoundingClientRect().top <= 120) current = link.id
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
    // リンクは言語ごとにラベルが変わるが id は固定なので、依存は不要
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // モバイルで現在のセクションが隠れないよう、ナビを横スクロールして中央に寄せる
  useEffect(() => {
    const nav = navRef.current
    if (!nav || nav.scrollWidth <= nav.clientWidth + 1) return
    const current = nav.querySelector<HTMLAnchorElement>('a.is-active')
    if (!current) return
    const navRect = nav.getBoundingClientRect()
    const itemRect = current.getBoundingClientRect()
    nav.scrollTo({
      left: nav.scrollLeft + itemRect.left - navRect.left - nav.clientWidth / 2 + itemRect.width / 2,
      behavior: 'auto',
    })
  }, [active])

  return (
    <>
      <header className="site-header">
        <div className="utility">
          <div className="container utility__inner">
            <span className="utility__left">{ui.utility.tagline}</span>

            <div className="utility__right">
              <nav className="utility__nav" aria-label="Sub menu">
                <a href="#top">{ui.utility.home}</a>
                <span>|</span>
                <a href="#sections">{ui.utility.sitemap}</a>
                <span>|</span>
                <a href="#faq">{ui.utility.contact}</a>
              </nav>

              <div className="utility__lang" role="group" aria-label={ui.utility.language}>
                <span className="utility__lang-label">{ui.utility.language}</span>
                {LANGS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    lang={item.htmlLang}
                    className={lang === item.id ? 'is-active' : undefined}
                    onClick={() => setLang(item.id)}
                    aria-pressed={lang === item.id}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="container header__inner">
          <a className="logo" href="#top">
            <svg className="logo__mark" viewBox="0 0 48 48" aria-hidden="true">
              <rect x="0.5" y="0.5" width="47" height="47" fill="#0d3f6e" stroke="#0a3358" />
              <circle cx="33" cy="15" r="5.5" fill="#c0141c" />
              <path d="M4 37 L18 18 L27 31 L32 25 L44 37 Z" fill="#fff" />
              <rect x="0.5" y="37.5" width="47" height="3.5" fill="#c0141c" />
            </svg>
            <span className="logo__text">
              <small>{ui.logo.small}</small>
              <strong>{ui.logo.strong}</strong>
            </span>
          </a>

          <a className="header__event" href="#about">
            <span className="header__event-label">{ui.edition(edition)}</span>
            <span className="header__event-date">{ui.dateRange(year, weekday)}</span>
            <span className={`header__event-count${phase === 'during' ? ' is-live' : ''}`}>
              {countLabel}
            </span>
          </a>
        </div>
      </header>

      <nav className="global-nav" aria-label="Global navigation">
        <div className="container global-nav__inner" ref={navRef}>
          {links.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className={active === link.id ? 'is-active' : undefined}
            >
              {link.label}
            </a>
          ))}
        </div>
      </nav>
    </>
  )
}
