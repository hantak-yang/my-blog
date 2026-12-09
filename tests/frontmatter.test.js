import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseFrontmatter, validatePost } from '../src/lib/frontmatter.js';

test('key: value를 읽고 본문을 분리한다', () => {
  const { data, body } = parseFrontmatter('---\ntitle: 안녕\ndate: 2026-12-09\n---\n본문');
  assert.deepEqual(data, { title: '안녕', date: '2026-12-09' });
  assert.equal(body, '본문');
});

test('한 줄 배열을 읽는다', () => {
  const { data } = parseFrontmatter('---\ntags: [a, b c, "d, e"]\n---\n');
  assert.deepEqual(data.tags, ['a', 'b c', 'd, e']);
});

test('빈 배열을 읽는다', () => {
  assert.deepEqual(parseFrontmatter('---\ntags: []\n---\n').data.tags, []);
});

test('따옴표 문자열에서 따옴표를 벗긴다', () => {
  const { data } = parseFrontmatter(`---\na: "콜론: 포함"\nb: 'x'\n---\n`);
  assert.equal(data.a, '콜론: 포함');
  assert.equal(data.b, 'x');
});

test('true/false를 불리언으로 읽는다', () => {
  const { data } = parseFrontmatter('---\ndraft: true\nother: false\n---\n');
  assert.equal(data.draft, true);
  assert.equal(data.other, false);
});

test('CRLF 줄바꿈도 읽는다', () => {
  const { data, body } = parseFrontmatter('---\r\ntitle: 윈도우\r\n---\r\n본문');
  assert.equal(data.title, '윈도우');
  assert.equal(body, '본문');
});

test('머리말이 없으면 파일 이름과 함께 실패한다', () => {
  assert.throws(() => parseFrontmatter('본문만', 'a.md'), /a\.md/);
});

test('읽을 수 없는 줄은 파일 이름과 줄 번호로 실패한다', () => {
  assert.throws(() => parseFrontmatter('---\ntitle: x\n이상한 줄\n---\n', 'b.md'), /b\.md:3/);
});

test('title이나 date가 없으면 실패한다', () => {
  assert.throws(() => validatePost({ date: '2026-12-09' }, 'c.md'), /c\.md.*title/);
  assert.throws(() => validatePost({ title: 'x' }, 'c.md'), /c\.md.*date/);
});

test('date 형식이 틀리면 실패한다', () => {
  assert.throws(() => validatePost({ title: 'x', date: '2026/12/09' }, 'd.md'), /YYYY-MM-DD/);
});

test('기본값을 채운다', () => {
  assert.deepEqual(validatePost({ title: 'x', date: '2026-12-09', tags: 'css' }, 'e.md'), {
    title: 'x',
    date: '2026-12-09',
    tags: ['css'],
    description: '',
    draft: false,
  });
});
