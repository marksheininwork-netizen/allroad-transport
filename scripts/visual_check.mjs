// Visual parity check: renders every route of the live site and of the
// rebuilt site (served from ./site on localhost) at phone and desktop widths,
// then compares page height, element positions and pixels.
// Run in CI: node scripts/visual_check.mjs <outDir>
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import pngjs from 'pngjs';
const { PNG } = pngjs;
import pixelmatch from 'pixelmatch';

const OUT = process.argv[2] || 'visual-check';
const LIVE = 'https://allroad-transport.com';
const SITE = path.resolve('site');
const routes = Object.keys(JSON.parse(fs.readFileSync(path.join(SITE, 'pages.json'), 'utf8')));
const widths = [{ name: 'phone', w: 390, h: 844 }, { name: 'desktop', w: 1440, h: 900 }];
fs.mkdirSync(OUT, { recursive: true });

// tiny static server that mirrors GitHub Pages resolution (dir/index.html, .html)
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.txt': 'text/plain' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  let f = path.join(SITE, p);
  if (!f.startsWith(SITE)) { res.writeHead(403); return res.end(); }
  const cands = [f, path.join(f, 'index.html'), f + '.html'];
  const hit = cands.find(c => fs.existsSync(c) && fs.statSync(c).isFile());
  if (!hit) { res.writeHead(404, { 'content-type': 'text/html' }); return res.end(fs.readFileSync(path.join(SITE, '404.html'))); }
  res.writeHead(200, { 'content-type': types[path.extname(hit)] || 'application/octet-stream' });
  res.end(fs.readFileSync(hit));
});
await new Promise(r => server.listen(8765, r));
const LOCAL = 'http://127.0.0.1:8765';

const browser = await chromium.launch();

async function settle(page) {
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(1200);
  // scroll through so in-view animations finish, then back to top
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 400) { await page.evaluate(v => window.scrollTo(0, v), y); await page.waitForTimeout(120); }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1500);
  await page.evaluate(() => document.fonts && document.fonts.ready);
}

// visible text-bearing / media elements with their boxes, in document order
const geomFn = () => {
  const out = [];
  const els = document.querySelectorAll('h1,h2,h3,h4,p,li,a,button,img,input,textarea,select,label,iframe');
  for (const el of els) {
    if (el.closest('[data-cookie-banner],[data-a11y-widget],.sonner,[aria-live]')) continue;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    if (r.width < 2 || r.height < 2 || cs.visibility === 'hidden' || cs.display === 'none') continue;
    const txt = (el.tagName === 'IMG' ? 'img:' + (el.getAttribute('alt') || '') : (el.innerText || el.value || el.getAttribute('aria-label') || '')).replace(/\s+/g, ' ').trim().slice(0, 80);
    out.push({ tag: el.tagName, txt, x: Math.round(r.left + scrollX), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height),
      fs: cs.fontSize, ff: cs.fontFamily.split(',')[0], fw: cs.fontWeight, col: cs.color, bg: cs.backgroundColor });
  }
  return { height: document.documentElement.scrollHeight, els: out };
};

function compareGeom(a, b) {
  // match by (tag, txt) occurrence order
  const key = e => e.tag + '|' + e.txt;
  const pool = new Map();
  for (const e of b.els) { const k = key(e); if (!pool.has(k)) pool.set(k, []); pool.get(k).push(e); }
  const diffs = []; let matched = 0, missing = [];
  for (const e of a.els) {
    const list = pool.get(key(e));
    if (!list || !list.length) { if (e.txt) missing.push(key(e)); continue; }
    const o = list.shift(); matched++;
    const d = Math.max(Math.abs(e.x - o.x), Math.abs(e.y - o.y), Math.abs(e.w - o.w), Math.abs(e.h - o.h));
    const style = ['fs', 'ff', 'fw', 'col', 'bg'].filter(k => e[k] !== o[k]);
    if (d > 4 || style.length) diffs.push({ el: key(e), live: [e.x, e.y, e.w, e.h], built: [o.x, o.y, o.w, o.h], style: style.map(k => `${k}: ${e[k]} -> ${o[k]}`) });
  }
  const extra = []; for (const [k, l] of pool) for (const _ of l) if (k.split('|')[1]) extra.push(k);
  return { liveEls: a.els.length, builtEls: b.els.length, matched, moved: diffs.length, diffs: diffs.slice(0, 60), missingInBuilt: missing.slice(0, 40), extraInBuilt: extra.slice(0, 40) };
}

function pixelDiff(f1, f2, fout) {
  const a = PNG.sync.read(fs.readFileSync(f1)), b = PNG.sync.read(fs.readFileSync(f2));
  const w = Math.min(a.width, b.width), h = Math.min(a.height, b.height);
  const crop = (img) => { const o = new PNG({ width: w, height: h }); PNG.bitblt(img, o, 0, 0, w, h, 0, 0); return o; };
  const A = crop(a), B = crop(b), D = new PNG({ width: w, height: h });
  const n = pixelmatch(A.data, B.data, D.data, w, h, { threshold: 0.15 });
  fs.writeFileSync(fout, PNG.sync.write(D));
  return +(100 * n / (w * h)).toFixed(2);
}

const report = [];
for (const r of routes) {
  for (const vp of widths) {
    const slug = (r === '/' ? 'home' : r.slice(1).replace(/\//g, '__')) + '.' + vp.name;
    const row = { route: r, width: vp.w };
    try {
      const res = {};
      for (const [label, base] of [['live', LIVE], ['built', LOCAL]]) {
        const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: 1, isMobile: vp.name === 'phone', hasTouch: vp.name === 'phone' });
        const page = await ctx.newPage();
        let resp;
        for (let t = 0; t < 3; t++) {
          try { resp = await page.goto(base + r, { waitUntil: 'domcontentloaded', timeout: 60000 }); break; }
          catch (e) { if (t === 2) throw e; await page.waitForTimeout(3000); }
        }
        row[label + 'Status'] = resp ? resp.status() : 0;
        await settle(page);
        res[label] = await page.evaluate(geomFn);
        await page.screenshot({ path: path.join(OUT, `${slug}.${label}.png`), fullPage: true, animations: 'disabled' });
        // also the first screen, cookie banner etc. included
        await page.screenshot({ path: path.join(OUT, `${slug}.${label}.top.png`), animations: 'disabled' });
        await ctx.close();
      }
      row.liveHeight = res.live.height; row.builtHeight = res.built.height;
      row.geom = compareGeom(res.live, res.built);
      row.pixelDiffPct = pixelDiff(path.join(OUT, `${slug}.live.png`), path.join(OUT, `${slug}.built.png`), path.join(OUT, `${slug}.diff.png`));
      row.topPixelDiffPct = pixelDiff(path.join(OUT, `${slug}.live.top.png`), path.join(OUT, `${slug}.built.top.png`), path.join(OUT, `${slug}.top.diff.png`));
    } catch (e) { row.error = String(e).slice(0, 300); }
    console.log(JSON.stringify({ route: r, w: vp.w, h: [row.liveHeight, row.builtHeight], px: row.pixelDiffPct, top: row.topPixelDiffPct, moved: row.geom && row.geom.moved, err: row.error }));
    report.push(row);
  }
}
// Interactive states: open menus, compared on the first screen
const states = [
  { name: 'services-menu', vp: widths[1], route: '/About', act: async p => { await p.locator('nav button', { hasText: 'Services' }).first().click(); } },
  { name: 'company-menu', vp: widths[1], route: '/About', act: async p => { await p.locator('nav button', { hasText: 'Company' }).first().click(); } },
  { name: 'search-open', vp: widths[1], route: '/About', dump: 'nav', act: async p => { await p.locator('nav button.mr-2').first().click(); } },
  { name: 'mobile-menu', vp: widths[0], route: '/About', dump: 'nav', act: async p => { await p.locator('nav button.lg\\:hidden').first().click(); } },
  { name: 'mobile-menu-services', vp: widths[0], route: '/About', act: async p => {
      await p.locator('nav button.lg\\:hidden').first().click(); await p.waitForTimeout(400);
      await p.locator('nav div.lg\\:hidden button', { hasText: 'Services' }).first().click(); } },
  { name: 'a11y-panel', vp: widths[1], route: '/About', dump: 'div.fixed.right-4', act: async p => { await p.locator('button[aria-label="Accessibility options"]').first().click(); } },
  { name: 'a11y-bold-larger', vp: widths[1], route: '/About', act: async p => {
      await p.locator('button[aria-label="Accessibility options"]').first().click(); await p.waitForTimeout(400);
      await p.locator('div.fixed.right-4 button', { hasText: 'Larger' }).first().click(); await p.waitForTimeout(200);
      await p.locator('div.fixed.right-4 button', { hasText: 'Bold Text' }).first().click(); await p.waitForTimeout(200);
      await p.locator('div.fixed.right-4 button', { hasText: 'Grayscale' }).first().click(); } },
  { name: 'blog-like', vp: widths[1], route: '/Blog', dump: 'section[aria-label], [data-sonner-toaster], [data-toast-host]', act: async p => {
      await p.locator('article button', { hasText: 'likes' }).first().scrollIntoViewIfNeeded();
      await p.locator('article button', { hasText: 'likes' }).first().click(); await p.waitForTimeout(300); } },
  { name: 'blog-write', vp: widths[1], route: '/Blog', dump: 'main form, #root form', act: async p => { await p.getByText('Write a Post').first().click(); } },
  { name: 'testimonials-share', vp: widths[1], route: '/Testimonials', dump: 'main form, #root form', act: async p => { await p.getByText('Share Your Experience').first().click(); } },
];
for (const st of states) {
  const row = { state: st.name, width: st.vp.w };
  try {
    for (const [label, base] of [['live', LIVE], ['built', LOCAL]]) {
      const ctx = await browser.newContext({ viewport: { width: st.vp.w, height: st.vp.h }, isMobile: st.vp.name === 'phone', hasTouch: st.vp.name === 'phone' });
      const page = await ctx.newPage();
      await page.goto(base + st.route, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForLoadState('networkidle').catch(() => {});
      await page.waitForTimeout(1500);
      await st.act(page).catch(e => { row[label + 'ActError'] = String(e).slice(0, 200); });
      await page.waitForTimeout(900);
      await page.screenshot({ path: path.join(OUT, `state.${st.name}.${label}.png`), animations: 'disabled' });
      if (st.dump) {
        const html = await page.evaluate(sel => Array.from(document.querySelectorAll(sel)).map(e => e.outerHTML).join('\n\n'), st.dump).catch(e => String(e));
        fs.writeFileSync(path.join(OUT, `dump.${st.name}.${label}.html`), html || '(nothing matched)');
      }
      await ctx.close();
    }
    row.pixelDiffPct = pixelDiff(path.join(OUT, `state.${st.name}.live.png`), path.join(OUT, `state.${st.name}.built.png`), path.join(OUT, `state.${st.name}.diff.png`));
  } catch (e) { row.error = String(e).slice(0, 300); }
  console.log(JSON.stringify(row));
  report.push(row);
}
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1));
await browser.close(); server.close();
