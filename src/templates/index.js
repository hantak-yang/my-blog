import { layout } from './layout.js';
import { SITE } from '../config.js';
import { escapeHtml } from '../lib/escape.js';
import { postList } from './partials.js';

export function indexPage(posts) {
  const content = `<section class="intro">
  <h1 class="intro__title">${escapeHtml(SITE.title)}</h1>
  <p class="intro__desc">${escapeHtml(SITE.description)}</p>
</section>
${postList(posts)}`;
  return layout({ path: '/', content });
}

export function notFoundPage() {
  const content = `<section class="intro">
  <h1 class="intro__title">페이지를 찾을 수 없습니다</h1>
  <p class="intro__desc">주소가 바뀌었거나 삭제된 글일 수 있습니다.</p>
</section>`;
  return layout({ title: '404', path: '/404.html', content });
}
