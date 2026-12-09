import { test } from 'node:test';
import assert from 'node:assert/strict';
import { render } from '../src/lib/markdown.js';

// marked 자체 문법은 테스트하지 않는다. 우리가 바꾼 동작만 확인한다.

test('제목에 slug id를 붙인다', () => {
  assert.equal(render('## Hello **World**'), '<h2 id="hello-world">Hello <strong>World</strong></h2>\n');
});

test('한글 제목 id를 만든다', () => {
  assert.match(render('# 다크 모드'), /id="다크-모드"/);
});

test('같은 글 안의 중복 제목에 -2, -3을 붙인다', () => {
  const html = render('## 같음\n\n## 같음\n\n## 같음');
  assert.match(html, /id="같음"/);
  assert.match(html, /id="같음-2"/);
  assert.match(html, /id="같음-3"/);
});

test('다른 글끼리는 id 카운트가 섞이지 않는다', () => {
  render('## 제목');
  assert.match(render('## 제목'), /id="제목"/);
});

test('이미지에 loading="lazy"를 붙인다', () => {
  assert.match(render('![설명](a.png)'), /<img src="a.png" alt="설명" loading="lazy">/);
});

test('블록 원시 HTML을 이스케이프한다', () => {
  const html = render('<script>alert(1)</script>');
  assert.ok(!html.includes('<script>'));
  assert.match(html, /&lt;script&gt;/);
});

test('인라인 원시 HTML을 이스케이프한다', () => {
  const html = render('글 <img src=x onerror=alert(1)> 끝');
  assert.ok(!html.includes('<img'));
  assert.match(html, /&lt;img/);
});

test('javascript: 링크는 텍스트만 남긴다', () => {
  assert.equal(render('[클릭](javascript:alert(1))'), '<p>클릭</p>\n');
});

test('대소문자·공백으로 우회한 스킴도 막는다', () => {
  assert.ok(!render('[x](JaVaScRiPt:alert(1))').includes('<a'));
  assert.ok(!render('[x](<java\tscript:alert(1)>)').includes('<a'));
});

test('data: 이미지는 대체 텍스트만 남긴다', () => {
  assert.equal(render('![그림](data:image/png;base64,AAAA)'), '<p>그림</p>\n');
});

test('허용하는 URL은 링크로 남긴다', () => {
  for (const href of ['https://a.com', 'http://a.com', 'mailto:a@b.c', '#top', '/posts/a/', 'b.html', '../c']) {
    assert.match(render(`[x](${href})`), /<a href=/, href);
  }
});
