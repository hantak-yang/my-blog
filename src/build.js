import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter, validatePost } from './lib/frontmatter.js';
import { render } from './lib/markdown.js';
import { slugFromFileName, slugify, readingMinutes } from './lib/utils.js';
import { indexPage, notFoundPage } from './templates/index.js';
import { postPage, staticPage } from './templates/post.js';
import { tagPage } from './templates/tag.js';
import { rssFeed, sitemap } from './templates/feed.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const POSTS_DIR = path.join(ROOT, 'content', 'posts');
const PAGES_DIR = path.join(ROOT, 'content', 'pages');
const STATIC_DIR = path.join(ROOT, 'static');
const OUT_DIR = path.join(ROOT, 'dist');

function readMarkdownFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith('.md'))
    .map((name) => ({ name, source: fs.readFileSync(path.join(dir, name), 'utf8') }));
}

// "/posts/a/" → dist/posts/a/index.html
function writePage(urlPath, html) {
  const file = urlPath.endsWith('.html')
    ? path.join(OUT_DIR, urlPath)
    : path.join(OUT_DIR, urlPath, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

function writeFile(relativePath, content) {
  fs.writeFileSync(path.join(OUT_DIR, relativePath), content);
}

function loadPosts() {
  const seen = new Map();
  const posts = [];
  for (const { name, source } of readMarkdownFiles(POSTS_DIR)) {
    const { data, body } = parseFrontmatter(source, name);
    const meta = validatePost(data, name);
    if (meta.draft) continue;
    const slug = slugFromFileName(name);
    if (seen.has(slug)) {
      throw new Error(`${name}: slug "${slug}"가 ${seen.get(slug)}와 겹칩니다.`);
    }
    seen.set(slug, name);
    const html = render(body);
    posts.push({ ...meta, slug, path: `/posts/${slug}/`, html, minutes: readingMinutes(html) });
  }
  // 최신 글이 먼저. 같은 날짜면 slug 순으로 고정해 빌드 결과가 매번 같게 한다.
  return posts.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

function loadPages() {
  return readMarkdownFiles(PAGES_DIR).map(({ name, source }) => {
    const { data, body } = parseFrontmatter(source, name);
    if (!data.title) throw new Error(`${name}: 머리말에 title이 없습니다.`);
    const slug = name.replace(/\.md$/, '');
    return {
      title: String(data.title),
      description: data.description ? String(data.description) : '',
      path: `/${slug}/`,
      html: render(body),
    };
  });
}

function groupByTag(posts) {
  const tags = new Map();
  for (const post of posts) {
    for (const tag of post.tags) {
      const key = slugify(tag);
      if (!tags.has(key)) tags.set(key, { name: tag, posts: [] });
      tags.get(key).posts.push(post);
    }
  }
  return tags;
}

export function build() {
  const started = performance.now();
  const posts = loadPosts();
  const pages = loadPages();

  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });
  if (fs.existsSync(STATIC_DIR)) fs.cpSync(STATIC_DIR, OUT_DIR, { recursive: true });

  writePage('/', indexPage(posts));
  writePage('/404.html', notFoundPage());
  for (const post of posts) writePage(post.path, postPage(post));
  for (const page of pages) writePage(page.path, staticPage(page));
  const tags = groupByTag(posts);
  for (const [key, { name, posts: tagged }] of tags) writePage(`/tags/${key}/`, tagPage(name, tagged));

  writeFile('feed.xml', rssFeed(posts));
  writeFile('sitemap.xml', sitemap([
    { path: '/', date: posts[0]?.date },
    ...pages.map((page) => ({ path: page.path })),
    ...posts.map((post) => ({ path: post.path, date: post.date })),
    ...[...tags.keys()].map((key) => ({ path: `/tags/${key}/` })),
  ]));

  const ms = Math.round(performance.now() - started);
  console.log(`빌드 완료: 글 ${posts.length}개, 페이지 ${pages.length}개, 태그 ${tags.size}개 (${ms}ms) → dist/`);
}

// 직접 실행했을 때만 빌드한다(테스트에서 import해도 실행되지 않게).
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    build();
  } catch (error) {
    console.error(`빌드 실패: ${error.message}`);
    process.exitCode = 1;
  }
}
