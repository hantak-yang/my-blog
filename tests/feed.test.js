import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rssFeed, sitemap } from '../src/templates/feed.js';
import { toRfc822 } from '../src/lib/utils.js';

const post = {
  title: 'A & B <제목>',
  date: '2026-12-09',
  tags: ['css', '다크모드'],
  path: '/posts/a/',
  html: '<p>본문 & <strong>강조</strong></p>',
};

test('RFC 822 날짜는 시간대를 반영해 UTC로 바꾼다', () => {
  assert.equal(toRfc822('2026-12-09', '+09:00'), 'Tue, 08 Dec 2026 15:00:00 GMT');
  assert.equal(toRfc822('2026-12-09'), 'Wed, 09 Dec 2026 00:00:00 GMT');
});

test('잘못된 날짜는 실패한다', () => {
  assert.throws(() => toRfc822('2026-13-45'), /2026-13-45/);
});

test('RSS는 제목과 본문 HTML을 이스케이프한다', () => {
  const feed = rssFeed([post]);
  assert.match(feed, /<title>A &amp; B &lt;제목&gt;<\/title>/);
  assert.match(feed, /<description>&lt;p&gt;본문 &amp; &lt;strong&gt;/);
  assert.ok(!feed.includes('<strong>'));
});

test('RSS 항목에 절대 링크, guid, 태그가 들어간다', () => {
  const feed = rssFeed([post]);
  assert.match(feed, /<link>https?:\/\/[^<]+\/posts\/a\/<\/link>/);
  assert.match(feed, /<guid isPermaLink="true">/);
  assert.match(feed, /<category>다크모드<\/category>/);
});

test('RSS는 최근 20개까지만 넣는다', () => {
  const posts = Array.from({ length: 25 }, (_, i) => ({ ...post, path: `/posts/p${i}/` }));
  assert.equal(rssFeed(posts).match(/<item>/g).length, 20);
});

test('sitemap은 한글 경로를 인코딩하고 lastmod를 넣는다', () => {
  const xml = sitemap([{ path: '/tags/다크모드/' }, { path: '/posts/a/', date: '2026-12-09' }]);
  assert.match(xml, /\/tags\/%EB%8B%A4%ED%81%AC%EB%AA%A8%EB%93%9C\/<\/loc>/);
  assert.match(xml, /<lastmod>2026-12-09<\/lastmod>/);
});
