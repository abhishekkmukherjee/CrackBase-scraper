const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

async function scrape(entry) {
  const slug = entry.slug; // greenhouse org slug
  const url = `https://boards-api.greenhouse.io/v1/boards/${slug}/jobs`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'CrackBaseScraper/1.0 (https://crackbase.example)'
    }
  });
  if (!res.ok) throw new Error(`Greenhouse request failed: ${res.status}`);
  const data = await res.json();

  const jobs = (data.jobs || []).map(j => ({
    company: entry.company,
    company_slug: slug,
    title: j.title || '',
    location: j.location ? j.location.name : null,
    job_url: j.absolute_url || '',
    description: null,
    posted_date: j.updated_at ? j.updated_at.substring(0,10) : null,
    source: 'greenhouse',
    remote: null,
    city: null,
    tags: null,
    scraped_at: new Date().toISOString()
  }));

  // Optional filter: only India locations if entry.indiaOnly
  return entry.indiaOnly
    ? jobs.filter(j => (j.location || '').toLowerCase().includes('india'))
    : jobs;
}

module.exports = { scrape };
