const fs = require('fs');
const path = require('path');
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
const { createClient } = require('@supabase/supabase-js');

require('dotenv').config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE. Set them in GitHub Secrets or .env.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE);

async function main() {
  const companiesPath = path.join(__dirname, '..', 'companies.json');
  const companies = JSON.parse(fs.readFileSync(companiesPath, 'utf-8'));

  const allJobs = [];
  for (const entry of companies) {
    try {
      let scraper;
      if (entry.type === 'greenhouse') {
        scraper = require('./scrapers/greenhouse');
      } else if (entry.type === 'lever') {
        scraper = require('./scrapers/lever');
      } else if (entry.type === 'html') {
        scraper = require('./scrapers/htmlTemplate');
      } else {
        console.warn(`Unknown type for ${entry.company}: ${entry.type}`);
        continue;
      }

      const jobs = await scraper.scrape(entry);
      console.log(`Scraped ${jobs.length} jobs from ${entry.company}`);
      allJobs.push(...jobs);
      // Polite delay between companies
      await new Promise(r => setTimeout(r, 1000));
    } catch (err) {
      console.error(`Error scraping ${entry.company}:`, err.message);
    }
  }

  if (allJobs.length === 0) {
    console.log('No jobs scraped. Exiting.');
    return;
  }

  // Upsert in chunks
  const chunkSize = 500;
  for (let i = 0; i < allJobs.length; i += chunkSize) {
    const chunk = allJobs.slice(i, i + chunkSize);
    const { error } = await supabase
      .from('jobs')
      .upsert(chunk, { onConflict: 'job_url' })
      .select();
    if (error) {
      console.error('Supabase upsert error:', error.message);
    } else {
      console.log(`Upserted ${chunk.length} jobs`);
    }
  }

  console.log('Done.');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
