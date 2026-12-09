---
title: CSS 변수로 다크 모드 만들기
date: 2026-12-09
tags: [css, 다크모드]
description: prefers-color-scheme과 data-theme 속성을 함께 써서 깜박임 없는 다크 모드를 만드는 방법.
---

이 블로그의 다크 모드는 CSS 변수 몇 개와 아주 짧은 스크립트로 동작합니다.

## 색은 의미 이름으로

컴포넌트는 `#ffffff` 같은 값 대신 `--color-bg` 같은 의미 이름만 씁니다. 그래서 테마를 바꿀 때 변수 값만 바꾸면 됩니다.

```css
:root {
  --color-bg: #ffffff;
  --color-text: #1f2328;
}

:root[data-theme="dark"] {
  --color-bg: #0f1115;
  --color-text: #e6e8eb;
}
```

## 운영체제 설정 따르기

저장된 선택이 없으면 `prefers-color-scheme` 미디어 쿼리를 따릅니다. 사용자가 버튼을 누르면 `localStorage`에 저장하고 그 값을 우선합니다.

## 깜박임 막기

페이지가 그려지기 전에 테마를 정해야 흰 화면이 번쩍이지 않습니다. 그래서 `<head>` 안, CSS보다 앞에 몇 줄짜리 스크립트를 인라인으로 넣었습니다.

## 명암비

본문과 배경의 명암비는 WCAG AA 기준인 4.5:1 이상으로 맞췄습니다. 다크 모드에서도 순수 검정 대신 짙은 회색을 써서 눈의 피로를 줄입니다.
