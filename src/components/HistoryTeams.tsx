import { useEffect, useState } from 'react'
import SectionHeading from './SectionHeading'
import {
  HISTORY_EDITIONS,
  HISTORY_META,
  HISTORY_UNIVERSITIES,
  type HistoryEdition,
  type HistoryTeamRow,
} from '../data/history-teams'
import type { RosterRunner } from '../data/rosters'
import { isUnknownRunnerName } from '../lib/names'
import { useContent } from '../i18n/useContent'
import type { PlayerTarget } from './PlayerProfile'

type RosterMap = Record<string, Record<string, RosterRunner[]>>

export default function HistoryTeams({
  onOpenPlayer,
}: {
  onOpenPlayer: (target: PlayerTarget) => void
}) {
  const { ui, lang } = useContent()
  const t = ui.historyTeams

  const [editionNo, setEditionNo] = useState(HISTORY_EDITIONS[0].no)
  const [uniIndex, setUniIndex] = useState(0)
  const [openUni, setOpenUni] = useState<number | null>(null)
  const [openEdition, setOpenEdition] = useState<number | null>(null)
  const [rosters, setRosters] = useState<RosterMap | null>(null)
  const [loading, setLoading] = useState(false)

  const nameOf = (index: number) =>
    lang === 'ja' ? HISTORY_UNIVERSITIES[index].ja : HISTORY_UNIVERSITIES[index].zh

  const latestEdition = HISTORY_EDITIONS[0]
  const oldestEdition = HISTORY_EDITIONS[HISTORY_EDITIONS.length - 1]

  const edition = HISTORY_EDITIONS.find((item) => item.no === editionNo) ?? HISTORY_EDITIONS[0]
  const winner = edition.teams.find((row) => row.r === '1')

  const appearances = HISTORY_EDITIONS.map((item) => ({
    edition: item as HistoryEdition,
    row: item.teams.find((team) => team.u === uniIndex) as HistoryTeamRow | undefined,
  })).filter((item): item is { edition: HistoryEdition; row: HistoryTeamRow } => Boolean(item.row))

  const wins = appearances.filter((item) => item.row.r === '1').length
  const numericRanks = appearances
    .map((item) => item.row.r)
    .filter((rank) => /^\d+$/.test(rank))
    .map(Number)
  const bestRank = numericRanks.length > 0 ? Math.min(...numericRanks) : null

  const openRoster = (index: number, no: number) => {
    setOpenUni(index)
    setOpenEdition(no)
    if (!rosters && !loading) {
      setLoading(true)
      import('../data/rosters')
        .then((mod) => {
          setRosters(mod.EDITION_ROSTERS)
          setLoading(false)
        })
        .catch(() => setLoading(false))
    }
  }

  useEffect(() => {
    if (openUni === null || loading) return
    // データ読み込み後のレイアウト確定を待ってからスクロールする
    const timer = window.setTimeout(() => {
      document.getElementById('edition-roster')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 60)
    return () => window.clearTimeout(timer)
  }, [openUni, openEdition, loading])

  const openTeamEdition =
    openEdition !== null ? HISTORY_EDITIONS.find((item) => item.no === openEdition) : null
  const openTeamRow =
    openTeamEdition && openUni !== null
      ? openTeamEdition.teams.find((row) => row.u === openUni) ?? null
      : null
  const openRunners =
    rosters && openEdition !== null && openUni !== null
      ? rosters[String(openEdition)]?.[String(openUni)] ?? []
      : []

  return (
    <section className="sec" id="history-teams">
      <SectionHeading title={t.heading} en="ALL EDITIONS" />

      <p className="lead">
        {t.lead(oldestEdition.no, oldestEdition.year, latestEdition.no, latestEdition.year)}
      </p>

      <div className="box">
        <div className="box__head">
          <h2>{t.editionHead}</h2>
          <span className="box__head-note">
            {t.editionNote(HISTORY_META.editions, HISTORY_META.teams)}
          </span>
        </div>

        <div className="team-picker">
          <label htmlFor="edition-select">{t.editionSelect}</label>
          <select
            id="edition-select"
            value={editionNo}
            onChange={(e) => setEditionNo(Number(e.target.value))}
          >
            {HISTORY_EDITIONS.map((item) => (
              <option key={item.no} value={item.no}>
                {t.editionOption(item.no, item.year)}
              </option>
            ))}
          </select>
        </div>

        <dl className="team-summary">
          <div>
            <dt>{t.teamCount}</dt>
            <dd>
              {edition.teams.length}
              <span className="unit">{t.unitSchool}</span>
            </dd>
          </div>
          {winner && (
            <>
              <div>
                <dt>{t.winner}</dt>
                <dd>{nameOf(winner.u)}</dd>
              </div>
              <div>
                <dt>{t.winnerTime}</dt>
                <dd>{t.timeText(winner.t)}</dd>
              </div>
            </>
          )}
        </dl>

        <div className="table-scroll">
          <table className="table table--editions">
            <caption>{t.editionCaption(edition.no, edition.year)}</caption>
            <thead>
              <tr>
                <th scope="col" className="cell-rank">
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
              </tr>
            </thead>
            <tbody>
              {edition.teams.map((row) => (
                <tr key={row.u} className={row.r === '1' ? 'is-win' : undefined}>
                  <td className="cell-rank">{row.r === '1' ? '1' : row.r === '参考' ? t.refLabel : row.r}</td>
                  <th scope="row" className="cell-uni">
                    <button
                      type="button"
                      className="link-team"
                      onClick={() => openRoster(row.u, edition.no)}
                    >
                      {nameOf(row.u)}
                    </button>
                    {row.r === '1' && <span className="win-badge">{t.winBadge}</span>}
                  </th>
                  <td className="cell-num">{t.timeText(row.t)}</td>
                  <td className="cell-num">{t.timeText(row.o)}</td>
                  <td className="cell-num">{t.timeText(row.h)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {openUni !== null && openEdition !== null && (
        <div className="box" id="edition-roster">
          <div className="box__head">
            <h2>
              {t.rosterHead(openEdition, openTeamEdition?.year ?? 0)}　{nameOf(openUni)}
            </h2>
            <button type="button" className="panel-close" onClick={() => setOpenUni(null)}>
              {t.close}
            </button>
          </div>

          {openTeamRow && (
            <dl className="team-summary">
              <div>
                <dt>{t.th[0]}</dt>
                <dd>{openTeamRow.r === '参考' ? t.refLabel : openTeamRow.r}</dd>
              </div>
              <div>
                <dt>{t.th[2]}</dt>
                <dd>{t.timeText(openTeamRow.t)}</dd>
              </div>
              <div>
                <dt>{t.th[3]}</dt>
                <dd>{t.timeText(openTeamRow.o)}</dd>
              </div>
              <div>
                <dt>{t.th[4]}</dt>
                <dd>{t.timeText(openTeamRow.h)}</dd>
              </div>
            </dl>
          )}

          {loading ? (
            <p className="note note--inbox">{t.loading}</p>
          ) : openRunners.length === 0 ? (
            <p className="note note--inbox">{t.empty}</p>
          ) : (
            <div className="table-scroll">
              <table className="table table--eroster">
                <thead>
                  <tr>
                    {t.rosterTh.map((label, i) => (
                      <th scope="col" key={label} className={i === 0 || i >= 3 ? 'cell-num' : undefined}>
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...openRunners]
                    .sort((a, b) => a[0] - b[0])
                    .map((runner) => (
                      <tr
                        key={`${runner[0]}-${runner[2]}`}
                        className={runner[5] === 1 ? 'is-award' : undefined}
                      >
                        <td className="cell-num">{runner[0]}</td>
                        <td>{runner[1] > 0 ? t.grade(runner[1]) : t.missing}</td>
                        <th scope="row">
                          {isUnknownRunnerName(runner[2]) ? (
                            <span>{t.missing}</span>
                          ) : (
                            <button
                              type="button"
                              className="link-team"
                              onClick={() =>
                                onOpenPlayer({
                                  rid: runner[4],
                                  name: runner[2],
                                  grade: runner[1] > 0 ? String(runner[1]) : '',
                                  university: nameOf(openUni as number),
                                  edition: openEdition as number,
                                  section: runner[0],
                                  time: runner[3] !== null ? t.duration(runner[3]) : t.missing,
                                  rank: runner[5],
                                })
                              }
                            >
                              {runner[2]}
                            </button>
                          )}
                        </th>
                        <td className="cell-num">
                          {runner[3] !== null ? t.duration(runner[3]) : t.missing}
                        </td>
                        <td className="cell-num">
                          {runner[5] ?? t.missing}
                          {runner[5] === 1 && <span className="roster-award">{t.award}</span>}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
          </div>
      )}

      <div className="box">
        <div className="box__head">
          <h2>{t.uniHead}</h2>
          <span className="box__head-note">{`${HISTORY_UNIVERSITIES.length}`}</span>
        </div>

        <div className="team-picker">
          <label htmlFor="uni-select">{t.uniSelect}</label>
          <select
            id="uni-select"
            value={uniIndex}
            onChange={(e) => setUniIndex(Number(e.target.value))}
          >
            {HISTORY_UNIVERSITIES.map((uni, index) => (
              <option key={uni.ja} value={index}>
                {lang === 'ja' ? uni.ja : uni.zh}
              </option>
            ))}
          </select>
        </div>

        <dl className="team-summary">
          <div>
            <dt>{t.appearances}</dt>
            <dd>
              {appearances.length}
              <span className="unit">{t.times}</span>
            </dd>
          </div>
          <div>
            <dt>{t.wins}</dt>
            <dd>
              {wins}
              <span className="unit">{t.times}</span>
            </dd>
          </div>
          <div>
            <dt>{t.best}</dt>
            <dd>{bestRank ?? t.refLabel}</dd>
          </div>
        </dl>

        <div className="table-scroll">
          <table className="table table--uni">
            <caption>{t.uniCaption(nameOf(uniIndex))}</caption>
            <thead>
              <tr>
                <th scope="col" className="cell-ed">
                  {t.uniTh[0]}
                </th>
                <th scope="col" className="cell-year">
                  {t.uniTh[1]}
                </th>
                <th scope="col" className="cell-rank">
                  {t.uniTh[2]}
                </th>
                <th scope="col" className="cell-num">
                  {t.uniTh[3]}
                </th>
              </tr>
            </thead>
            <tbody>
              {appearances.map(({ edition: item, row }) => (
                <tr key={item.no} className={row.r === '1' ? 'is-win' : undefined}>
                  <th scope="row" className="cell-ed">
                    <button
                      type="button"
                      className="link-team"
                      onClick={() => openRoster(uniIndex, item.no)}
                    >
                      {t.editionShort(item.no)}
                    </button>
                  </th>
                  <td className="cell-year">{item.year}</td>
                  <td className="cell-rank">
                    {row.r === '参考' ? t.refLabel : row.r}
                    {row.r === '1' && <span className="win-badge">{t.winBadge}</span>}
                  </td>
                  <td className="cell-num">{t.timeText(row.t)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="note">{t.note}</p>
      <p className="note">{t.rosterNote}</p>
      <p className="note">{t.source(HISTORY_META.generatedAt)}</p>
    </section>
  )
}
