// 사이트 전역 설정. BASE_PATH는 GitHub Pages처럼 하위 경로(/repo-name)에 배포할 때 쓴다.
const basePath = (process.env.BASE_PATH ?? '').replace(/\/+$/, '');

export const SITE = {
  title: '나만의 블로그',
  description: '배우고 만든 것을 기록합니다.',
  author: '한탁',
  lang: 'ko',
  basePath,
};

// 사이트 안의 경로('/posts/a/')를 basePath를 붙인 링크로 바꾼다.
export function url(path) {
  return `${SITE.basePath}${path}`;
}
