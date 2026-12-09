# CLAUDE.md

이 파일은 이 저장소에서 작업하는 Claude(및 사람)를 위한 작업 지침이다. 코드를 바꾸기 전에 읽고, 규칙을 바꿀 일이 생기면 이 파일도 함께 고친다.

## 1. 프로젝트 개요

- **무엇:** `content/posts/`의 마크다운(.md) 파일을 읽어 정적 HTML 블로그(`dist/`)를 생성하는 정적 사이트 생성기.
- **핵심 제약:** 프레임워크 없이 **순수 HTML, CSS, JavaScript**만 사용한다. React, Vue, Svelte, Tailwind, Bootstrap, 템플릿 엔진(EJS, Handlebars 등), 번들러(Webpack, Vite 등)를 쓰지 않는다.
- **디자인 목표:** 깔끔하고 읽기 좋은 글 중심 디자인, 다크 모드 지원, 모바일 반응형.

### 빌드 방식 (전제)

마크다운을 HTML로 바꾸는 작업은 **빌드 시점에 Node.js 스크립트**로 한다. Node.js는 런타임일 뿐 프레임워크가 아니며, 코드는 모두 순수 JavaScript다.

이렇게 정한 이유:

- 브라우저에서 런타임에 `.md`를 `fetch`해 변환하는 방식은 `file://`로 열면 브라우저 보안 정책 때문에 동작하지 않아 어차피 로컬 서버가 필요하다.
- 런타임 변환은 JavaScript가 꺼진 환경에서 빈 페이지가 되고, 검색 엔진·RSS·링크 미리보기에 불리하다.
- 빌드 결과물(`dist/`)은 순수 정적 파일이라 GitHub Pages, Netlify 등 어디에나 그대로 올릴 수 있다.

브라우저에서 실행되는 JavaScript는 **테마 토글 같은 작은 기능에만** 쓴다. 본문은 JavaScript 없이도 완전히 읽혀야 한다.

## 2. 자주 쓰는 명령

Node.js **22 이상**을 전제로 한다(내장 `node:test`, `node --watch`, `fs.cpSync` 사용).

```bash
npm run build   # content/ → dist/ 생성 (node src/build.js)
npm run dev     # 파일 변경 감지 재빌드 + 로컬 서버 (node src/dev.js)
npm test        # 단위 테스트 (node --test "tests/**/*.test.js")
```

`package.json`의 `dependencies`에는 `marked` 하나만 둔다(5절). 그 밖의 의존성을 추가해야 할 것 같으면 먼저 사용자에게 묻는다. 개발용 도구(린터, 포매터 등)도 마찬가지다.

## 3. 디렉터리 구조

```
my-blog/
├── CLAUDE.md
├── package.json            # dependencies는 marked 하나뿐
├── content/
│   ├── posts/              # 글: YYYY-MM-DD-slug.md
│   └── pages/              # 고정 페이지: about.md 등
├── src/
│   ├── build.js            # 빌드 진입점
│   ├── dev.js              # 감시 + node:http 정적 서버
│   ├── config.js           # 사이트 제목·설명·BASE_PATH·SITE_URL 등 전역 설정
│   ├── lib/
│   │   ├── markdown.js     # marked를 감싸는 유일한 모듈 (5절)
│   │   ├── frontmatter.js  # 머리말 파싱
│   │   ├── escape.js       # HTML/속성 이스케이프
│   │   └── utils.js        # slug, 날짜 포맷, 읽기 시간 등
│   └── templates/          # 템플릿 리터럴을 반환하는 JS 함수
│       ├── layout.js       # <html>, <head>, 헤더, 푸터
│       ├── post.js
│       ├── index.js        # 글 목록, 404
│       ├── tag.js          # 태그별 목록
│       ├── feed.js         # RSS(feed.xml), sitemap.xml
│       └── partials.js     # 글 목록·태그·메타 등 공통 조각
├── static/                 # dist/에 그대로 복사
│   ├── css/
│   │   ├── tokens.css      # 색·글꼴·간격 CSS 변수 (유일한 값 정의 위치)
│   │   ├── base.css        # 리셋, 타이포그래피, 본문 요소
│   │   └── layout.css      # 헤더, 목록, 글 레이아웃, 반응형
│   ├── js/
│   │   └── theme.js        # 다크 모드 토글
│   └── images/
├── tests/                  # node:test 단위 테스트
└── dist/                   # 빌드 결과물 (git에 커밋하지 않음)
```

### 글 파일 형식

```markdown
---
title: 글 제목
date: 2026-12-09
tags: [javascript, css]
description: 목록과 meta description에 쓰는 한두 문장 요약
draft: false
---

본문...
```

- 머리말은 YAML의 **작은 부분집합**만 지원한다: `key: value`, `key: [a, b]`, 따옴표 문자열. 전체 YAML 파서를 만들지 않는다.
- `title`과 `date`는 필수. 없으면 빌드를 실패시키고 파일 이름을 출력한다(조용히 넘어가지 않는다).
- `draft: true`인 글은 빌드에서 제외한다.
- URL은 `/posts/<slug>/`이며 slug는 파일 이름에서 날짜를 뺀 부분이다.

## 4. 코딩 규칙

### JavaScript

- ES 모듈(`import`/`export`)을 쓴다. `package.json`에 `"type": "module"`.
- 내장 모듈은 `node:` 접두사로 가져온다 (`import fs from 'node:fs'`).
- 들여쓰기 2칸, 세미콜론 사용, 작은따옴표. 변수는 `const` 우선, 필요할 때만 `let`, `var` 금지.
- 함수는 작고 순수하게 유지한다. 파일 읽기·쓰기는 `build.js`에 모으고 `lib/`의 함수는 문자열을 받아 문자열을 반환하게 해서 테스트하기 쉽게 한다.
- 이름: 변수·함수는 `camelCase`, 파일은 `kebab-case.js`, 상수는 `UPPER_SNAKE_CASE`.
- 주석은 "무엇"이 아니라 "왜"를 쓴다. 정규식에는 무엇을 잡는지 한 줄 주석을 단다.
- 에러는 삼키지 않는다. 어느 파일의 몇 번째 줄에서 문제가 났는지 메시지에 넣는다.

### HTML 출력

- 시맨틱 요소를 쓴다: `<header>`, `<nav>`, `<main>`, `<article>`, `<time datetime="...">`, `<footer>`.
- `<html lang="ko">`, `<meta name="viewport" content="width=device-width, initial-scale=1">`를 모든 페이지에 넣는다.
- 템플릿에 값을 넣을 때는 **반드시 `escape.js`를 거친다.** 이스케이프하지 않아도 되는 것은 마크다운 파서가 만든 본문 HTML 하나뿐이다.
- 페이지마다 `<title>`, `meta description`, 기본 Open Graph 태그(`og:title`, `og:description`)를 넣는다.

### CSS

- 색, 글꼴, 간격, 반경 값은 `tokens.css`의 CSS 변수로만 정의한다. 다른 파일에 색상 코드(`#fff`, `rgb()`)를 직접 쓰지 않는다.
- 클래스 이름은 짧은 BEM 스타일: `.post-list`, `.post-list__item`, `.post-list__item--featured`.
- `!important`와 ID 선택자 스타일링을 쓰지 않는다.
- 모바일 우선: 기본 스타일은 좁은 화면 기준, 넓은 화면은 `min-width` 미디어 쿼리로 덧붙인다.

### 테스트

- `node:test`와 `node:assert`만 쓴다.
- 머리말 파서는 지원하는 형식마다, 마크다운은 우리가 재정의한 동작마다(5절) 입력 → 기대 출력 테스트를 하나 이상 둔다. 버그를 고칠 때는 그 버그를 재현하는 테스트를 먼저 추가한다.

## 5. 마크다운 파싱

### 결정: `marked` 라이브러리 사용 (2026-12-09 사용자 결정)

직접 파서를 작성하는 대신 [`marked`](https://marked.js.org/)를 쓴다. 이 프로젝트의 **유일한 런타임 의존성**이다.

- 근거: CommonMark/GFM 대부분을 지원하고, 자체 의존성이 없는 단일 패키지다. 프레임워크가 아니라 라이브러리이므로 "프레임워크 없이" 요구와 충돌하지 않는다.
- 설치: `npm install marked`. `package-lock.json`을 커밋해 버전을 고정한다. 작성 시점 최신은 18.x(Node 20 이상 요구)이며, 메이저 버전을 올릴 때는 변경 내역을 읽고 테스트를 돌린 뒤 올린다.
- 빌드 시점(Node.js)에서만 쓴다. 브라우저로 보내지 않는다.

### 감싸는 모듈

`marked`는 `src/lib/markdown.js`에서만 import한다. 이 모듈은 `render(markdownString) → htmlString` 하나만 내보낸다. 다른 파일은 `marked`를 직접 부르지 않는다. 나중에 파서를 바꿔도 `build.js`와 템플릿은 건드리지 않게 하기 위해서다.

### 설정 규칙

- `marked.use({ gfm: true })` 기본값을 쓴다(표, 취소선, 자동 링크 포함).
- 전역 `marked` 인스턴스에 설정을 쌓지 말고 `new Marked(...)`로 인스턴스를 만들어 쓴다. 테스트 사이에 설정이 새지 않게 하기 위해서다.
- 아래 동작은 **추가 패키지 없이 `renderer` 재정의로** 구현한다. 확장 패키지(`marked-*`)를 더 넣고 싶으면 사용자에게 먼저 묻는다.
  - **제목 `id`:** `marked`는 v8부터 제목에 `id`를 붙이지 않는다. `heading` 렌더러를 재정의해 `utils.js`의 slug 함수로 `id`를 만들고, 같은 글 안에서 중복되면 `-2`, `-3`을 붙인다.
  - **이미지:** `image` 렌더러를 재정의해 `loading="lazy"`를 붙인다.
  - **코드 블록:** 기본 출력(`<pre><code class="language-xxx">`)을 그대로 둔다. 구문 강조는 1단계에서 하지 않는다.

### 보안 (중요)

`marked`는 출력 HTML을 **정화(sanitize)하지 않는다.** 공식 문서도 별도 정화 라이브러리를 쓰라고 경고한다. 기본 상태에서는 마크다운 안의 원시 HTML(`<script>`, `onerror=` 등)과 `javascript:` 링크가 그대로 출력된다.

이 프로젝트의 판단:
- 글은 저자 본인만 쓰므로 위험은 낮다. 하지만 복사해 붙인 글이나 실수로 넣은 HTML이 그대로 실행되는 것은 막는다.
- Node에서 DOMPurify를 쓰려면 jsdom이 함께 필요해 의존성이 크게 늘어난다. 그래서 정화 라이브러리 대신 **렌더러 재정의로 막는다:**
  - `html` 렌더러를 재정의해 원시 HTML을 이스케이프된 텍스트로 출력한다(원시 HTML 통과 비활성화).
  - `link`, `image` 렌더러에서 URL을 검사해 `http:`, `https:`, `mailto:`, `#`, 상대 경로만 허용한다. 그 밖의 스킴(`javascript:`, `data:` 등)은 링크를 빼고 텍스트만 남긴다.
- 원시 HTML 통과가 필요해지면(예: 영상 임베드) 이 결정을 다시 사용자와 논의한다.

### 테스트

`tests/markdown.test.js`에는 `marked` 자체의 문법 동작을 다시 테스트하지 않는다. **우리가 바꾼 동작만** 테스트한다: 제목 `id`와 중복 처리, 이미지 `loading`, 원시 HTML 이스케이프, 위험한 URL 차단.

## 6. 디자인 가이드

### 타이포그래피

- 웹폰트 없이 시스템 글꼴을 쓴다(외부 요청 없음, 빠름):
  ```css
  --font-sans: system-ui, -apple-system, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif;
  --font-mono: ui-monospace, "SF Mono", Consolas, "D2Coding", monospace;
  ```
- 본문: `font-size: 1.0625rem`(17px) 기준, `line-height: 1.75`. 한글은 영문보다 줄 간격이 넉넉해야 읽기 편하다.
- 한글 줄바꿈: 본문에 `word-break: keep-all; overflow-wrap: break-word;` (단어 중간에서 끊기지 않게, 긴 URL은 넘치지 않게).
- 본문 폭: `max-width: 42rem` 안팎(한 줄 약 35~45자). 너무 넓으면 읽기 어렵다.
- 제목 크기는 `clamp()`로 화면 폭에 따라 부드럽게 변하게 한다. 예: `h1 { font-size: clamp(1.75rem, 1.2rem + 2.5vw, 2.5rem); }`
- 문단 간격은 `margin-block`으로 일정하게, 제목 위 여백은 아래 여백보다 크게 해서 제목이 다음 내용에 붙어 보이게 한다.

### 색상 토큰

`tokens.css`에서 의미 기반 이름으로 정의한다. 컴포넌트는 `--color-bg` 같은 의미 토큰만 쓴다.

```css
:root {
  color-scheme: light;
  --color-bg: #ffffff;
  --color-surface: #f6f7f9;      /* 코드 블록, 인용 배경 */
  --color-text: #1f2328;
  --color-text-muted: #59636e;   /* 날짜, 태그, 캡션 */
  --color-border: #d1d9e0;
  --color-accent: #0b62d6;       /* 링크, 포커스 */
  --color-accent-hover: #084ca8;
}
```

다크 모드 값은 아래 "다크 모드"의 선택자에 같은 이름으로 다시 정의한다. 다크 모드 원칙:

- 배경은 순수 검정(`#000`) 대신 짙은 회색(예: `#0f1115`), 본문은 순수 흰색 대신 약간 낮춘 흰색(예: `#e6e8eb`). 대비가 지나치면 눈이 피로하다.
- 강조색은 다크 배경에서 더 밝은 톤으로 바꾼다(예: `#6cb0ff`).
- **본문 텍스트와 배경의 명암비는 WCAG AA(4.5:1) 이상**, 보조 텍스트도 4.5:1을 넘기게 한다. 새 색을 넣으면 명암비를 확인하고 값을 주석에 적는다.

### 다크 모드

동작 규칙:
1. 저장된 선택이 없으면 운영체제 설정(`prefers-color-scheme`)을 따른다.
2. 토글 버튼으로 바꾸면 `localStorage`의 `theme` 키에 `light` 또는 `dark`를 저장하고, 이후에는 이 값이 우선한다.
3. 선택은 `<html data-theme="light|dark">` 속성으로 표시한다.

CSS 선택자 구조:

```css
:root { /* 라이트 값 */ }

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) { color-scheme: dark; /* 다크 값 */ }
}

:root[data-theme="dark"] { color-scheme: dark; /* 다크 값 */ }
```

다크 값이 두 곳에 중복되는 것은 순수 CSS로 이 동작을 구현할 때 피하기 어렵다. 두 블록은 항상 같이 고친다.

깜박임(FOUC) 방지:
- 저장된 테마를 적용하는 몇 줄짜리 스크립트를 `<head>` 안, CSS 링크보다 앞에 **인라인으로** 넣는다. 외부 `theme.js`는 `defer`로 불러 토글 버튼 동작만 담당한다.
- `localStorage` 접근은 `try/catch`로 감싼다(일부 브라우저의 사생활 보호 모드에서 예외가 난다).

토글 버튼:
- `<button type="button" aria-label="다크 모드 전환" aria-pressed="true|false">`. 아이콘만 있으면 반드시 `aria-label`을 단다.
- JavaScript가 꺼져 있으면 버튼을 숨긴다(이때는 운영체제 설정만 따른다). `<html class="no-js">`로 시작해 스크립트에서 `js`로 바꾸는 방식이면 된다.

### 기타 디자인 원칙

- 장식보다 여백으로 구분한다. 그림자와 테두리는 최소화한다.
- 링크는 색만으로 구분하지 않고 본문 안에서는 밑줄을 유지한다(`text-underline-offset: 0.2em`).
- 키보드 포커스를 항상 보이게 한다: `:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 2px; }`. `outline: none`만 쓰고 대체 스타일을 빼먹지 않는다.
- `prefers-reduced-motion: reduce`일 때 전환 애니메이션을 끈다.

## 7. 반응형 규칙

- 브레이크포인트는 두 개만 쓴다: `40rem`(640px), `64rem`(1024px). `min-width`로만 쓴다.
- 레이아웃은 한 단(single column)이 기본이다. 사이드바가 필요하면 `64rem` 이상에서만 둔다.
- 좌우 여백: `padding-inline: clamp(1rem, 4vw, 2rem)`.
- 터치 대상(버튼, 메뉴 링크)은 최소 44×44px.
- 이미지와 영상: `max-width: 100%; height: auto;`. 빌드 시 알 수 있으면 `width`/`height` 속성을 넣어 레이아웃 흔들림을 줄인다.
- 코드 블록은 줄바꿈하지 않고 `overflow-x: auto`로 가로 스크롤한다. 페이지 전체가 가로로 넘치면 안 된다.
- 긴 URL과 영단어가 화면을 넘치지 않는지(`overflow-wrap: break-word`) 확인한다.
- 확인 폭: 360px(작은 휴대폰), 768px(태블릿), 1280px(데스크톱). UI를 바꾸면 세 폭과 라이트/다크 두 테마, 총 6가지 조합을 확인한다.

## 8. 작업 시 지켜야 할 것

- 변경을 마치면 `npm test`와 `npm run build`가 통과하는지 확인한다.
- `dist/`는 빌드 결과물이다. 직접 고치지 말고 `src/`, `static/`, `content/`를 고친다.
- 새 의존성 추가, 디렉터리 구조 변경, 이 파일의 규칙 변경은 사용자에게 먼저 묻는다.
- 요구가 애매하면 가장 그럴듯한 해석으로 진행하되, 어떤 해석을 택했는지 밝힌다. 사용자의 생각이 사실과 다르면 돌려 말하지 말고 틀렸다고 말하고 근거를 댄다.
