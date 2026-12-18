export const localDate = (date = new Date()) =>
  [
    date.getFullYear().toString().padStart(4, '0'),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
export const daysUntil = (target: string, now = new Date()) =>
  (Date.parse(target) - Date.parse(localDate(now))) / 86400000
export function wordCount(text: string) {
  return { chinese: text.match(/\p{Script=Han}/gu)?.length ?? 0, total: Array.from(text).length }
}
export const clock = (seconds: number) =>
  [Math.floor(seconds / 60), seconds % 60].map((n) => String(n).padStart(2, '0')).join(':')
