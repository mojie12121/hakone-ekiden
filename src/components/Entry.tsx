import { useState } from 'react'
import SectionHeading from './SectionHeading'
import { ENTRY_META, ENTRY_TEAMS, type EntryTeam } from '../data/entries'
import type { PlayerTarget } from './PlayerProfile'
import { useContent } from '../i18n/useContent'

const CAT_CLASS: Record<EntryTeam['category'], string> = {
  seed: 'is-seed',
  qualifier: 'is-qual',
  union: 'is-union',
}

export default function Entry({ onOpenPlayer }: { onOpenPlayer: (target: PlayerTarget) => void }) {
  const { ui, lang } = useContent()
  const t = ui.entry
  const [selectedName, setSelectedName] = useState(ENTRY_TEAMS[0].name)

  const team = ENTRY_TEAMS.find((item) => item.name === selectedName) ?? ENTRY_TEAMS[0]
  const nameOf = (item: EntryTeam) => (lang === 'ja' ? item.name : item.nameZh)
  const isRaceRoster = team.rosterSource === 'race102'

  const selectTeam = (name: string) => {
    setSelectedName(name)
    document.getElementById('entry-roster')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section className="sec" id="entry">
      <SectionHeading title={t.heading} en="ENTRY LIST" />

      <p className="lead">{t.lead}</p>

      <div className="box">
        <div className="box__head">
          <h2>{t.teamsHead}</h2>
          <span className="box__head-note">
            {t.sourceHead}: 公式サイト
          </span>
        </div>
        <div className="table-scroll">
          <table className="table table--entry">
            <caption>{t.teamsCaption}</caption>
            <thead>
              <tr>
                <th scope="col" className="cell-cat">
                  {t.th[0]}
                </th>
                <th scope="col">{t.th[1]}</th>
                <th scope="col" className="cell-num">
                  {t.th[2]}
                </th>
                <th scope="col" className="cell-num">
                  {t.th[3]}
                </th>
                <th scope="col" className="cell-num">
                  {t.th[4]}
                </th>
                <th scope="col" className="cell-num">
                  {t.th[5]}
                </th>
              </tr>
            </thead>
            <tbody>
              {ENTRY_TEAMS.map((item) => (
                <tr key={item.name}>
                  <td className="cell-cat">
                    <span className={`cat-mark ${CAT_CLASS[item.category]}`}>{t.cat[item.category]}</span>
                  </td>
                  <th scope="row" className="cell-team">
                    <button type="button" className="link-team" onClick={() => selectTeam(item.name)}>
                      {nameOf(item)}
                    </button>
                  </th>
                  <td className="cell-num">
                    {item.rank102 ?? (item.category === 'union' ? t.ref : t.none)}
                  </td>
                  <td className="cell-num">{item.yosenRank ?? t.none}</td>
                  <td className="cell-num">{item.appearances ?? t.none}</td>
                  <td className="cell-num">{item.wins ?? t.none}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="note note--inbox sp-only">{ui.sections.spOnly}</p>
      </div>

      <div className="box" id="entry-roster">
        <div className="box__head">
          <h2>{t.rosterHead}</h2>
          <span className="box__head-note">
            {isRaceRoster ? t.rosterRace(ENTRY_META.rosterEdition) : t.rosterYosen(ENTRY_META.edition)}
          </span>
        </div>

        <div className="team-picker">
          <label htmlFor="team-select">{t.selectLabel}</label>
          <select id="team-select" value={selectedName} onChange={(e) => setSelectedName(e.target.value)}>
            {ENTRY_TEAMS.map((item) => (
              <option key={item.name} value={item.name}>
                {nameOf(item)}
              </option>
            ))}
          </select>
          <a className="team-picker__link" href={team.officialUrl} target="_blank" rel="noreferrer">
            {t.official} ≫
          </a>
        </div>

        <dl className="team-summary">
          <div>
            <dt>{t.th[0]}</dt>
            <dd>
              <span className={`cat-mark ${CAT_CLASS[team.category]}`}>{t.cat[team.category]}</span>
            </dd>
          </div>
          {team.rank102 !== null && (
            <div>
              <dt>{t.lastRace}</dt>
              <dd>
                {t.rankText(team.rank102)}　{t.timeText(team.time102)}
              </dd>
            </div>
          )}
          {team.yosenRank !== null && (
            <div>
              <dt>{t.yosen}</dt>
              <dd>
                {t.rankText(team.yosenRank)}　{t.timeText(team.yosenTime)}
              </dd>
            </div>
          )}
          {team.category === 'union' && team.time102 && (
            <div>
              <dt>{t.lastRace}</dt>
              <dd>
                {t.ref}　{t.timeText(team.time102)}
              </dd>
            </div>
          )}
          {team.appearances !== null && (
            <div>
              <dt>{t.appearances}</dt>
              <dd>
                {team.appearances}
                <span className="unit">{t.times}</span>
              </dd>
            </div>
          )}
          {team.wins !== null && (
            <div>
              <dt>{t.wins}</dt>
              <dd>
                {team.wins}
                <span className="unit">{t.times}</span>
              </dd>
            </div>
          )}
        </dl>

        <div className="table-scroll">
          <table className="table table--roster">
            <thead>
              <tr>
                {(isRaceRoster ? t.raceTh : t.yosenTh).map((label, i) => (
                  <th scope="col" key={label} className={i === 0 || i >= 3 ? 'cell-num' : undefined}>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {team.roster.map((runner) => (
                <tr
                  key={`${runner.name}-${runner.section ?? runner.sectionRank}`}
                  className={runner.sectionRank === 1 ? 'is-award' : undefined}
                >
                  <td className="cell-num">{isRaceRoster ? runner.section : runner.sectionRank}</td>
                  <td>{runner.grade}</td>
                  <th scope="row">
                    <button
                      type="button"
                      className="link-team"
                      onClick={() =>
                        onOpenPlayer({
                          rid: runner.rid,
                          name: runner.name,
                          grade: runner.grade,
                          university: team.name,
                          edition: isRaceRoster ? ENTRY_META.rosterEdition : ENTRY_META.edition,
                          section: isRaceRoster ? runner.section : null,
                          time: runner.time,
                          rank: runner.sectionRank,
                        })
                      }
                    >
                      {runner.name}
                    </button>
                  </th>
                  {isRaceRoster && (
                    <td className="cell-num">
                      {runner.sectionRank}
                      {runner.sectionRank === 1 && <span className="roster-award">{t.sectionAward}</span>}
                    </td>
                  )}
                  <td className="cell-num">{runner.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="note">{t.pending}</p>

      <p className="note">
        {t.sourceHead}：
        {ENTRY_META.sources.map((source, i) => (
          <span key={source.url}>
            {i > 0 && '、'}
            <a href={source.url} target="_blank" rel="noreferrer">
              {t.sources[i] ?? source.label}
            </a>
          </span>
        ))}
        （{t.fetched}：{ENTRY_META.generatedAt}）
      </p>
    </section>
  )
}
