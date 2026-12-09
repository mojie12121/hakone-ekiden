import { useEffect, useState } from 'react'
import Nav from './components/Nav'
import Hero from './components/Hero'
import About from './components/About'
import Course from './components/Course'
import Sections from './components/Sections'
import PaceCalculator from './components/PaceCalculator'
import Teams from './components/Teams'
import Entry from './components/Entry'
import Glossary from './components/Glossary'
import History from './components/History'
import HistoryTeams from './components/HistoryTeams'
import Faq from './components/Faq'
import Sidebar from './components/Sidebar'
import Footer from './components/Footer'
import PageTop from './components/PageTop'
import PlayerProfile, { type PlayerTarget } from './components/PlayerProfile'
import { useContent } from './i18n/useContent'
import './App.css'

export default function App() {
  const { ui, lang } = useContent()
  const [selected, setSelected] = useState(5)
  const [player, setPlayer] = useState<PlayerTarget | null>(null)

  useEffect(() => {
    document.documentElement.lang = lang === 'ja' ? 'ja' : 'zh-CN'
    document.title = ui.title
    const meta = document.querySelector('meta[name="description"]')
    if (meta) meta.setAttribute('content', ui.description)
  }, [lang, ui])

  useEffect(() => {
    const openFromHash = () => {
      const match = window.location.hash.match(/^#player-(\d+)$/)
      if (!match) return
      setPlayer({
        rid: Number(match[1]),
        name: '',
        grade: '',
        university: '',
        edition: 0,
        section: null,
        time: '',
        rank: null,
      })
    }
    openFromHash()
    window.addEventListener('hashchange', openFromHash)
    return () => window.removeEventListener('hashchange', openFromHash)
  }, [])

  useEffect(() => {
    if (player?.rid) {
      history.replaceState(null, '', `#player-${player.rid}`)
    } else if (/^#player-/.test(window.location.hash)) {
      history.replaceState(null, '', window.location.pathname + window.location.search)
    }
  }, [player])

  const openSection = (id: number) => {
    setSelected(id)
    document.getElementById('course')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <Nav />

      <main>
        <div className="container page">
          <nav className="crumb" aria-label="Breadcrumb">
            <a href="#top">{ui.crumb[0]}</a>
            <span aria-hidden="true">＞</span>
            <a href="#about">{ui.crumb[1]}</a>
            <span aria-hidden="true">＞</span>
            <span>{ui.crumb[2]}</span>
          </nav>

          <Hero />

          <div className="layout">
            <div className="main-col">
              <About />
              <Course selected={selected} onSelect={setSelected} />
              <Sections onSelect={openSection} />
              <PaceCalculator />
              <Teams />
              <Entry onOpenPlayer={setPlayer} />
              <Glossary />
              <History />
              <HistoryTeams onOpenPlayer={setPlayer} />
              <Faq />
            </div>

            <Sidebar selected={selected} onSelect={openSection} />
          </div>
        </div>
      </main>

      <Footer />
      <PageTop />
      <PlayerProfile target={player} onClose={() => setPlayer(null)} />
    </>
  )
}
