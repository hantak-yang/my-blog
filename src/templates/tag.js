import { layout } from './layout.js';
import { escapeHtml } from '../lib/escape.js';
import { postList, tagPath } from './partials.js';

export function tagPage(tag, posts) {
  const content = `<section class="intro">
  <h1 class="intro__title">#${escapeHtml(tag)}</h1>
  <p class="intro__desc">${posts.length}개의 글</p>
</section>
${postList(posts)}`;
  return layout({ title: `#${tag}`, description: `${tag} 태그가 달린 글 목록`, path: tagPath(tag), content });
}
