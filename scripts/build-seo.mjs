import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
const origin = 'https://madeoka1stone.com/';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage();
  await page.goto(new URL('index.html?build-language=en', dist).href);
  const html = await page.evaluate((origin) => {
    if (document.documentElement.lang !== 'en') throw new Error('English translation unavailable');
    const title = 'Made Oka (madeoka1stone) — Web Developer in Bali';
    const description = 'Portfolio of I Made Oka Vivikananda, a web developer in Bali, Indonesia. Explore LPD Desa Adat Sebatu and RuangRupa Furniture, skills and CV.';
    document.title = title;
    for (const [selector, content] of [
      ['meta[name="description"]', description],
      ['meta[property="og:title"]', title],
      ['meta[property="og:description"]', description],
      ['meta[property="og:locale"]', 'en_US'],
      ['meta[property="og:image:alt"]', 'Made Oka, web developer in Bali'],
      ['meta[property="og:url"]', origin + 'en/'],
      ['meta[name="twitter:title"]', title],
      ['meta[name="twitter:description"]', description]
    ]) document.querySelector(selector).content = content;
    document.querySelector('link[rel="canonical"]').href = origin + 'en/';
    const schema = document.querySelector('script[type="application/ld+json"]');
    const person = JSON.parse(schema.textContent);
    person.url = origin + 'en/';
    person.jobTitle = 'Web Developer & Entrepreneur';
    schema.textContent = JSON.stringify(person, null, 2);
    for (const element of document.querySelectorAll('[src^="assets/"], [href^="assets/"]')) {
      const attribute = element.hasAttribute('src') ? 'src' : 'href';
      element.setAttribute(attribute, '../' + element.getAttribute(attribute));
    }
    document.querySelector('[data-language="id"]').href = '../';
    document.querySelector('[data-language="en"]').href = './';
    document.querySelector('script[src="language.js"]').remove();
    document.querySelector('script[src="project-request.js"]').setAttribute('src', '../project-request.js');
    document.querySelectorAll('#project-request button[type="submit"]').forEach(button => button.disabled = true);
    document.querySelectorAll('.reveal.on').forEach(element => element.classList.remove('on'));
    return '<!doctype html>\n' + document.documentElement.outerHTML;
  }, origin);
  await mkdir(new URL('en/', dist), { recursive: true });
  await writeFile(new URL('en/index.html', dist), html, 'utf8');
  const alternates = [
    ['id', origin], ['en', origin + 'en/'], ['x-default', origin]
  ];
  const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
    alternates.slice(0, 2).map(([, url]) => '  <url>\n    <loc>' + url + '</loc>\n' +
      alternates.map(([lang, href]) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`).join('\n') +
      '\n  </url>').join('\n') + '\n</urlset>\n';
  await writeFile(new URL('sitemap.xml', dist), sitemap, 'utf8');
  console.log('SEO bilingual: halaman EN dan sitemap ID/EN diperbarui.');
} finally {
  await browser.close();
}
