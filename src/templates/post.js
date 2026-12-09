import { layout } from './layout.js';
import { escapeHtml } from '../lib/escape.js';
import { postMeta, tagList } from './partials.js';

export function postPage(post) {
  // post.html은 markdown.js가 만든 본문이라 이스케이프하지 않는다.
  const content = `<article class="post">
  <header class="post__header">
    <h1 class="post__title">${escapeHtml(post.title)}</h1>
    ${postMeta(post)}
    ${tagList(post.tags)}
  </header>
  <div class="prose">
${post.html}
  </div>
</article>`;
  return layout({ title: post.title, description: post.description, path: post.path, content, ogType: 'article' });
}

export function staticPage(page) {
  const content = `<article class="post">
  <header class="post__header"><h1 class="post__title">${escapeHtml(page.title)}</h1></header>
  <div class="prose">
${page.html}
  </div>
</article>`;
  return layout({ title: page.title, description: page.description, path: page.path, content });
}
