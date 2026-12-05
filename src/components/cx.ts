/** 클래스 이어 붙이기 — 거짓 값은 뺀다 */
export function cx(...parts: Array<string | false | null | undefined | 0>): string {
  return parts.filter(Boolean).join(' ');
}
