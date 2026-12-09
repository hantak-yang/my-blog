import { SITE, absoluteUrl } from '../config.js';
import { escapeHtml } from '../lib/escape.js';
import { toRfc822 } from '../lib/utils.js';

const FEED_LIMIT = 20;

// XML에서도 & < > " '만 바꾸면 되므로 HTML 이스케이프를 그대로 쓴다.
const xml = escapeHtml;

/** RSS 2.0 피드. 본문 전체를 description에 넣어 피드 리더에서 바로 읽히게 한다. */
export function rssFeed(posts) {
  const items = posts
    .slice(0, FEED_LIMIT)
    .map((post) => {
      const link = absoluteUrl(post.path);
      const categories = post.tags.map((tag) => `      <category>${xml(tag)}</category>`).join('\n');
      return `    <item>
      <title>${xml(post.title)}</title>
      <link>${xml(link)}</link>
      <guid isPermaLink="true">${xml(link)}</guid>
      <pubDate>${toRfc822(post.date, SITE.timezoneOffset)}</pubDate>
${categories ? `${categories}\n` : ''}      <description>${xml(post.html)}</description>
    </item>`;
    })
    .join('\n');

  const lastBuild = posts.length > 0 ? `\n    <lastBuildDate>${toRfc822(posts[0].date, SITE.timezoneOffset)}</lastBuildDate>` : '';

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(SITE.title)}</title>
    <link>${xml(absoluteUrl('/'))}</link>
    <description>${xml(SITE.description)}</description>
    <language>${xml(SITE.lang)}</language>${lastBuild}
    <atom:link href="${xml(absoluteUrl('/feed.xml'))}" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`;
}

/** sitemap.xml. entries는 { path, date? } 목록. */
export function sitemap(entries) {
  const urls = entries
    .map(({ path, date }) => {
      const lastmod = date ? `<lastmod>${xml(date)}</lastmod>` : '';
      return `  <url><loc>${xml(absoluteUrl(path))}</loc>${lastmod}</url>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}
