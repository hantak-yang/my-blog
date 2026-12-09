import { SITE, url, absoluteUrl } from '../config.js';
import { escapeHtml, escapeAttr } from '../lib/escape.js';

// <head>에 인라인으로 넣어 CSS보다 먼저 테마를 적용한다(깜박임 방지).
const THEME_BOOT = `(function(){var d=document.documentElement;d.classList.replace('no-js','js');try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')d.dataset.theme=t;}catch(e){}})();`;

const SUN_MOON_ICON = `<svg class="theme-toggle__icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.39 5.39 0 0 1-4.4 2.26 5.4 5.4 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z"/></svg>`;

/**
 * 모든 페이지의 공통 틀.
 * @param {{ title?: string, description?: string, path: string, content: string, ogType?: string }} page
 */
export function layout({ title, description, path, content, ogType = 'website' }) {
  const fullTitle = title ? `${title} | ${SITE.title}` : SITE.title;
  const desc = description || SITE.description;

  return `<!DOCTYPE html>
<html lang="${SITE.lang}" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(fullTitle)}</title>
<meta name="description" content="${escapeAttr(desc)}">
<meta property="og:title" content="${escapeAttr(title || SITE.title)}">
<meta property="og:description" content="${escapeAttr(desc)}">
<meta property="og:type" content="${escapeAttr(ogType)}">
<meta property="og:site_name" content="${escapeAttr(SITE.title)}">
<meta property="og:url" content="${escapeAttr(absoluteUrl(path))}">
<link rel="canonical" href="${escapeAttr(absoluteUrl(path))}">
<link rel="alternate" type="application/rss+xml" title="${escapeAttr(SITE.title)}" href="${url('/feed.xml')}">
<script>${THEME_BOOT}</script>
<link rel="stylesheet" href="${url('/css/tokens.css')}">
<link rel="stylesheet" href="${url('/css/base.css')}">
<link rel="stylesheet" href="${url('/css/layout.css')}">
<script src="${url('/js/theme.js')}" defer></script>
</head>
<body>
<a class="skip-link" href="#main">본문으로 건너뛰기</a>
<header class="site-header">
  <div class="site-header__inner">
    <a class="site-header__title" href="${url('/')}">${escapeHtml(SITE.title)}</a>
    <nav class="site-nav" aria-label="주 메뉴">
      <a class="site-nav__link" href="${url('/')}"${path === '/' ? ' aria-current="page"' : ''}>글</a>
      <a class="site-nav__link" href="${url('/about/')}"${path === '/about/' ? ' aria-current="page"' : ''}>소개</a>
      <button type="button" class="theme-toggle" aria-label="다크 모드 전환" aria-pressed="false">${SUN_MOON_ICON}</button>
    </nav>
  </div>
</header>
<main id="main" class="site-main">
${content}
</main>
<footer class="site-footer">
  <p>© ${new Date().getFullYear()} ${escapeHtml(SITE.author)} · <a href="${url('/feed.xml')}">RSS</a></p>
</footer>
</body>
</html>
`;
}
