/**
 * 古い大会の公式表で氏名セルが欠けていると、大学名＋区間番号が
 * 選手名として取り込まれることがある。表示時に「不明」へ寄せる。
 */
export function isUnknownRunnerName(name: string): boolean {
  return /^\d+.*(?:大学|学校|連合)\d+$/.test(name)
}
