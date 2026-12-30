import fs from 'node:fs';
import path from 'node:path';

const SRC = path.resolve('site');
const DST = path.resolve('dist');
const rawBase = (process.env.BASE_PATH || '').trim();
const BASE = rawBase ? '/' + rawBase.replace(/^\/+|\/+$/g, '') : '';

fs.rmSync(DST, { recursive: true, force: true });
fs.cpSync(SRC, DST, { recursive: true });

function rewriteText(content, ext) {
  let out = content.replaceAll('__BASE__', BASE);
  if (!BASE) return out;

  if (ext === '.html') {
    // Rewrite root-relative href, src, data-copy excluded, action, poster
    out = out.replace(/(href|src|poster)="(?!\/\/)(\/[^"]*)"/g, (_, attr, url) => {
      if (url.startsWith(BASE + '/') || url === BASE) return `${attr}="${url}"`;
      return `${attr}="${BASE}${url}"`;
    });
    // Rewrite inline CSS url(/...) and url(&quot;/...)
    out = out.replace(/url\((&quot;|"|'|)(\/(?!\/)[^)"'&]+)\1\)/g, (_, q, url) => {
      if (url.startsWith(BASE + '/')) return `url(${q}${url}${q})`;
      return `url(${q}${BASE}${url}${q})`;
    });
  } else if (ext === '.css') {
    out = out.replace(/url\((["']?)(\/(?!\/)[^)"']+)\1\)/g, (_, q, url) => {
      if (url.startsWith(BASE + '/')) return `url(${q}${url}${q})`;
      return `url(${q}${BASE}${url}${q})`;
    });
  }
  return out;
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else {
      const ext = path.extname(entry.name);
      if (ext === '.html' || ext === '.css') {
        const orig = fs.readFileSync(full, 'utf8');
        const next = rewriteText(orig, ext);
        if (next !== orig) fs.writeFileSync(full, next, 'utf8');
      }
    }
  }
}

walk(DST);
console.log(`Built folio site to dist/ (BASE_PATH="${BASE || '/'}")`);
