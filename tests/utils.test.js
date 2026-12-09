import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slugify, slugFromFileName, formatDate, readingMinutes } from '../src/lib/utils.js';
import { escapeHtml } from '../src/lib/escape.js';

test('slugify', () => {
  assert.equal(slugify('Hello, World!'), 'hello-world');
  assert.equal(slugify('  다크 모드  만들기 '), '다크-모드-만들기');
  assert.equal(slugify('C++ & JS'), 'c-js');
});

test('파일 이름에서 날짜를 뺀 slug', () => {
  assert.equal(slugFromFileName('2026-12-09-hello-world.md'), 'hello-world');
  assert.equal(slugFromFileName('no-date.md'), 'no-date');
});

test('날짜 형식', () => {
  assert.equal(formatDate('2026-01-05'), '2026년 1월 5일');
});

test('읽기 시간은 최소 1분', () => {
  assert.equal(readingMinutes('<p>짧음</p>'), 1);
  assert.equal(readingMinutes(`<p>${'가'.repeat(1500)}</p>`), 3);
});

test('escapeHtml', () => {
  assert.equal(escapeHtml(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  assert.equal(escapeHtml(undefined), '');
});
