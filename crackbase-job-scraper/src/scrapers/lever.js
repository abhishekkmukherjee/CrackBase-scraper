const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

async function scrape(entry) {
  const slug = entry.slug; // lever org slug
  const url = `https://api.lever.co/v0/postings/${slug}?mode=json`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'CrackBaseScraper/1.0 (https://crackbase.example)'
    }
  });
  if (!res.ok) throw new Error(`Lever request failed: ${res.status}`);
  const data = await res.json();

  const jobs = (Array.isArray(data) ? data : []).map(j => ({
    company: entry.company,
    company_slug: slug,
    title: j.text || '',
    location: j.categories && j.categories.location ? j.categories.location : null,
    job_url: j.hostedUrl || '',
    description: null,
    posted_date: j.createdAt ? new Date(j.createdAt).toISOString().substring(0,10) : null,
    source: 'lever',
    remote: (j.workplaceType || '').toLowerCase().includes('remote') ? true : null,
    city: null,
    tags: null,
    scraped_at: new Date().toISOString()
  }));

  return entry.indiaOnly
    ? jobs.filter(j => (j.location || '').toLowerCase().includes('india'))
    : jobs;
}

module.exports = { scrape };
