/** "2026-11"을 "2026.11"로 */
export const month = (value: string) => value.replace("-", ".");

/** 회사 일은 끝난 달을 적지 않는다. 다음 일이 이어서 시작한다 */
export const since = (start: string, ongoing: boolean): string =>
  ongoing ? `${month(start)} ~ 지금` : `${month(start)}부터`;

/** 시작과 끝을 한 줄로. 같은 해면 뒤쪽 연도는 뺀다 */
export function period(start: string, end?: string, ongoing = false): string {
  if (ongoing) return `${month(start)} ~ 지금`;
  if (!end || end === start) return month(start);
  const sameYear = start.slice(0, 4) === end.slice(0, 4);
  return `${month(start)} ~ ${sameYear ? end.slice(5) : month(end)}`;
}
