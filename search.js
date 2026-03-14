const axios = require('axios');

const SITES = [
  'ratsit.se',
  'mrkoll.se',
  'merinfo.se',
  'hitta.se',
  'eniro.se',
  'birthday.se',
  'upplysning.se',
];

// Rate limiting: max 100 free queries/day
const rateLimit = { count: 0, resetAt: Date.now() + 86400000 };

function checkRateLimit() {
  if (Date.now() > rateLimit.resetAt) {
    rateLimit.count = 0;
    rateLimit.resetAt = Date.now() + 86400000;
  }
  if (rateLimit.count >= 95) {
    throw new Error('Daglig gräns för sökningar nådd (100/dag på gratis-plan). Uppgradera Google CSE för fler.');
  }
  rateLimit.count++;
}

function buildQuery(name, address, city) {
  const siteClause = SITES.map(s => `site:${s}`).join(' OR ');
  const namePart = name.trim();
  const addrPart = [address, city].filter(Boolean).join(' ').trim();
  return `"${namePart}" ${addrPart} (${siteClause})`;
}

function matchResultsToSites(items, name) {
  const nameLower = name.toLowerCase();
  const nameParts = nameLower.split(/\s+/);
  const firstName = nameParts[0] || '';
  const lastName = nameParts[nameParts.length - 1] || '';

  // Initialize all sites as not found
  const bysite = {};
  SITES.forEach(s => { bysite[s] = { site: s, found: false, url: null, title: null }; });

  if (!items || !items.length) return bysite;

  for (const item of items) {
    const link = (item.link || '').toLowerCase();
    const title = (item.title || '').toLowerCase();

    // Find which site this belongs to
    const site = SITES.find(s => link.includes(s));
    if (!site) continue;

    // Already found a match for this site
    if (bysite[site].found) continue;

    // Name must appear in title or snippet
    const snippet = (item.snippet || '').toLowerCase();
    const text = `${title} ${snippet}`;
    const nameMatch = text.includes(firstName) && text.includes(lastName);
    if (!nameMatch) continue;

    bysite[site] = {
      site,
      found: true,
      url: item.link,
      title: item.title,
      snippet: item.snippet,
    };
  }

  return bysite;
}

async function scanPerson({ name, address, city, pnr }) {
  checkRateLimit();

  const query = buildQuery(name, address, city);
  console.log(`[scan] query: ${query}`);

  const params = {
    key: process.env.GOOGLE_API_KEY,
    cx: process.env.GOOGLE_CSE_ID,
    q: query,
    num: 10,
  };

  const res = await axios.get('https://www.googleapis.com/customsearch/v1', { params, timeout: 10000 });
  const items = res.data?.items || [];

  const matched = matchResultsToSites(items, name);

  // Special case: Ratsit supports direct PNR URL
  if (pnr && pnr.length >= 10) {
    const pnr10 = pnr.replace(/[-\s]/g, '').slice(0, 10);
    if (!matched['ratsit.se'].found) {
      matched['ratsit.se'] = {
        site: 'ratsit.se',
        found: true,
        url: `https://www.ratsit.se/${pnr10}`,
        title: `${name} — Ratsit`,
        snippet: 'Direktlänk via personnummer',
        note: 'Konstruerad URL via PNR (bekräfta manuellt)',
      };
    }
  }

  return {
    query,
    totalResults: items.length,
    results: Object.values(matched),
  };
}

module.exports = { scanPerson };
