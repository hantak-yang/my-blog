import { Marked } from 'marked';
import { escapeHtml, escapeAttr } from './escape.js';
import { slugify } from './utils.js';

// 허용하는 URL: http(s), mailto, #앵커, 스킴 없는 상대 경로
const SAFE_SCHEME_RE = /^(https?:|mailto:)/i;
// "javascript:" 같은 스킴이 붙어 있는지. 경로의 첫 / ? # 이전에 콜론이 있으면 스킴으로 본다.
const HAS_SCHEME_RE = /^[^/?#]*:/;

function isSafeUrl(href) {
  // 제어 문자·공백을 끼워 넣어 스킴 검사를 우회하는 것을 막는다.
  const url = String(href ?? '').replace(/[\u0000- ]/g, '');
  if (url === '') return false;
  if (SAFE_SCHEME_RE.test(url)) return true;
  return !HAS_SCHEME_RE.test(url);
}

function createMarked() {
  const usedIds = new Map();

  return new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens);
        const plain = this.parser.parseInline(tokens, this.parser.textRenderer);
        const base = slugify(plain) || 'section';
        const count = (usedIds.get(base) ?? 0) + 1;
        usedIds.set(base, count);
        const id = count === 1 ? base : `${base}-${count}`;
        return `<h${depth} id="${escapeAttr(id)}">${inner}</h${depth}>\n`;
      },
      // 원시 HTML은 실행되지 않도록 텍스트로 보여 준다.
      html({ text, block }) {
        const escaped = escapeHtml(text.trim());
        return block ? `<p>${escaped}</p>\n` : escapeHtml(text);
      },
      link({ href, title, tokens }) {
        const inner = this.parser.parseInline(tokens);
        if (!isSafeUrl(href)) return inner;
        const titleAttr = title ? ` title="${escapeAttr(title)}"` : '';
        return `<a href="${escapeAttr(href)}"${titleAttr}>${inner}</a>`;
      },
      image({ href, title, text }) {
        if (!isSafeUrl(href)) return escapeHtml(text);
        const titleAttr = title ? ` title="${escapeAttr(title)}"` : '';
        return `<img src="${escapeAttr(href)}" alt="${escapeAttr(text)}"${titleAttr} loading="lazy">`;
      },
    },
  });
}

/** 마크다운 문자열을 HTML 문자열로 바꾼다. 호출마다 새 인스턴스를 써서 제목 id 중복 계산이 글 사이에 섞이지 않게 한다. */
export function render(markdown) {
  return createMarked().parse(markdown);
}
