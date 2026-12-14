// Wraps each body fragment in pages/ with the shared studio frame and writes
// static HTML into public/. Run: node tools/build_pages.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PAGES = [
  { src: 'home.html', out: 'index.html', nav: '', css: [], cls: 'home', title: 'MOTHERDISC Interactive | Something wonderful is loading.',
    desc: 'MOTHERDISC Interactive is an independent studio making three original Roblox games: CALAMAMBA, MASTERWORKS and CITY 93.' },
  { src: 'calamamba.html', out: 'calamamba/index.html', nav: 'games', css: ['calamamba'], cls: 'g-calamamba', title: 'CALAMAMBA | MOTHERDISC',
    desc: 'CALAMAMBA: roll a sticky ball through a toy universe on the last day of its clearance sale. In development at MOTHERDISC Interactive.' },
  { src: 'masterworks.html', out: 'masterworks/index.html', nav: 'games', css: ['masterworks'], cls: 'g-masterworks', title: 'MASTERWORKS | MOTHERDISC',
    desc: 'MASTERWORKS: collect real paintings as cards, fill artist binders and build your own museum. In development at MOTHERDISC Interactive.' },
  { src: 'educators.html', out: 'masterworks/educators/index.html', nav: 'education', css: ['masterworks'], cls: 'g-masterworks', title: 'MASTERWORKS for educators | MOTHERDISC',
    desc: 'How MASTERWORKS is meant to be used in a classroom, what exists today, and how the classroom code system protects pupils.' },
  { src: 'parents.html', out: 'parents/index.html', nav: 'parents', css: ['masterworks'], cls: 'g-parents', title: 'Parent guide | MOTHERDISC',
    desc: 'Plain answers for parents about CALAMAMBA, MASTERWORKS and CITY 93: content, other players, spending and privacy.' },
  { src: 'privacy.html', out: 'privacy/index.html', nav: '', css: ['masterworks'], cls: 'g-parents', title: 'Privacy | MOTHERDISC',
    desc: 'What the MOTHERDISC website and classroom tools collect. Draft, not yet legally reviewed.' },
  { src: 'terms.html', out: 'terms/index.html', nav: '', css: ['masterworks'], cls: 'g-parents', title: 'Terms of use | MOTHERDISC',
    desc: 'Short terms for the MOTHERDISC website and teacher tools. Draft, not yet legally reviewed.' },
  { src: 'teachers-app.html', out: 'teachers/index.html', nav: 'education', css: ['masterworks', 'teachers'], js: ['teachers'], cls: 'g-masterworks', title: 'Teacher tools | MOTHERDISC',
    desc: 'Teacher sign-in and classroom codes for MASTERWORKS. In testing.' },
  { src: 'join-soon.html', out: 'join/index.html', nav: 'education', css: ['masterworks'], cls: 'g-masterworks', title: 'Join a class | MOTHERDISC',
    desc: 'Class codes for MASTERWORKS are not open yet.' },
  { src: 'city93.html', out: 'city93/index.html', nav: 'games', css: ['city93'], cls: 'g-city93', title: 'CITY 93 | MOTHERDISC',
    desc: 'CITY 93: a linear, single-player surreal horror adventure in a city where the clock has said 9:03 for a long time. In development at MOTHERDISC Interactive.' },
];
const NAV = [['games', '/#games', 'Games'], ['education', '/masterworks/educators/', 'Education'], ['parents', '/parents/', 'Parents'], ['about', '/#about', 'About']];

for (const p of PAGES) {
  const body = fs.readFileSync(path.join(root, 'pages', p.src), 'utf8');
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${p.title}</title>
<meta name="description" content="${p.desc}">
<script src="/assets/boot.js"></script>
<link rel="stylesheet" href="/assets/site.css">
<link rel="stylesheet" href="/assets/motion.css">
${p.css.map((c) => `<link rel="stylesheet" href="/assets/${c}.css">`).join('\n')}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="theme-color" content="${p.cls === 'g-city93' ? '#191b24' : '#e7e6de'}">
<meta property="og:site_name" content="MOTHERDISC Interactive">
<meta property="og:title" content="${p.title}">
<meta property="og:description" content="${p.desc}">
<meta property="og:image" content="/assets/brand/og.png">
<meta name="twitter:card" content="summary_large_image">
</head>
<body class="${p.cls}">
<a class="skip" href="#main">Skip to content</a>
<header class="frame"><div class="wrap frame-in">
  <a class="frame-brand" href="/" aria-label="MOTHERDISC Interactive, home"><img src="/assets/brand/horizontal-color${p.cls === 'g-city93' ? '-dark' : ''}.svg" alt="" width="2000" height="520"></a>
  <nav class="frame-nav" aria-label="Main">
    ${NAV.map(([id, href, label]) => `<a href="${href}"${id === p.nav ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
  </nav>
</div></header>
<main id="main">
${body.trim()}
</main>
<footer class="frame-foot"><div class="wrap foot-compact">
  <a href="/" aria-label="MOTHERDISC Interactive, home"><img class="foot-logo" src="/assets/brand/horizontal-color-dark.svg" alt="" width="2000" height="520"></a>
  <nav aria-label="Footer"><a href="/#games">Games</a><a href="/parents/">Parents</a><a href="/masterworks/educators/">Education</a><a href="/teachers/">Teacher sign-in</a><a href="/join">Join a class</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a></nav>
  <p>MOTHERDISC Interactive is independent and not affiliated with Roblox Corporation. Roblox is a trademark of Roblox Corporation. This site sets no tracking cookies.</p>
</div></footer>
${(p.js || []).map((j) => `<script src="/assets/${j}.js" defer></script>`).join('\n')}
<script src="/assets/motion.js" defer></script>
</body>
</html>
`;
  const out = path.join(root, 'public', p.out);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log('built', p.out);
}
