// 문서 맨 앞의 --- 블록과 나머지 본문을 나눈다.
const BLOCK_RE = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;
// "key: value" 한 줄. key는 영문·숫자·밑줄·하이픈.
const LINE_RE = /^([A-Za-z_][\w-]*)\s*:\s*(.*)$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function parseScalar(raw) {
  const value = raw.trim();
  // 앞뒤가 같은 따옴표로 감싸인 문자열
  const quoted = value.match(/^(['"])(.*)\1$/);
  if (quoted) return quoted[2];
  if (value === 'true') return true;
  if (value === 'false') return false;
  return value;
}

function parseValue(raw) {
  const value = raw.trim();
  // [a, b, "c d"] 형태의 한 줄 배열
  const list = value.match(/^\[(.*)\]$/);
  if (list) {
    if (list[1].trim() === '') return [];
    // 따옴표로 감싼 항목 또는 쉼표가 아닌 문자열 하나씩
    const items = list[1].match(/\s*(?:"[^"]*"|'[^']*'|[^,]+)/g) ?? [];
    return items.map((item) => parseScalar(item)).filter((item) => item !== '');
  }
  return parseScalar(value);
}

/**
 * 머리말을 파싱한다. YAML의 작은 부분집합(key: value, key: [a, b], 따옴표 문자열, true/false)만 지원한다.
 * @returns {{ data: Record<string, unknown>, body: string }}
 */
export function parseFrontmatter(source, fileName = '(알 수 없는 파일)') {
  const match = source.match(BLOCK_RE);
  if (!match) {
    throw new Error(`${fileName}: 머리말(--- 블록)이 없습니다. 파일 첫 줄은 ---이어야 합니다.`);
  }

  const data = {};
  const lines = match[1].split(/\r?\n/);
  lines.forEach((line, index) => {
    if (line.trim() === '' || line.trim().startsWith('#')) return;
    const lineNo = index + 2; // 첫 줄의 ---가 1번 줄
    const parsed = line.match(LINE_RE);
    if (!parsed) {
      throw new Error(`${fileName}:${lineNo}: 머리말 형식을 읽을 수 없습니다: "${line}"`);
    }
    data[parsed[1]] = parseValue(parsed[2]);
  });

  return { data, body: source.slice(match[0].length) };
}

/** 글(post)에 필요한 필드를 검사하고 기본값을 채운다. */
export function validatePost(data, fileName) {
  if (!data.title) throw new Error(`${fileName}: 머리말에 title이 없습니다.`);
  if (!data.date) throw new Error(`${fileName}: 머리말에 date가 없습니다.`);
  if (!DATE_RE.test(String(data.date))) {
    throw new Error(`${fileName}: date는 YYYY-MM-DD 형식이어야 합니다: "${data.date}"`);
  }
  let tags = data.tags ?? [];
  if (!Array.isArray(tags)) tags = [tags];
  return {
    title: String(data.title),
    date: String(data.date),
    tags: tags.map(String),
    description: data.description ? String(data.description) : '',
    draft: data.draft === true,
  };
}
