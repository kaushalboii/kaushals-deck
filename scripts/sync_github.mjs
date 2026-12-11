import { execSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';

const USERNAME = 'kaushalboii';
const OUT_FILE = path.resolve(process.cwd(), 'src/data/githubActivity.json');

function toWeeks(flatDays) {
  if (!Array.isArray(flatDays) || flatDays.length === 0) return [];
  const weeks = [];
  let curWeek = [];
  for (const d of flatDays) {
    const wd = new Date(`${d.date}T00:00:00Z`).getUTCDay();
    if (wd === 0 && curWeek.length > 0) {
      weeks.push(curWeek);
      curWeek = [];
    }
    curWeek.push({
      date: d.date,
      count: Number(d.count || 0),
      level: Number(d.level || 0),
      weekday: wd,
    });
  }
  if (curWeek.length > 0) weeks.push(curWeek);
  return weeks;
}

async function fetchJson(url, headers = {}) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'kaushals-deck-sync/1.0',
      Accept: 'application/json',
      ...headers,
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function main() {
  let existing = null;
  try {
    existing = JSON.parse(await fs.readFile(OUT_FILE, 'utf8'));
  } catch {}

  let token = process.env.GITHUB_TOKEN || '';
  if (!token) {
    try {
      token = execSync('gh auth token', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    } catch {}
  }
  const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

  let totalContributions = existing?.totalContributions ?? 4743;
  let weeks = existing?.weeks ?? [];
  let publicRepos = existing?.publicRepos ?? 55;
  let recentRepos = existing?.recentRepos ?? [];

  try {
    const cal = await fetchJson(`https://github-contributions-api.jogruber.de/v4/${USERNAME}?y=last`);
    if (Array.isArray(cal?.contributions) && cal.contributions.length > 0) {
      totalContributions = Number(cal?.total?.lastYear ?? totalContributions);
      weeks = toWeeks(cal.contributions);
    }
  } catch (err) {
    console.warn('Contribution fetch fallback to existing snapshot:', err.message);
  }

  try {
    const profile = await fetchJson(`https://api.github.com/users/${USERNAME}`, authHeaders);
    if (typeof profile?.public_repos === 'number') {
      publicRepos = profile.public_repos;
    }
  } catch (err) {
    console.warn('Profile fetch fallback:', err.message);
  }

  try {
    const repos = await fetchJson(
      `https://api.github.com/users/${USERNAME}/repos?sort=pushed&per_page=10&type=owner`,
      authHeaders
    );
    if (Array.isArray(repos) && repos.length > 0) {
      recentRepos = repos
        .filter((r) => !r.fork)
        .slice(0, 8)
        .map((r) => ({
          name: r.name,
          description: r.description || '',
          url: r.html_url,
          homepage: r.homepage || '',
          language: r.language || '',
          stars: r.stargazers_count || 0,
          pushedAt: r.pushed_at,
        }));
    }
  } catch (err) {
    console.warn('Repos fetch fallback:', err.message);
  }

  const out = {
    username: USERNAME,
    syncedAt: new Date().toISOString(),
    totalContributions,
    publicRepos,
    weeks,
    recentRepos,
  };

  await fs.writeFile(OUT_FILE, JSON.stringify(out, null, 2) + '\n');
  console.log(
    `Synced ${USERNAME}: ${totalContributions} contributions (${weeks.length} weeks), ${publicRepos} public repos, ${recentRepos.length} recent pushes`
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(0); // Never fail CI build if transient API hiccup occurs
});
