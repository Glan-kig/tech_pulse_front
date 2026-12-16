import { access, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const siteUrl = (process.env.SITEMAP_SITE_URL || 'https://tech-pulse-front.glenkig40.workers.dev').replace(/\/+$/, '');
const apiBaseUrl = process.env.SITEMAP_API_URL || process.env.VITE_API_URL;
const sitemapPath = fileURLToPath(new URL('../public/sitemap.xml', import.meta.url));
const articleIds = new Set();
let shouldWriteSitemap = true;

if (apiBaseUrl) {
  const articlesUrl = new URL('articles/', `${apiBaseUrl.replace(/\/+$/, '')}/`);
  let pageUrl = new URL(articlesUrl);
  pageUrl.searchParams.set('page', '1');
  pageUrl.searchParams.set('page_size', '100');
  const visitedPages = new Set();

  while (pageUrl) {
    if (visitedPages.has(pageUrl.href)) {
      throw new Error(`Articles API repeated pagination URL: ${pageUrl}`);
    }
    if (visitedPages.size >= 1000) {
      throw new Error('Articles API pagination exceeded 1000 pages.');
    }
    visitedPages.add(pageUrl.href);

    const response = await fetch(pageUrl);
    if (!response.ok) {
      throw new Error(`Articles API returned ${response.status} for ${pageUrl}`);
    }

    const data = await response.json();
    if (!Array.isArray(data.results)) {
      throw new Error('Articles API response must contain a results array.');
    }

    for (const article of data.results) {
      const id = String(article.id ?? '');
      if (/^\d+$/.test(id)) articleIds.add(id);
    }

    if (!data.next) break;

    pageUrl = new URL(data.next, pageUrl);
    if (pageUrl.origin !== articlesUrl.origin) {
      throw new Error('Articles API pagination link changed origin.');
    }
  }
} else {
  console.warn('SITEMAP_API_URL or VITE_API_URL is not set; generating a sitemap with the homepage only.');
  try {
    await access(sitemapPath);
    shouldWriteSitemap = false;
    console.log('Keeping the existing public/sitemap.xml unchanged.');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

const urls = [`${siteUrl}/`, ...[...articleIds].map((id) => `${siteUrl}/article/${id}`)];
const xmlUrls = urls.map((url) => `  <url>\n    <loc>${url}</loc>\n  </url>`).join('\n');
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xmlUrls}\n</urlset>\n`;

if (shouldWriteSitemap) {
  await writeFile(sitemapPath, sitemap, 'utf8');
  console.log(`Generated sitemap with ${urls.length} URL(s) at ${sitemapPath}`);
}