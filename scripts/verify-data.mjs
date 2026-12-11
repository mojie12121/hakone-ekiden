import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')

const parseExport = (source, startToken, endToken) => {
  const start = source.indexOf(startToken)
  assert(start >= 0, `${startToken} が見つかりません`)
  const from = source.indexOf('=', start) + 1
  const to = endToken ? source.indexOf(endToken, from) : source.length
  assert(to >= 0, `${endToken} が見つかりません`)
  const text = source
    .slice(from, to)
    .trim()
    .replace(/;\s*$/, '')
    .replace(/\s+as const\s*$/, '')
  return JSON.parse(text)
}

const config = JSON.parse(read('src/data/edition.json'))
const entriesSource = read('src/data/entries.ts')
const historySource = read('src/data/history-teams.ts')
const rostersSource = read('src/data/rosters.ts')

const entryMeta = parseExport(entriesSource, 'export const ENTRY_META =', 'export const ENTRY_TEAMS')
const entryTeams = parseExport(entriesSource, 'export const ENTRY_TEAMS: EntryTeam[] =')
const history = parseExport(historySource, 'export const HISTORY_EDITIONS: HistoryEdition[] =', 'export const HISTORY_META')
const rosters = parseExport(
  rostersSource,
  'export const EDITION_ROSTERS: Record<string, Record<string, RosterRunner[]>> =',
  'export const ROSTER_META',
)

assert.equal(entryMeta.edition, config.entryEdition, 'ENTRY_META.edition が edition.json と不一致')
assert.equal(entryMeta.year, config.entryYear, 'ENTRY_META.year が edition.json と不一致')
assert.equal(entryMeta.rosterEdition, config.rosterEdition, 'ENTRY_META.rosterEdition が edition.json と不一致')

assert.equal(entryTeams.length, 21, '出場校は21チームである必要があります')
const categories = entryTeams.reduce((counts, team) => {
  counts[team.category] = (counts[team.category] ?? 0) + 1
  return counts
}, {})
assert.equal(categories.seed, 10, 'シード枠は10校である必要があります')
assert.equal(categories.qualifier, 10, '予選会枠は10校である必要があります')
assert.equal(categories.union, 1, '関東学生連合は1チームである必要があります')

for (const team of entryTeams) {
  assert(Array.isArray(team.roster), `${team.name}: roster が配列ではありません`)
  assert('prevRank' in team && 'prevTime' in team, `${team.name}: 前回順位のフィールド名が旧仕様です`)
  if (!team.rosterSource) continue
  assert.equal(team.roster.length, 10, `${team.name}: メンバーは10名である必要があります`)
  const names = new Set(team.roster.map((runner) => runner.name))
  assert.equal(names.size, team.roster.length, `${team.name}: 同名のメンバーが重複しています`)
  if (team.rosterSource.startsWith('race')) {
    const sections = new Set(team.roster.map((runner) => runner.section))
    assert.equal(sections.size, 10, `${team.name}: 区間が重複しています`)
  }
}

const teamEntrySource = read('src/data/team-entry.ts')
const teamEntryMeta = parseExport(teamEntrySource, 'export const TEAM_ENTRY_META =', 'export const TEAM_ENTRY')
const teamEntry = parseExport(
  teamEntrySource,
  'export const TEAM_ENTRY: Record<string, TeamEntryRunner[]> =',
)

assert.equal(teamEntryMeta.edition, config.entryEdition, 'TEAM_ENTRY_META.edition が edition.json と不一致')
assert.equal(teamEntryMeta.year, config.entryYear, 'TEAM_ENTRY_META.year が edition.json と不一致')
assert.equal(Object.keys(teamEntry).length, 21, 'チームエントリーは21チームである必要があります')
assert.deepEqual(Object.keys(teamEntry), entryTeams.map((team) => team.name), 'チームエントリーの並びが出場校と不一致です')
let teamEntryCount = 0
let teamEntryRid = 0
let teamEntryNullPb = 0
for (const [teamName, runners] of Object.entries(teamEntry)) {
  assert.equal(runners.length, 16, `${teamName}: チームエントリーは16名である必要があります`)
  assert.equal(new Set(runners.map((runner) => runner.name)).size, 16, `${teamName}: 同名の選手が重複しています`)
  for (const runner of runners) {
    assert(/^[1-6]年$/.test(runner.grade), `${teamName} ${runner.name}: 学年が不正です（${runner.grade}）`)
    assert(runner.name.trim().length > 0, `${teamName}: 氏名が空の選手がいます`)
    if (runner.pb5k !== null && !/^\d{1,2}:\d{2}\.\d{1,2}$/.test(runner.pb5k)) {
      assert.fail(`${teamName} ${runner.name}: 5000m の記録が不正です（${runner.pb5k}）`)
    }
    if (runner.pb10k !== null && !/^\d{1,2}:\d{2}\.\d{1,2}$/.test(runner.pb10k)) {
      assert.fail(`${teamName} ${runner.name}: 10000m の記録が不正です（${runner.pb10k}）`)
    }
    if (runner.pbHalf !== null && !/^\d:\d{2}:\d{2}$/.test(runner.pbHalf)) {
      assert.fail(`${teamName} ${runner.name}: ハーフマラソンの記録が不正です（${runner.pbHalf}）`)
    }
    if (runner.pb5k === null && runner.pb10k === null && runner.pbHalf === null) {
      assert.fail(`${teamName} ${runner.name}: 公認記録が1つもありません`)
    }
    teamEntryCount += 1
    if (runner.rid !== null) teamEntryRid += 1
    if (runner.pb5k === null || runner.pb10k === null || runner.pbHalf === null) teamEntryNullPb += 1
  }
}
assert.equal(teamEntryCount, 336, 'チームエントリーは336名である必要があります')

assert(history.length >= 102, '歴代出場校が102大会未満です')
assert(
  history.length >= config.rosterEdition,
  `歴代出場校（${history.length}大会）が区間エントリーの第${config.rosterEdition}回に届いていません`,
)
for (const edition of history) {
  const winners = edition.teams.filter((team) => team.r === '1').length
  assert.equal(winners, 1, `第${edition.no}回: 優勝チームは1校である必要があります`)
}
const historyTeamCount = history.reduce((sum, edition) => sum + edition.teams.length, 0)
assert(historyTeamCount >= 1558, '歴代チーム数が想定より少なすぎます')

assert(rosters[String(config.rosterEdition)], `第${config.rosterEdition}回の区間エントリーがありません`)
const rosterWarnings = []
let rosterCount = 0
let runnerCount = 0
let nullTime = 0
let unknownName = 0
for (const [editionNo, teams] of Object.entries(rosters)) {
  for (const [university, runners] of Object.entries(teams)) {
    rosterCount += 1
    runnerCount += runners.length
    const sections = runners.map((runner) => runner[0])
    if (runners.length !== 10 || new Set(sections).size !== sections.length) {
      rosterWarnings.push(`第${editionNo}回 ${university}: ${runners.length}名 / 区間 ${sections.join(',')}`)
    }
    for (const runner of runners) {
      if (runner[3] === null) nullTime += 1
      if (/^\d+.*(?:大学|学校|連合)\d+$/.test(runner[2])) unknownName += 1
    }
  }
}
assert(rosterCount >= 1550, '区間エントリーのチーム数が少なすぎます')
assert(runnerCount >= 15500, '区間エントリーの選手数が少なすぎます')

const photoSource = read('src/data/player-photos.ts')
const photoIds = (photoSource.match(/new Set<number>\(\[([\s\S]*?)\]\)/)?.[1] ?? '')
  .match(/\d+/g)
  ?.map(Number) ?? []
assert(photoIds.length > 0, '選手写真リストが空です')
for (const id of photoIds) {
  assert(fs.existsSync(path.join(root, 'public', 'players', `${id}.jpg`)), `public/players/${id}.jpg がありません`)
}

console.log('データ検証 OK')
console.log(`  大会: 第${config.edition}回（${config.year}年） / 出場校: 第${entryMeta.edition}回 / 区間エントリー: 第${config.rosterEdition}回`)
console.log(`  出場校: ${entryTeams.length} / 歴代: ${history.length}大会 ${historyTeamCount}チーム`)
console.log(`  区間エントリー: ${rosterCount}チーム ${runnerCount}名 / 写真: ${photoIds.length}名`)
console.log(`  チームエントリー: ${Object.keys(teamEntry).length}チーム ${teamEntryCount}名（選手ID引き当て ${teamEntryRid}名 / 記録欠損 ${teamEntryNullPb}名）`)
if (nullTime > 0) console.log(`  参考: 区間タイム未収録 ${nullTime}件`)
if (unknownName > 0) console.log(`  参考: 解析上の氏名不明 ${unknownName}件`)
if (rosterWarnings.length > 0) {
  console.log(`  参考: 10名そろわない/区間重複 ${rosterWarnings.length}件`)
  for (const warning of rosterWarnings.slice(0, 8)) console.log(`    - ${warning}`)
}
