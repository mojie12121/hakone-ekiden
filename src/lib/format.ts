import { EDITION, RACE_YEAR } from '../data/edition'

export function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

/** 秒を「1:02:33」/「10:45:23」の形式に整形 */
export function fmtTime(seconds: number): string {
  const s = Math.max(0, Math.round(seconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  return h > 0 ? `${h}:${pad2(m)}:${pad2(sec)}` : `${m}:${pad2(sec)}`
}

/** 秒を「2:53 /km」形式のペースに整形 */
export function fmtPace(seconds: number, km: number): string {
  if (km <= 0) return '—'
  const per = seconds / km
  let m = Math.floor(per / 60)
  let s = Math.round(per - m * 60)
  if (s === 60) {
    m += 1
    s = 0
  }
  return `${m}:${pad2(s)} /km`
}

export function clockToSeconds(h: number, m: number, s: number): number {
  return h * 3600 + m * 60 + s
}

export type RacePhase = 'before' | 'during' | 'after'

/**
 * 大会前は開幕まで、1月2日・3日は「開催中」、4日以降は次回大会までの日数を返す。
 * 回次は edition.json を基準にする（年からの逆算だと中止年でずれるため）。
 */
export function nextEdition(now = new Date()) {
  const start = new Date(RACE_YEAR, 0, 2, 0, 0, 0)
  const end = new Date(RACE_YEAR, 0, 3, 23, 59, 59, 999)

  if (now.getTime() < start.getTime()) {
    const days = Math.ceil((start.getTime() - now.getTime()) / 86_400_000)
    return { days, edition: EDITION, year: RACE_YEAR, phase: 'before' as RacePhase }
  }
  if (now.getTime() <= end.getTime()) {
    return { days: 0, edition: EDITION, year: RACE_YEAR, phase: 'during' as RacePhase }
  }

  const nextYear = RACE_YEAR + 1
  const nextStart = new Date(nextYear, 0, 2, 0, 0, 0)
  const days = Math.ceil((nextStart.getTime() - now.getTime()) / 86_400_000)
  return { days, edition: EDITION + 1, year: nextYear, phase: 'after' as RacePhase }
}
