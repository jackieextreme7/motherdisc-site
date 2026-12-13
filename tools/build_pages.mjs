// Wraps each body fragment in pages/ with the shared studio frame and writes
// static HTML into public/. Run: node tools/build_pages.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PAGES = [
  { src: 'home.html', out: 'index.html', nav: '', css: [], cls: 'home', title: 'MOTHERDISC Interactive | Something wonderful is loading.',
    desc: 'MOTHERDISC Interactive is an independent studio making three original Roblox games: CALAMAMBA, MASTERWORKS and CITY 93.' },
  { src: 'calamamba.html', out: 'calamamba/index.html', nav: 'calamamba', css: ['calamamba'], cls: 'g-calamamba', title: 'CALAMAMBA | MOTHERDISC',
    desc: 'CALAMAMBA: roll a sticky ball through a toy universe on the last day of its clearance sale. In development at MOTHERDISC Interactive.' },
  { src: 'masterworks.html', out: 'masterworks/index.html', nav: 'masterworks', css: ['masterworks'], cls: 'g-masterworks', title: 'MASTERWORKS | MOTHERDISC',
    desc: 'MASTERWORKS: collect real paintings as cards, fill artist binders and build your own museum. In development at MOTHERDISC Interactive.' },
  { src: 'educators.html', out: 'masterworks/educators/index.html', nav: 'teachers', css: ['masterworks'], cls: 'g-masterworks', title: 'MASTERWORKS for educators | MOTHERDISC',
    desc: 'How MASTERWORKS is meant to be used in a classroom, what exists today, and how the classroom code system protects pupils.' },
  { src: 'city93.html', out: 'city93/index.html', nav: 'city93', css: ['city93'], cls: 'g-city93', title: 'CITY 93 | MOTHERDISC',
    desc: 'CITY 93: a linear, single-player surreal horror adventure in a city where the clock has said 9:03 for a long time. In development at MOTHERDISC Interactive.' },
];
const NAV = [['calamamba', '/calamamba/', 'CALAMAMBA'], ['masterworks', '/masterworks/', 'MASTERWORKS'], ['city93', '/city93/', 'CITY 93'], ['teachers', '/teachers/', 'Teachers']];

for (const p of PAGES) {
  const body = fs.readFileSync(path.join(root, 'pages', p.src), 'utf8');
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${p.title}</title>
<meta name="description" content="${p.desc}">
<link rel="stylesheet" href="/assets/site.css">
${p.css.map((c) => `<link rel="stylesheet" href="/assets/${c}.css">`).join('\n')}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="theme-color" content="#191b24">
<meta property="og:site_name" content="MOTHERDISC Interactive">
<meta property="og:title" content="${p.title}">
<meta property="og:description" content="${p.desc}">
<meta property="og:image" content="/assets/brand/og.png">
<meta name="twitter:card" content="summary_large_image">
</head>
<body class="${p.cls}">
<a class="skip" href="#main">Skip to content</a>
<header class="frame"><div class="wrap frame-in">
  <a class="frame-brand" href="/" aria-label="MOTHERDISC Interactive, home"><img src="/assets/brand/symbol-color-dark.svg" alt="" width="34" height="34"><img class="wm" src="/assets/brand/wordmark-white.svg" alt="" width="100" height="15"></a>
  <nav class="frame-nav" aria-label="Games">
    ${NAV.map(([id, href, label]) => `<a href="${href}"${id === p.nav ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
  </nav>
</div></header>
<main id="main">
${body.trim()}
</main>
<footer class="frame-foot"><div class="wrap">
  <div class="foot-grid">
    <div><img class="foot-logo" src="/assets/brand/lockup-color-dark.svg" alt="MOTHERDISC Interactive" width="300" height="230"><p class="foot-tag">Something wonderful is loading.</p></div>
    <div><h2>Games</h2><ul><li><a href="/calamamba/">CALAMAMBA</a></li><li><a href="/masterworks/">MASTERWORKS</a></li><li><a href="/city93/">CITY 93</a></li></ul></div>
    <div><h2>Parents</h2><ul><li><a href="/calamamba/#parents">CALAMAMBA guide</a></li><li><a href="/masterworks/#parents">MASTERWORKS guide</a></li><li><a href="/city93/#content">CITY 93 content guidance</a></li></ul></div>
    <div><h2>Teachers</h2><ul><li><a href="/masterworks/educators/">MASTERWORKS for educators</a></li><li><a href="/teachers/">Teacher portal</a></li><li><a href="/join">Students: join a class</a></li></ul></div>
  </div>
  <p>MOTHERDISC Interactive is not affiliated with Roblox Corporation. Roblox is a trademark of Roblox Corporation. This website sets no advertising or tracking cookies and loads nothing from other companies. For safety concerns inside a game, use Roblox’s own report tools; parental controls live in your Roblox account settings. A privacy notice and terms will be published before this site goes live.</p>
</div></footer>
</body>
</html>
`;
  const out = path.join(root, 'public', p.out);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log('built', p.out);
}
