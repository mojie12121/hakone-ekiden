import config from './edition.json'

/** 次回（または開催中）の大会番号。年度更新時は edition.json だけを書き換える。 */
export const EDITION = config.edition
export const RACE_YEAR = config.year
/** 出場校セクションに表示する大会。次の予選会までは前回のデータを保持できる。 */
export const ENTRY_EDITION = config.entryEdition
export const ENTRY_YEAR = config.entryYear
/** 区間エントリーを取得する大会。第103回の発表後は 103 に更新する。 */
export const ROSTER_EDITION = config.rosterEdition
export const ROSTER_YEAR = config.rosterYear
/** 予選会の実施年。PDF の保存先（/_assets/<年>/）に使う。 */
export const YOSEN_YEAR = config.yosenYear
