import { url } from '../config.js';
import { escapeHtml, escapeAttr } from '../lib/escape.js';
import { formatDate, slugify } from '../lib/utils.js';

export function tagPath(tag) {
  return `/tags/${slugify(tag)}/`;
}

export function tagList(tags) {
  if (tags.length === 0) return '';
  const items = tags
    .map((tag) => `<li><a class="tag" href="${url(tagPath(tag))}">#${escapeHtml(tag)}</a></li>`)
    .join('');
  return `<ul class="tag-list" aria-label="태그">${items}</ul>`;
}

export function postMeta(post) {
  return `<p class="post-meta"><time datetime="${escapeAttr(post.date)}">${formatDate(post.date)}</time><span aria-hidden="true"> · </span>${post.minutes}분 분량</p>`;
}

export function postList(posts) {
  if (posts.length === 0) return '<p>아직 글이 없습니다.</p>';
  const items = posts
    .map(
      (post) => `<li class="post-list__item">
  <article>
    <h2 class="post-list__title"><a href="${url(post.path)}">${escapeHtml(post.title)}</a></h2>
    ${postMeta(post)}
    ${post.description ? `<p class="post-list__desc">${escapeHtml(post.description)}</p>` : ''}
    ${tagList(post.tags)}
  </article>
</li>`,
    )
    .join('\n');
  return `<ul class="post-list">\n${items}\n</ul>`;
}
