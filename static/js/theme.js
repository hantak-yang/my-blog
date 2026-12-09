// 다크 모드 토글. 첫 테마 적용은 <head>의 인라인 스크립트가 이미 했다.
(() => {
  const root = document.documentElement;
  const button = document.querySelector('.theme-toggle');
  if (!button) return;

  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const currentTheme = () => root.dataset.theme ?? (media.matches ? 'dark' : 'light');

  const sync = () => {
    button.setAttribute('aria-pressed', String(currentTheme() === 'dark'));
  };

  button.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      // 사생활 보호 모드 등에서 저장이 막혀도 이번 페이지에는 적용된다.
    }
    sync();
  });

  // 저장된 선택이 없을 때 운영체제 설정이 바뀌면 버튼 상태도 따라간다.
  media.addEventListener('change', sync);
  sync();
})();
