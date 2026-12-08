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

/** 次回大会（1月2日）までの残り日数と、その大会の回次 */
export function nextEdition(now = new Date()) {
  const year = now.getFullYear()
  const thisYearStart = new Date(year, 0, 2, 0, 0, 0)
  const target = now.getTime() < thisYearStart.getTime() ? thisYearStart : new Date(year + 1, 0, 2, 0, 0, 0)
  const days = Math.ceil((target.getTime() - now.getTime()) / 86_400_000)
  return { days, edition: target.getFullYear() - 1924, year: target.getFullYear() }
}
