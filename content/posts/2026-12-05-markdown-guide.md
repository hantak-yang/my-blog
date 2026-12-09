---
title: 마크다운 문법 확인용 글
date: 2026-12-05
tags: [마크다운, 블로그]
description: 제목, 목록, 표, 코드 블록, 인용 등 마크다운 요소가 어떻게 보이는지 확인합니다.
---

이 글은 스타일 확인용입니다. 각 요소가 라이트·다크 모드에서 어떻게 보이는지 확인할 때 씁니다.

## 글자 꾸미기

**굵게**, *기울임*, ~~취소선~~, `인라인 코드`, [외부 링크](https://developer.mozilla.org/ko/).

## 목록

1. 첫 번째
2. 두 번째
   - 중첩 항목
   - 또 다른 항목
3. 세 번째

- [x] 완료한 일
- [ ] 아직 안 한 일

## 표

| 항목 | 설명 | 비고 |
| --- | --- | --- |
| 빌드 | `npm run build` | dist/ 생성 |
| 개발 서버 | `npm run dev` | 자동 재빌드 |
| 테스트 | `npm test` | node:test |

## 코드 블록

```js
export function slugify(text) {
  return text.toLowerCase().trim().replace(/\s+/g, '-');
}
```

아주 긴 줄은 가로로 스크롤됩니다:

```text
https://example.com/a/very/long/path/that/should/scroll/horizontally/instead/of/breaking/the/page/layout/on/small/screens
```

## 인용

> 좋은 글은 짧은 문장에서 시작한다.

## 긴 URL

https://example.com/this/is/a/very/long/url/that/must/wrap/on/narrow/screens/without/overflowing/the/page

## 같은 제목

## 같은 제목

위 두 제목은 `id`가 `같은-제목`, `같은-제목-2`로 따로 붙습니다.
