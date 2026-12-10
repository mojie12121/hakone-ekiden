import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

// 日本テレビ「箱根駅伝」番組公式サイトの出場校&選手一覧から
// 選手肖像を取得し、public/players/<選手ID>.jpg として保存する。
//
// - 区間エントリーの選手（rosterSource: race<届数>）は「大学 + 区間」で照合
// - 予選会メンバー（rosterSource: yosen<届数>）は「大学 + 氏名」で照合
// - 写真が見つからない選手は従来どおりイメージ写真（public/photos）を表示する

const CONFIG = JSON.parse(fs.readFileSync('src/data/edition.json', 'utf8'))
const ROSTER_EDITION = CONFIG.rosterEdition
const TOP = `https://www.ntv.co.jp/hakone/backnumber/${ROSTER_EDITION}/team_kukan`
const CACHE = path.resolve(`scripts/.cache/ntv${ROSTER_EDITION}`)
const OUT = path.resolve('public/players')
const MAP = path.resolve(`scripts/.cache/player-photo-map-${ROSTER_EDITION}.json`)
const REFRESH = process.argv.includes('--refresh')

// 異体字・旧字体を常用漢字に寄せる（氏名照合用）
const VARIANTS = {
  髙: '高', 﨑: '崎', 邊: '辺', 邉: '辺', 濵: '浜', 濱: '浜', 德: '徳', 惠: '恵',
  齋: '斎', 齊: '斉', 煕: '熙', 熈: '熙', 壽: '寿', 嶋: '島', 嶌: '島', 桒: '桑',
  曾: '曽', 增: '増', 舘: '館', 舖: '舗', 峯: '峰', 冨: '富', 佛: '仏', 來: '来',
  龍: '竜', 眞: '真', 昻: '昂', 曻: '昇', 穗: '穂', 處: '処', 塲: '場',
}

const norm = (value, fold = false) => {
  let text = String(value ?? '').normalize('NFKC').replace(/\s+/g, '')
  if (fold) text = [...text].map((ch) => VARIANTS[ch] ?? ch).join('')
  return text
}

const readEntries = () => {
  const file = fs.readFileSync('src/data/entries.ts', 'utf8')
  const start = file.indexOf('export const ENTRY_TEAMS: EntryTeam[] =')
  const open = file.indexOf('[', file.indexOf('=', start))
  const close = file.lastIndexOf(']')
  return JSON.parse(file.slice(open, close + 1))
}

// Nuxt 3 の __NUXT_DATA__（devalue 形式）を通常の JS 値に戻す
const unflatten = (nodes) => {
  const resolve = (index) => {
    const value = nodes[index]
    if (Array.isArray(value)) {
      if (typeof value[0] === 'string' && /^(Reactive|Ref|ShallowReactive|ShallowRef|EmptyRef)$/.test(value[0])) {
        return resolve(value[1])
      }
      return value.map(resolve)
    }
    if (value && typeof value === 'object') {
      return Object.fromEntries(Object.entries(value).map(([key, ref]) => [key, resolve(ref)]))
    }
    return value
  }
  return resolve(0)
}

const parsePage = (html) => {
  const match = html.match(/<script type="application\/json" id="__NUXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)
  if (!match) throw new Error('__NUXT_DATA__ が見つかりません')
  return unflatten(JSON.parse(match[1]))
}

const fetchPage = async (section) => {
  fs.mkdirSync(CACHE, { recursive: true })
  const cacheFile = path.join(CACHE, `${section}.html`)
  if (!REFRESH && fs.existsSync(cacheFile) && fs.statSync(cacheFile).size > 50000) {
    return fs.readFileSync(cacheFile, 'utf8')
  }
  const url = `${TOP}/${section}.html`
  const res = await fetch(url, {
    headers: {
      'user-agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
    },
  })
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`)
  const html = await res.text()
  fs.writeFileSync(cacheFile, html)
  return html
}

const collectRunners = async () => {
  const records = new Map()
  for (let section = 1; section <= 10; section += 1) {
    const data = parsePage(await fetchPage(section))
    const all = data?.data?.kukan?.ALL
    if (!all) throw new Error(`第${section}区の選手データが見つかりません`)
    for (const [key, list] of Object.entries(all)) {
      for (const runner of list) {
        const id = `${key}:${runner.TEAM_NAME}:${runner.RUNNER_NAME}`
        records.set(id, { ...runner, SECTION: Number(key) })
      }
    }
  }
  return [...records.values()]
}

const download = async (url, file) => {
  const res = await fetch(url, {
    headers: {
      'user-agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
      referer: TOP,
    },
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const buffer = Buffer.from(await res.arrayBuffer())
  if (buffer.length < 2048 || buffer[0] !== 0xff || buffer[1] !== 0xd8) {
    throw new Error('JPEG ではないレスポンス')
  }
  fs.writeFileSync(file, buffer)
  return buffer.length
}

const main = async () => {
  const teams = readEntries()
  const ntv = await collectRunners()
  fs.mkdirSync(OUT, { recursive: true })

  const byTeamSection = new Map()
  const byTeamName = new Map()
  for (const runner of ntv) {
    byTeamSection.set(`${norm(runner.TEAM_NAME, true)}:${runner.SECTION}`, runner)
    byTeamName.set(`${norm(runner.TEAM_NAME, true)}:${norm(runner.RUNNER_NAME, true)}`, runner)
  }

  const map = []
  const missing = []
  let downloaded = 0
  let skipped = 0

  for (const team of teams) {
    const teamKey = norm(team.name, true)
    for (const player of team.roster) {
      if (!player.rid) {
        missing.push({ team: team.name, name: player.name, section: player.section, reason: 'rid なし' })
        continue
      }

      let runner = null
      if (team.rosterSource?.startsWith('race') && player.section) {
        runner = byTeamSection.get(`${teamKey}:${player.section}`) ?? null
        if (runner && norm(runner.RUNNER_NAME) !== norm(player.name)) {
          const nameKey = `${teamKey}:${norm(player.name, true)}`
          const named = byTeamName.get(nameKey)
          if (named) runner = named
        }
      } else {
        runner = byTeamName.get(`${teamKey}:${norm(player.name, true)}`) ?? null
      }

      if (!runner) {
        missing.push({
          team: team.name,
          name: player.name,
          section: player.section,
          reason: team.rosterSource,
        })
        continue
      }

      const file = path.join(OUT, `${player.rid}.jpg`)
      if (fs.existsSync(file) && fs.statSync(file).size > 2048) {
        skipped += 1
      } else {
        try {
          await download(`https://www.ntv.co.jp${runner.RUNNER_IMG}`, file)
          downloaded += 1
        } catch (error) {
          missing.push({
            team: team.name,
            name: player.name,
            section: player.section,
            reason: `画像取得失敗: ${error.message}`,
          })
          continue
        }
      }

      map.push({
        rid: player.rid,
        team: team.name,
        name: player.name,
        section: player.section,
        source: runner.RUNNER_IMG,
      })
    }
  }

  fs.writeFileSync(MAP, JSON.stringify(map, null, 2) + '\n', 'utf8')
  execFileSync(process.execPath, ['scripts/player-photos.mjs'], { stdio: 'inherit' })

  const total = teams.reduce((sum, team) => sum + team.roster.length, 0)
  console.log(`選手写真: ${map.length}/${total} 人（新規 ${downloaded} / 既存 ${skipped}）`)
  if (missing.length) {
    console.log(`写真なし: ${missing.length} 人`)
    for (const row of missing.slice(0, 12)) {
      console.log(`  - ${row.team} ${row.section ?? '-'}区 ${row.reason}`)
    }
    if (missing.length > 12) console.log(`  ... ほか ${missing.length - 12} 人`)
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
