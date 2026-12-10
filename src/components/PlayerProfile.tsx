import { useEffect, useMemo, useRef, useState } from 'react'
import { HISTORY_EDITIONS, HISTORY_UNIVERSITIES } from '../data/history-teams'
import { SECTIONS } from '../data/race'
import type { RosterRunner } from '../data/rosters'
import { PLAYER_PHOTOS } from '../data/player-photos'
import { isUnknownRunnerName } from '../lib/names'
import { useContent } from '../i18n/useContent'

export type PlayerTarget = {
  rid: number | null
  name: string
  grade: string
  university: string
  edition: number
  /** 予選会メンバーなど区間が不明な場合は null */
  section: number | null
  time: string
  rank: number | null
}

type RosterMap = Record<string, Record<string, RosterRunner[]>>

const PHOTOS = ['photos/runner-sunrise.jpg', 'photos/track-start.jpg', 'photos/track-aerial.jpg']

export default function PlayerProfile({
  target,
  onClose,
}: {
  target: PlayerTarget | null
  onClose: () => void
}) {
  const { ui, lang } = useContent()
  const t = ui.player
  const [rosters, setRosters] = useState<RosterMap | null>(null)
  const [photoFailedFor, setPhotoFailedFor] = useState<number | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!target?.rid || rosters) return
    let alive = true
    import('../data/rosters')
      .then((mod) => {
        if (alive) setRosters(mod.EDITION_ROSTERS)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [target, rosters])

  useEffect(() => {
    if (!target) return
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const background = Array.from(
      document.querySelectorAll<HTMLElement>('header, main, footer, .pagetop'),
    )
    background.forEach((element) => element.setAttribute('inert', ''))

    const focusable = () =>
      Array.from(
        panelRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((element) => element.getClientRects().length > 0)

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (event.key !== 'Tab') return
      const items = focusable()
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    document.body.classList.add('is-player-open')
    closeRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.classList.remove('is-player-open')
      background.forEach((element) => element.removeAttribute('inert'))
      previous?.focus()
    }
  }, [target, onClose])

  const yearOf = (no: number) => HISTORY_EDITIONS.find((item) => item.no === no)?.year ?? 0
  const uniName = (index: number) => (lang === 'ja' ? HISTORY_UNIVERSITIES[index].ja : HISTORY_UNIVERSITIES[index].zh)

  const career = useMemo(() => {
    if (!target?.rid || !rosters) return []
    const rows: { no: number; u: number; r: RosterRunner }[] = []
    for (const [no, teams] of Object.entries(rosters)) {
      for (const [u, runners] of Object.entries(teams)) {
        for (const runner of runners) {
          if (runner[4] === target.rid) rows.push({ no: Number(no), u: Number(u), r: runner })
        }
      }
    }
    return rows.sort((a, b) => b.no - a.no)
  }, [target, rosters])

  if (!target) return null

  const latest = career[0]
  const loading = Boolean(target.rid) && !rosters
  const fallbackRank = (rid: number | null, name: string) => {
    const seed = rid ?? [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
    return Math.abs(seed) % PHOTOS.length
  }

  const rawName = latest ? latest.r[2] : target.name
  const name = isUnknownRunnerName(rawName) ? t.missing : rawName
  const university = latest ? uniName(latest.u) : target.university
  const editionNo = latest ? latest.no : target.edition
  const section = latest ? latest.r[0] : target.section
  const time = latest
    ? latest.r[3] !== null
      ? ui.historyTeams.duration(latest.r[3])
      : t.missing
    : target.time
  const rank = latest ? latest.r[5] : target.rank
  const grade = latest
    ? latest.r[1]
    : Number(target.grade.replace('年', '').replace('年级', '')) || 0

  const awards = career.filter((item) => item.r[5] === 1).length
  const bestRank = career
    .map((item) => item.r[5])
    .filter((value): value is number => typeof value === 'number')
    .reduce((min, value) => Math.min(min, value), Number.POSITIVE_INFINITY)
  const distance = career.reduce((sum, item) => sum + (SECTIONS[item.r[0] - 1]?.distance ?? 0), 0)

  const base = import.meta.env.BASE_URL
  const fallback = `${base}${PHOTOS[fallbackRank(target.rid, name || 'runner')]}`
  const hasPortrait =
    target.rid !== null && PLAYER_PHOTOS.has(target.rid) && photoFailedFor !== target.rid
  const photoSrc = hasPortrait ? `${base}players/${target.rid}.jpg` : fallback

  return (
    <div className="player" role="dialog" aria-modal="true" aria-labelledby="player-name">
      <button type="button" className="player__backdrop" aria-label={t.close} onClick={onClose} />

      <div className="player__panel" ref={panelRef}>
        <button type="button" className="player__close" onClick={onClose} ref={closeRef} aria-label={t.close}>
          ×
        </button>

        <div className={`player__head${hasPortrait ? ' has-portrait' : ''}`}>
          {hasPortrait ? (
            <div className="player__portrait">
              <img
                className="player__portrait-img"
                src={photoSrc}
                alt=""
                onError={() => setPhotoFailedFor(target.rid)}
                loading="lazy"
              />
              <span className="player__photo-credit">{t.photoCredit}</span>
            </div>
          ) : (
            <img
              className="player__photo"
              src={photoSrc}
              alt=""
              onError={() => setPhotoFailedFor(target.rid)}
              loading="lazy"
            />
          )}
          <div className="player__head-body">
            <p className="player__kicker">{t.kicker}</p>
            <h2 className="player__name" id="player-name">
              {name || t.missing}
            </h2>
            <p className="player__meta">
              {university && <span>{university}</span>}
              {grade > 0 && <span>{ui.historyTeams.grade(grade)}</span>}
              {editionNo > 0 && <span>{ui.historyTeams.editionShort(editionNo)}</span>}
              {section !== null && <span>{ui.secName(section)}</span>}
              {time && <span>{time}</span>}
              {rank !== null && (
                <span>
                  {t.careerTh[5]} {rank}
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="player__body">
          {loading ? (
            <p className="note">{t.loading}</p>
          ) : (
            <>
              <dl className="player__stats">
                <div className="player__stat">
                  <dt>{t.awards}</dt>
                  <dd>
                    {awards}
                    <span className="unit">{t.unitTimes}</span>
                  </dd>
                </div>
                <div className="player__stat">
                  <dt>{t.appearances}</dt>
                  <dd>
                    {career.length || 1}
                    <span className="unit">{t.unitTimes}</span>
                  </dd>
                </div>
                <div className="player__stat">
                  <dt>{t.best}</dt>
                  <dd>{Number.isFinite(bestRank) ? bestRank : t.missing}</dd>
                </div>
                <div className="player__stat">
                  <dt>{t.distance}</dt>
                  <dd>
                    {distance > 0 ? distance.toFixed(1) : t.missing}
                    {distance > 0 && <span className="unit">{t.unitKm}</span>}
                  </dd>
                </div>
              </dl>

              {career.length > 0 ? (
                <div className="table-scroll">
                  <table className="table table--career">
                    <caption>{t.careerCaption(name)}</caption>
                    <thead>
                      <tr>
                        <th scope="col" className="cell-ed">
                          {t.careerTh[0]}
                        </th>
                        <th scope="col" className="cell-year">
                          {t.careerTh[1]}
                        </th>
                        <th scope="col">{t.careerTh[2]}</th>
                        <th scope="col" className="cell-rank">
                          {t.careerTh[3]}
                        </th>
                        <th scope="col" className="cell-num">
                          {t.careerTh[4]}
                        </th>
                        <th scope="col" className="cell-num">
                          {t.careerTh[5]}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {career.map(({ no, u, r }) => (
                        <tr key={`${no}-${r[0]}`} className={r[5] === 1 ? 'is-award' : undefined}>
                          <th scope="row" className="cell-ed">
                            {ui.historyTeams.editionShort(no)}
                          </th>
                          <td className="cell-year">{yearOf(no)}</td>
                          <td>{uniName(u)}</td>
                          <td className="cell-rank">{r[0]}</td>
                          <td className="cell-num">{r[3] !== null ? ui.historyTeams.duration(r[3]) : t.missing}</td>
                          <td className="cell-num">
                            {r[5] ?? t.missing}
                            {r[5] === 1 && <span className="roster-award">{t.awardBadge}</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="note">{t.noCareer}</p>
              )}

              <p className="note">
                {hasPortrait ? t.photoNoteReal : t.photoNote}
                {!hasPortrait && target.rid ? `　${t.photoHint}` : ''}
              </p>

              {target.rid ? (
                <p className="note">
                  <a
                    href={`https://www.hakone-ekiden.jp/record/person.php?rid=${target.rid}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {t.official}
                  </a>
                </p>
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
