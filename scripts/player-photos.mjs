import fs from 'node:fs'
import path from 'node:path'

// public/players/<選手ID>.jpg を走査して、存在する写真のID一覧を生成する。
// これにより存在しない写真への 404 リクエストを発生させない。

const dir = path.resolve('public/players')
const out = path.resolve('src/data/player-photos.ts')

let ids = []
if (fs.existsSync(dir)) {
  ids = fs
    .readdirSync(dir)
    .map((name) => name.match(/^(\d+)\.(jpe?g|png|webp)$/i))
    .filter(Boolean)
    .map((match) => Number(match[1]))
    .sort((a, b) => a - b)
}

const content = `/* このファイルは scripts/player-photos.mjs が生成します。手で編集しないでください。 */
export const PLAYER_PHOTOS = new Set<number>(${JSON.stringify(ids)})
`

fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, content, 'utf8')
console.log(`player photos: ${ids.length} 件 -> src/data/player-photos.ts`)
