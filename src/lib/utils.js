// 글자·숫자·공백·하이픈 이외의 문자를 지운 뒤 공백을 하이픈으로 바꾼다. 한글은 그대로 남긴다.
export function slugify(text) {
  return String(text)
    .normalize('NFC')
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

// "2026-12-09-hello-world.md" → "hello-world"
export function slugFromFileName(fileName) {
  const base = fileName.replace(/\.md$/, '');
  // 앞의 YYYY-MM-DD- 접두사를 잡는다.
  return base.replace(/^\d{4}-\d{2}-\d{2}-/, '');
}

// YYYY-MM-DD 문자열을 "2026년 12월 9일"로 바꾼다. Date 객체를 거치지 않아 시간대 영향이 없다.
export function formatDate(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  return `${y}년 ${m}월 ${d}일`;
}

const CHARS_PER_MINUTE = 500;

// 태그를 뺀 글자 수 기준 대략적인 읽기 시간(분). 최소 1분.
export function readingMinutes(html) {
  const text = html.replace(/<[^>]*>/g, '').replace(/\s+/g, '');
  return Math.max(1, Math.round(text.length / CHARS_PER_MINUTE));
}

// YYYY-MM-DD를 RSS가 요구하는 RFC 822 형식("Wed, 09 Dec 2026 00:00:00 GMT")으로 바꾼다.
// 그날 자정(해당 시간대 기준)을 UTC로 환산한다.
export function toRfc822(isoDate, timezoneOffset = '+00:00') {
  const date = new Date(`${isoDate}T00:00:00${timezoneOffset}`);
  if (Number.isNaN(date.getTime())) throw new Error(`날짜를 읽을 수 없습니다: "${isoDate}"`);
  return date.toUTCString();
}
