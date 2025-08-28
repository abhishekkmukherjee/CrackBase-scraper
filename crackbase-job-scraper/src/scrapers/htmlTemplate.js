const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
const cheerio = require('cheerio');

/**
 * Generic HTML scraper template.
 * Configure selectors in companies.json for type: "html"
 * {
 *   "type": "html",
 *   "company": "ExampleCo",
 *   "slug": "exampleco",
 *   "url": "https://careers.example.com/jobs",
 *   "selectors": {
 *     "list": ".job-card",
 *     "title": ".job-title",
 *     "location": ".job-location",
 *     "link": "a.job-apply"
 *   },
 *   "baseUrl": "https://careers.example.com"
 * }
 */
async function scrape(entry) {
  const res = await fetch(entry.url, {
    headers: {
      'User-Agent': 'CrackBaseScraper/1.0 (https://crackbase.example)'
    }
  });
  if (!res.ok) throw new Error(`HTML request failed: ${res.status}`);
  const html = await res.text();
  const $ = cheerio.load(html);

  const listSel = entry.selectors.list;
  const titleSel = entry.selectors.title;
  const locationSel = entry.selectors.location;
  const linkSel = entry.selectors.link;

  const jobs = [];
  $(listSel).each((_, el) => {
    const title = $(el).find(titleSel).text().trim();
    const location = $(el).find(locationSel).text().trim();
    let href = $(el).find(linkSel).attr('href') || '';
    if (href && entry.baseUrl && href.startsWith('/')) {
      href = entry.baseUrl.replace(/\/$/, '') + href;
    }
    if (title && href) {
      jobs.push({
        company: entry.company,
        company_slug: entry.slug,
        title,
        location: location || null,
        job_url: href,
        description: null,
        posted_date: null,
        source: 'html',
        remote: null,
        city: null,
        tags: null,
        scraped_at: new Date().toISOString()
      });
    }
  });

  return entry.indiaOnly
    ? jobs.filter(j => (j.location || '').toLowerCase().includes('india'))
    : jobs;
}

module.exports = { scrape };
