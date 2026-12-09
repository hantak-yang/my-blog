// 사이트 전역 설정.
// BASE_PATH: GitHub Pages처럼 하위 경로(/repo-name)에 배포할 때 링크 앞에 붙이는 경로.
// SITE_URL: RSS·sitemap·canonical에 쓰는 절대 주소(BASE_PATH 포함). 배포 워크플로가 넣어 준다.
const basePath = (process.env.BASE_PATH ?? '').replace(/\/+$/, '');
const siteUrl = (process.env.SITE_URL ?? `http://localhost:${process.env.PORT ?? 3000}${basePath}`).replace(/\/+$/, '');

export const SITE = {
  title: '나만의 블로그',
  description: '배우고 만든 것을 기록합니다.',
  author: '한탁',
  lang: 'ko',
  // 머리말 날짜(YYYY-MM-DD)를 RSS 시각으로 바꿀 때 쓰는 시간대
  timezoneOffset: '+09:00',
  basePath,
  siteUrl,
};

// 사이트 안의 경로('/posts/a/')를 basePath를 붙인 링크로 바꾼다.
export function url(path) {
  return `${SITE.basePath}${path}`;
}

// 사이트 안의 경로를 https://... 절대 주소로 바꾼다. sitemap·RSS 규격에 맞게 한글 경로는 퍼센트 인코딩한다.
export function absoluteUrl(path) {
  return `${SITE.siteUrl}${encodeURI(path)}`;
}
