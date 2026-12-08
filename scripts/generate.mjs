// Generates every animated SVG used by the profile README.
// Run:  node scripts/generate.mjs
// Brand: pink + white, and the >< mark as the logo.

import { writeFileSync, mkdirSync } from 'node:fs';

const OUT = new URL('../assets/', import.meta.url);
mkdirSync(OUT, { recursive: true });
const save = (name, content) => {
  writeFileSync(new URL(name, OUT), content.trim() + '\n');
  console.log('  ✓ assets/' + name);
};

/* ───────────────────────── brand tokens ───────────────────────── */
const C = {
  p50: '#FFF5FA', p100: '#FFE6F1', p200: '#FFD1E6', p300: '#FFB3D6',
  p400: '#FF7DB8', p500: '#FF4F9A', p600: '#E8367F', p700: '#C21E66',
  plum: '#3D0B27', ink: '#6B3A55', white: '#FFFFFF',
};
const SANS = `'Segoe UI', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif`;
const MONO = `'JetBrains Mono', 'Cascadia Code', Consolas, 'SF Mono', Menlo, monospace`;
const SERIF = `Georgia, 'Times New Roman', serif`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const textW = (s, size, k = 0.57) => [...s].length * size * k;
const f = (n) => +n.toFixed(1);

function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BASE_CSS = `
  .sans{font-family:${SANS}} .mono{font-family:${MONO}} .serif{font-family:${SERIF}}
  .fb{transform-box:fill-box;transform-origin:center}
  .lg-l{animation:lgL 3.6s cubic-bezier(.5,0,.3,1) infinite;transform-box:fill-box;transform-origin:center}
  .lg-r{animation:lgR 3.6s cubic-bezier(.5,0,.3,1) infinite;transform-box:fill-box;transform-origin:center}
  @keyframes lgL{0%,55%,100%{transform:translateX(0) scaleY(1)}65%{transform:translateX(6px) scaleY(.55)}75%{transform:translateX(-2px) scaleY(1.06)}85%{transform:translateX(0) scaleY(1)}}
  @keyframes lgR{0%,55%,100%{transform:translateX(0) scaleY(1)}65%{transform:translateX(-6px) scaleY(.55)}75%{transform:translateX(2px) scaleY(1.06)}85%{transform:translateX(0) scaleY(1)}}
  @keyframes twinkle{0%,100%{opacity:.15;transform:scale(.6) rotate(0)}50%{opacity:1;transform:scale(1) rotate(45deg)}}
  @keyframes pulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.5);opacity:.45}}
  @keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
  @keyframes pop{from{opacity:0;transform:translateY(12px) scale(.85)}}
  @keyframes rise{from{opacity:0;transform:translateY(22px)}}
  @keyframes shine{0%,70%{transform:translateX(-260px) skewX(-20deg)}100%{transform:translateX(1400px) skewX(-20deg)}}
  @media (prefers-reduced-motion: reduce){*{animation:none !important}}
`;

const svg = (w, h, title, body, css = '', defs = '') => `
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<defs>${defs}
  <filter id="shadow" x="-10%" y="-10%" width="120%" height="140%">
    <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="${C.p500}" flood-opacity=".18"/>
  </filter>
</defs>
<style>${BASE_CSS}${css}</style>
${body}
</svg>`;

/** The >< logo: two chevrons that squeeze together like a squinting face. */
const logo = (cx, cy, s = 1, color = C.p500, sw = 11, delay = 0) => `
<g transform="translate(${cx} ${cy}) scale(${s})">
  <path class="lg-l" style="animation-delay:${delay}s" d="M-42 -26 L-16 0 L-42 26" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
  <path class="lg-r" style="animation-delay:${delay}s" d="M42 -26 L16 0 L42 26" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
</g>`;

const sparkle = (x, y, s, color, dur, delay) => `
<path class="fb" style="animation:twinkle ${dur}s ease-in-out ${delay}s infinite"
  d="M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z" fill="${color}"/>`;

/** Lays out pill chips left-to-right with wrapping. */
function chips(items, x0, y0, maxW, o = {}) {
  const { size = 15, h = 34, gap = 10, padX = 16, fill = C.p100, color = C.p700, stroke = C.p200, delay0 = 0, step = 0.08 } = o;
  let x = x0, y = y0, out = '';
  items.forEach((label, i) => {
    const w = Math.round(textW(label, size) + padX * 2);
    if (x + w > x0 + maxW) { x = x0; y += h + gap; }
    out += `
    <g class="fb" style="animation:pop .7s cubic-bezier(.34,1.56,.64,1) ${f(delay0 + i * step)}s both">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>
      <text class="sans" x="${x + w / 2}" y="${y + h / 2 + size * 0.36}" font-size="${size}" font-weight="600" fill="${color}" text-anchor="middle">${esc(label)}</text>
    </g>`;
    x += w + gap;
  });
  return out;
}

/* ───────────────────────── header ───────────────────────── */
function header() {
  const W = 1200, H = 390, r = rng(7);
  let glyphs = '';
  for (let i = 0; i < 18; i++) {
    const x = 30 + r() * 1140, y = 130 + r() * 260, size = 14 + r() * 26;
    if (x > 260 && x < 820 && y < 350) continue; // keep the name area clean
    glyphs += `<text class="sans fl" x="${f(x)}" y="${f(y)}" font-size="${f(size)}" font-weight="800" fill="#fff"
      style="animation-duration:${f(7 + r() * 7)}s;animation-delay:${f(-r() * 14)}s">&gt;&lt;</text>`;
  }
  const subs = ['Frontend Developer', 'React · TypeScript · Tailwind', 'motion &amp; micro-interactions', 'bilingual UIs — EN ⇄ عربي'];
  const subsSvg = subs.map((t, i) => `
    <text class="sans sub${i === 0 ? ' sub0' : ''}" x="318" y="266" font-size="26" font-weight="600" fill="#fff" style="animation-delay:${i * 3}s">${t}</text>`).join('');

  const css = `
    .fl{opacity:.25;transform-box:fill-box;transform-origin:center;animation:floatUp 10s linear infinite}
    @keyframes floatUp{0%{opacity:0;transform:translateY(30px) rotate(-10deg)}20%,80%{opacity:.32}100%{opacity:0;transform:translateY(-120px) rotate(12deg)}}
    .blob{animation:drift 14s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
    @keyframes drift{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(30px,-20px) scale(1.12)}}
    .sub{opacity:0;animation:cycle 12s ease-in-out infinite both}
    .sub0{opacity:1}
    @keyframes cycle{0%{opacity:0;transform:translateY(14px)}4%,22%{opacity:1;transform:translateY(0)}26%,100%{opacity:0;transform:translateY(-14px)}}
    .tile{animation:tilt 6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
    @keyframes tilt{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg) translateY(-6px)}}
    .wave{animation:wave 2.4s ease-in-out infinite;transform-box:fill-box;transform-origin:70% 80%}
    @keyframes wave{0%,60%,100%{transform:rotate(0)}10%,30%{transform:rotate(16deg)}20%,40%{transform:rotate(-8deg)}}
    .win{animation:bob 5s ease-in-out infinite}
    .cursor{transform:translate(230px,150px);animation:cur 4s cubic-bezier(.6,0,.3,1) infinite}
    @keyframes cur{0%,100%{transform:translate(230px,150px)}40%,60%{transform:translate(70px,192px)}}
    .btn{transform-box:fill-box;transform-origin:center;animation:press 4s ease-in-out infinite}
    @keyframes press{0%,42%,58%,100%{transform:scale(1);fill:${C.p500}}48%{transform:scale(.9);fill:${C.p700}}}
    .rip{transform-box:fill-box;transform-origin:center;opacity:0;animation:rip 4s ease-out infinite}
    @keyframes rip{0%,45%{opacity:0;transform:scale(.4)}50%{opacity:.7}75%,100%{opacity:0;transform:scale(2.4)}}
  `;
  const defs = `
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.p600}"/><stop offset=".5" stop-color="${C.p500}"/><stop offset="1" stop-color="${C.p300}"/>
    </linearGradient>
    <linearGradient id="hero" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.p400}"/><stop offset="1" stop-color="${C.p200}"/>
    </linearGradient>
    <clipPath id="clip"><rect width="${W}" height="${H}" rx="30"/></clipPath>
    <pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.5" fill="#fff" opacity=".22"/></pattern>`;

  const body = `
<g clip-path="url(#clip)">
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#dots)"/>
  <circle class="blob" cx="1050" cy="40" r="170" fill="#fff" opacity=".12"/>
  <circle class="blob" cx="140" cy="380" r="140" fill="#fff" opacity=".1" style="animation-delay:-6s"/>
  ${glyphs}

  <!-- logo tile -->
  <g class="tile">
    <rect x="70" y="105" width="180" height="180" rx="48" fill="#fff" filter="url(#shadow)"/>
    ${logo(160, 195, 1.45, C.p500, 12)}
  </g>
  ${sparkle(262, 112, 12, '#fff', 2.6, 0)}
  ${sparkle(58, 290, 9, '#fff', 3.2, 1.2)}
  ${sparkle(246, 300, 7, '#fff', 2.2, 0.6)}

  <!-- intro -->
  <rect x="288" y="106" width="154" height="34" rx="17" fill="#fff" opacity=".22"/>
  <text class="sans" x="365" y="129" font-size="17" font-weight="600" fill="#fff" text-anchor="middle">hi there, i'm</text>
  <text class="wave" x="450" y="132" font-size="26">👋</text>
  <text class="sans" x="290" y="216" font-size="74" font-weight="800" fill="${C.p700}" opacity=".35" letter-spacing="-1">A’laa Hany</text>
  <text class="sans" x="286" y="211" font-size="74" font-weight="800" fill="#fff" letter-spacing="-1">A’laa Hany</text>
  <text class="sans" x="290" y="266" font-size="26" font-weight="800" fill="#fff">›</text>
  ${subsSvg}
  <text class="sans" x="290" y="318" font-size="17" fill="#fff" opacity=".92">Cairo, Egypt  ·  soft UIs, smooth motion &amp; clean code</text>

  <!-- browser window mock -->
  <g transform="translate(850 88)">
    <g class="win">
      <rect x="34" y="24" width="290" height="210" rx="18" fill="#fff" opacity=".3" transform="rotate(6 179 129)"/>
      <rect width="290" height="214" rx="18" fill="#fff" filter="url(#shadow)"/>
      <circle cx="20" cy="20" r="5" fill="${C.p500}"/><circle cx="36" cy="20" r="5" fill="${C.p400}"/><circle cx="52" cy="20" r="5" fill="${C.p300}"/>
      <rect x="72" y="12" width="196" height="16" rx="8" fill="${C.p50}"/>
      <text class="mono" x="84" y="24" font-size="9.5" fill="${C.p400}">alaa743.github.io</text>
      <rect x="18" y="40" width="254" height="74" rx="12" fill="url(#hero)"/>
      ${logo(145, 77, 0.5, '#fff', 12, 0.4)}
      <rect x="18" y="126" width="150" height="10" rx="5" fill="${C.p100}"/>
      <rect x="18" y="144" width="120" height="10" rx="5" fill="${C.p100}"/>
      <rect x="184" y="126" width="88" height="66" rx="10" fill="${C.p50}" stroke="${C.p200}"/>
      <circle cx="228" cy="159" r="14" fill="${C.p200}"/>
      <circle class="rip" cx="63" cy="192" r="14" fill="${C.p300}"/>
      <rect class="btn" x="18" y="180" width="90" height="24" rx="12" fill="${C.p500}"/>
      <text class="sans" x="63" y="196" font-size="11" font-weight="700" fill="#fff" text-anchor="middle">say hi &gt;&lt;</text>
      <path class="cursor" d="M0 0 L0 19 L5 14 L9 23 L13 21 L9 12 L16 12 Z" fill="${C.plum}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>
    </g>
  </g>
</g>`;
  save('header.svg', svg(W, H, "A'laa Hany — Frontend Developer", body, css, defs));
}

/* ───────────────────────── about (code card) ───────────────────────── */
function about() {
  const W = 1200, H = 430;
  const K = (t) => [t, 'k'], P = (t) => [t, 'p'], S = (t) => [t, 's'], N = (t) => [t, 'n'];
  const lines = [
    [K('const '), N('alaa'), P(' = {')],
    [N('  role'), P(': '), S('"Frontend Developer"'), P(',')],
    [N('  stack'), P(': ['), S('"React"'), P(', '), S('"TypeScript"'), P(', '), S('"Tailwind"'), P(', '), S('"Redux"'), P('],')],
    [N('  motion'), P(': ['), S('"GSAP"'), P(', '), S('"Framer Motion"'), P('],')],
    [N('  superpower'), P(': '), S('"bilingual UIs (EN ⇄ AR, RTL ⇄ LTR)"'), P(',')],
    [N('  speaks'), P(': ['), S('"Arabic"'), P(', '), S('"English"'), P(', '), S('"Spanish"'), P('],')],
    [N('  based'), P(': '), S('"Cairo, Egypt"'), P(',')],
    [N('  mood'), P(': '), S('"><"'), P(',')],
    [P('};')],
  ];
  const y0 = 112, lh = 30;
  let code = '', wipers = '', t = 0.5;
  lines.forEach((tokens, i) => {
    const y = y0 + i * lh;
    const len = tokens.reduce((n, [s]) => n + [...s].length, 0);
    const dur = Math.max(0.25, len * 0.03);
    code += `<text class="mono" x="60" y="${y}" font-size="15" fill="${C.p300}" text-anchor="end">${i + 1}</text>`;
    code += `<text class="mono" x="86" y="${y}" font-size="19" xml:space="preserve">${tokens.map(([s, c]) => `<tspan class="${c}">${esc(s)}</tspan>`).join('')}</text>`;
    wipers += `<rect class="wipe" x="84" y="${y - 22}" width="740" height="${lh}" fill="#fff" style="animation-duration:${f(dur)}s;animation-delay:${f(t)}s;animation-timing-function:steps(${len})"/>`;
    t += dur + 0.12;
  });
  const caretY = y0 + lines.length * lh;
  const css = `
    .k{fill:${C.p600};font-weight:700} .n{fill:${C.plum}} .s{fill:${C.p500}} .p{fill:#B98BA3}
    .wipe{transform:translateX(740px);animation-name:wipe;animation-fill-mode:both}
    @keyframes wipe{from{transform:translateX(0)}to{transform:translateX(740px)}}
    .caret{animation:blink 1s steps(2) ${f(t)}s infinite}
    @keyframes blink{50%{opacity:0}}
    .panel{animation:rise .9s cubic-bezier(.2,.8,.2,1) .2s both}
  `;
  const defs = `
    <linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.p500}"/><stop offset="1" stop-color="${C.p300}"/></linearGradient>
    <clipPath id="codeclip"><rect x="80" y="76" width="740" height="${H - 90}"/></clipPath>`;

  const pills = ['React + TS', 'EN ⇄ AR', '3 live builds'];
  let px = 0; const pw = pills.map((p) => Math.round(textW(p, 13) + 26));
  const totalW = pw.reduce((a, b) => a + b, 0) + 8 * (pills.length - 1);
  px = 995 - totalW / 2;
  const pillSvg = pills.map((p, i) => {
    const s = `<rect x="${f(px)}" y="284" width="${pw[i]}" height="28" rx="14" fill="#fff" opacity=".25"/>
      <text class="sans" x="${f(px + pw[i] / 2)}" y="303" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">${esc(p)}</text>`;
    px += pw[i] + 8; return s;
  }).join('');

  const body = `
  <rect x="10" y="10" width="${W - 20}" height="${H - 24}" rx="26" fill="#fff" stroke="${C.p200}" stroke-width="2" filter="url(#shadow)"/>
  <path d="M10 66 V36 Q10 10 36 10 H${W - 36} Q${W - 10} 10 ${W - 10} 36 V66 Z" fill="${C.p50}"/>
  <line x1="10" y1="66" x2="${W - 10}" y2="66" stroke="${C.p200}" stroke-width="1.5"/>
  <circle cx="44" cy="38" r="7" fill="${C.p500}"/><circle cx="66" cy="38" r="7" fill="${C.p400}"/><circle cx="88" cy="38" r="7" fill="${C.p300}"/>
  <text class="mono" x="118" y="44" font-size="15" font-weight="600" fill="${C.p700}">alaa.config.ts</text>
  <text class="mono" x="${W - 40}" y="44" font-size="13" fill="${C.p400}" text-anchor="end">~/about-me  &gt;&lt;</text>
  ${code}
  <g clip-path="url(#codeclip)">${wipers}</g>
  <rect class="caret" x="86" y="${caretY - 19}" width="11" height="22" rx="2" fill="${C.p500}"/>

  <g class="panel">
    <rect x="830" y="88" width="330" height="296" rx="22" fill="url(#pg)"/>
    <circle cx="1110" cy="120" r="60" fill="#fff" opacity=".12"/>
    ${logo(995, 178, 1.15, '#fff', 12, 0.8)}
    ${sparkle(1080, 140, 10, '#fff', 2.4, 0.3)}
    ${sparkle(905, 230, 7, '#fff', 3, 1)}
    <text class="sans" x="995" y="262" font-size="18" font-weight="800" fill="#fff" text-anchor="middle">frontend · motion · bilingual</text>
    ${pillSvg}
    <text class="sans" x="995" y="350" font-size="13" fill="#fff" opacity=".95" text-anchor="middle">now: leveling up on the DEPI React track ✦</text>
  </g>`;
  save('about.svg', svg(W, H, 'About A’laa: frontend developer, React + TypeScript, bilingual UIs', body, css, defs));
}

/* ───────────────────────── section titles ───────────────────────── */
function title(file, word, caption) {
  const W = 1200, H = 110, size = 36;
  const tw = textW(word, size, 0.55);
  const css = `
    .tl{animation:inL 3.6s ease-in-out infinite} .tr{animation:inR 3.6s ease-in-out infinite}
    @keyframes inL{0%,100%{transform:translateX(0)}50%{transform:translateX(10px)}}
    @keyframes inR{0%,100%{transform:translateX(0)}50%{transform:translateX(-10px)}}`;
  const lx = 600 - tw / 2 - 40, rx = 600 + tw / 2 + 40;
  const body = `
  <g class="tl"><path d="M${f(lx - 12)} 34 L${f(lx + 6)} 52 L${f(lx - 12)} 70" fill="none" stroke="${C.p500}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>
  <g class="tr"><path d="M${f(rx + 12)} 34 L${f(rx - 6)} 52 L${f(rx + 12)} 70" fill="none" stroke="${C.p500}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>
  <text class="sans" x="600" y="65" font-size="${size}" font-weight="800" fill="${C.p500}" text-anchor="middle" letter-spacing="-.5">${esc(word)}</text>
  <text class="sans" x="600" y="98" font-size="15" fill="${C.p600}" text-anchor="middle">${esc(caption)}</text>`;
  save(file, svg(W, H, word, body, css));
}

/* ───────────────────────── skills ───────────────────────── */
function skills() {
  const W = 1200, H = 440;
  const groups = [
    { n: '01', icon: '</>', name: 'core web', cap: 'the foundations, written by hand', items: ['HTML5', 'CSS3', 'JavaScript', 'TypeScript', 'Responsive Design'] },
    { n: '02', icon: '{ }', name: 'react universe', cap: 'components, state & styling', items: ['React.js', 'Redux', 'Tailwind CSS', 'Bootstrap', 'i18n'] },
    { n: '03', icon: '~>', name: 'motion & ui', cap: 'making interfaces feel alive', items: ['GSAP', 'Framer Motion', 'UI/UX', 'RTL ⇄ LTR', 'Micro-interactions'] },
    { n: '04', icon: '#!', name: 'beyond the browser', cap: 'logic, data & tooling', items: ['Python', 'C / C++', 'SQL', 'OOP', 'Git & GitHub'] },
  ];
  const cw = 580, ch = 200, gx = 20, gy = 20;
  let cards = '', defs = '';
  groups.forEach((g, i) => {
    const x = 10 + (i % 2) * (cw + gx), y = 10 + Math.floor(i / 2) * (ch + gy);
    const d = f(i * 0.15);
    defs += `<clipPath id="cc${i}"><rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="24"/></clipPath>`;
    cards += `
    <g style="animation:rise .8s cubic-bezier(.2,.8,.2,1) ${d}s both">
      <rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="24" fill="#fff" stroke="${C.p200}" stroke-width="2" filter="url(#shadow)"/>
      <g clip-path="url(#cc${i})">
        <rect x="${x}" y="${y}" width="120" height="${ch}" fill="url(#sh)" style="animation:shine 7s ease-in-out ${f(1 + i * 0.9)}s infinite"/>
        <circle cx="${x + cw - 20}" cy="${y + 20}" r="70" fill="${C.p50}"/>
      </g>
      <text class="mono" x="${x + cw - 30}" y="${y + 52}" font-size="30" font-weight="800" fill="${C.p200}" text-anchor="end">${g.n}</text>
      <rect x="${x + 26}" y="${y + 24}" width="48" height="48" rx="14" fill="${C.p500}"/>
      <text class="mono" x="${x + 50}" y="${y + 54}" font-size="17" font-weight="800" fill="#fff" text-anchor="middle">${esc(g.icon)}</text>
      <text class="sans" x="${x + 90}" y="${y + 46}" font-size="22" font-weight="800" fill="${C.plum}">${esc(g.name)}</text>
      <text class="sans" x="${x + 90}" y="${y + 68}" font-size="14" fill="${C.ink}">${esc(g.cap)}</text>
      ${chips(g.items, x + 26, y + 100, cw - 52, { delay0: 0.4 + i * 0.15 })}
    </g>`;
  });
  defs += `<linearGradient id="sh" x1="0" x2="1"><stop offset="0" stop-color="${C.p100}" stop-opacity="0"/><stop offset=".5" stop-color="${C.p100}" stop-opacity=".9"/><stop offset="1" stop-color="${C.p100}" stop-opacity="0"/></linearGradient>`;
  save('skills.svg', svg(W, H, 'Skills: HTML, CSS, JavaScript, TypeScript, React, Redux, Tailwind, Bootstrap, i18n, GSAP, Framer Motion, UI/UX, Python, C/C++, SQL, OOP, Git', cards, '', defs));
}

/* ───────────────────────── project cards ───────────────────────── */
const PW = 590, PH = 380;
const previewClip = `<clipPath id="pv"><path d="M10 200 V34 Q10 10 34 10 H${PW - 34} Q${PW - 10} 10 ${PW - 10} 34 V200 Z"/></clipPath>`;

function project({ file, alt, scene, sceneDefs = '', sceneCss = '', name, kind, lines, tags }) {
  const kw = Math.round(textW(kind, 12) + 24);
  const css = `
    .live{animation:pulse 1.8s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
    .in{animation:rise .8s cubic-bezier(.2,.8,.2,1) both}
    ${sceneCss}`;
  const body = `
  <g class="in">
  <rect x="10" y="10" width="${PW - 20}" height="${PH - 24}" rx="24" fill="#fff" stroke="${C.p200}" stroke-width="2" filter="url(#shadow)"/>
  <g clip-path="url(#pv)">${scene}</g>
  <line x1="10" y1="200" x2="${PW - 10}" y2="200" stroke="${C.p200}" stroke-width="1.5"/>
  <rect x="${PW - 118}" y="26" width="92" height="30" rx="15" fill="#fff" opacity=".95"/>
  <circle class="live" cx="${PW - 100}" cy="41" r="5" fill="${C.p500}"/>
  <text class="sans" x="${PW - 88}" y="46" font-size="13" font-weight="800" fill="${C.plum}">live  ↗</text>
  <text class="sans" x="34" y="240" font-size="24" font-weight="800" fill="${C.plum}">${esc(name)}</text>
  <rect x="${PW - 34 - kw}" y="221" width="${kw}" height="26" rx="13" fill="${C.p50}" stroke="${C.p200}"/>
  <text class="sans" x="${PW - 34 - kw / 2}" y="238" font-size="12" font-weight="700" fill="${C.p600}" text-anchor="middle">${esc(kind)}</text>
  ${lines.map((l, i) => `<text class="sans" x="34" y="${270 + i * 21}" font-size="15" fill="${C.ink}">${esc(l)}</text>`).join('')}
  ${chips(tags, 34, 318, PW - 68, { size: 12, h: 28, gap: 6, padX: 10, delay0: 0.5, step: 0.06 })}
  </g>`;
  save(file, svg(PW, PH, alt, body, css, previewClip + sceneDefs));
}

function petals(seed, n) {
  const r = rng(seed); let out = '';
  const cols = [C.p300, C.p200, '#fff', C.p400];
  for (let i = 0; i < n; i++) {
    out += `<ellipse class="petal" cx="${f(20 + r() * 550)}" cy="${f(20 + r() * 170)}" rx="${f(4 + r() * 3)}" ry="${f(8 + r() * 4)}" fill="${cols[i % 4]}"
      style="animation-duration:${f(6 + r() * 6)}s;animation-delay:${f(-r() * 12)}s"/>`;
  }
  return out;
}

function ons() {
  const scene = `
    <rect x="0" y="0" width="${PW}" height="210" fill="url(#onsbg)"/>
    ${petals(3, 16)}
    <text class="sans" x="40" y="112" font-size="64" font-weight="700" fill="${C.p600}">أُنس</text>
    <text class="serif" x="42" y="152" font-size="19" font-style="italic" fill="${C.p700}">bloom into your forever</text>
    <g class="rock">
      <circle cx="405" cy="118" r="40" fill="none" stroke="${C.p500}" stroke-width="7"/>
      <circle cx="455" cy="118" r="40" fill="none" stroke="${C.p300}" stroke-width="7"/>
      <path d="M440.6 80.6 A40 40 0 0 1 444 156.6" fill="none" stroke="${C.p500}" stroke-width="7"/>
      <path d="M405 66 l10 -12 h14 l-10 12 Z M405 66 l-10 -12 h-14 l10 12 Z M405 66 l-14 -12 l14 -10 l14 10 Z" fill="#fff" stroke="${C.p500}" stroke-width="2.5" stroke-linejoin="round"/>
    </g>
    ${sparkle(380, 52, 8, '#fff', 2.2, 0)}
    ${sparkle(492, 70, 6, C.p400, 2.8, 0.8)}
    ${sparkle(330, 160, 6, '#fff', 3.1, 1.4)}`;
  const sceneDefs = `<linearGradient id="onsbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.p100}"/><stop offset=".55" stop-color="#FFF8FB"/><stop offset="1" stop-color="${C.p200}"/></linearGradient>`;
  const sceneCss = `
    .petal{transform-box:fill-box;transform-origin:center;animation:fall 9s linear infinite}
    @keyframes fall{from{transform:translate(-20px,-120px) rotate(0)}to{transform:translate(40px,230px) rotate(320deg)}}
    .rock{animation:rock 5s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
    @keyframes rock{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg) translateY(-4px)}}`;
  project({
    file: 'project-ons.svg', alt: 'ONS | أُنس — bilingual wedding venue discovery and booking platform',
    scene, sceneDefs, sceneCss, name: 'ONS | أُنس', kind: 'wedding platform',
    lines: ['Bilingual venue discovery & booking with immersive', 'animations, RTL/LTR support and personal invitations.'],
    tags: ['React', 'TypeScript', 'Tailwind', 'Redux', 'i18n', 'GSAP', 'Framer Motion'],
  });
}

function lolacat() {
  const r = rng(11); let qr = '';
  for (let yy = 0; yy < 6; yy++) for (let xx = 0; xx < 6; xx++) {
    const corner = (xx < 2 && yy < 2) || (xx > 3 && yy < 2) || (xx < 2 && yy > 3);
    if (corner || r() > 0.45) qr += `<rect class="${corner ? '' : 'qb'}" x="${506 + xx * 7}" y="${140 + yy * 7}" width="6" height="6" rx="1" fill="${C.p600}" style="animation-delay:${f(-r() * 3)}s"/>`;
  }
  const scene = `
    <rect x="0" y="0" width="${PW}" height="210" fill="${C.p100}"/>
    <rect x="0" y="0" width="${PW}" height="210" fill="url(#xo)"/>
    <text class="sans" x="40" y="100" font-size="42" font-weight="800" fill="${C.plum}" letter-spacing="-1">Lolacat<tspan fill="${C.p500}">&gt;&lt;</tspan></text>
    <text class="sans" x="42" y="132" font-size="16" font-weight="600" fill="${C.p700}">japanese sushi &amp; noodles</text>
    <text class="sans" x="42" y="162" font-size="13" fill="${C.ink}">QR menu · EN / AR · admin studio</text>
    <g transform="translate(405 122) scale(.95)"><g class="cat">
      <g class="earL"><path d="M-60 -24 L-50 -80 L-16 -52 Z" fill="#fff" stroke="${C.p500}" stroke-width="4" stroke-linejoin="round"/><path d="M-50 -38 L-46 -64 L-30 -50 Z" fill="${C.p300}"/></g>
      <g class="earR"><path d="M60 -24 L50 -80 L16 -52 Z" fill="#fff" stroke="${C.p500}" stroke-width="4" stroke-linejoin="round"/><path d="M50 -38 L46 -64 L30 -50 Z" fill="${C.p300}"/></g>
      <ellipse cx="0" cy="0" rx="72" ry="58" fill="#fff" stroke="${C.p500}" stroke-width="4"/>
      <g class="eyes">
        <path d="M-38 -16 L-24 -6 L-38 4" fill="none" stroke="${C.plum}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M38 -16 L24 -6 L38 4" fill="none" stroke="${C.plum}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <ellipse cx="-46" cy="16" rx="11" ry="6" fill="${C.p300}" opacity=".8"/><ellipse cx="46" cy="16" rx="11" ry="6" fill="${C.p300}" opacity=".8"/>
      <path d="M-9 12 Q-4.5 19 0 12 Q4.5 19 9 12" fill="none" stroke="${C.plum}" stroke-width="3" stroke-linecap="round"/>
      <path d="M-62 6 L-92 0 M-62 14 L-92 16 M62 6 L92 0 M62 14 L92 16" stroke="${C.p400}" stroke-width="2.5" stroke-linecap="round"/>
    </g></g>
    ${qr}`;
  const sceneDefs = `<pattern id="xo" width="44" height="34" patternUnits="userSpaceOnUse"><text x="4" y="20" font-family="${SANS}" font-size="12" font-weight="800" fill="${C.p200}">&gt;&lt;</text></pattern>`;
  const sceneCss = `
    .cat{animation:bob 3s ease-in-out infinite}
    .earL{animation:twL 4s ease-in-out infinite;transform-box:fill-box;transform-origin:70% 100%}
    .earR{animation:twR 4s ease-in-out 1.3s infinite;transform-box:fill-box;transform-origin:30% 100%}
    @keyframes twL{0%,80%,100%{transform:rotate(0)}85%{transform:rotate(-14deg)}90%{transform:rotate(4deg)}}
    @keyframes twR{0%,80%,100%{transform:rotate(0)}85%{transform:rotate(14deg)}90%{transform:rotate(-4deg)}}
    .eyes{animation:squint 3.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
    @keyframes squint{0%,60%,100%{transform:scale(1)}68%{transform:scaleX(.82) scaleY(.6)}76%{transform:scale(1)}}
    .qb{animation:qb 3s steps(1) infinite}
    @keyframes qb{50%{opacity:.15}}`;
  project({
    file: 'project-lolacat.svg', alt: 'Lolacat>< — bilingual digital restaurant menu with QR access and admin studio',
    scene, sceneDefs, sceneCss, name: 'Lolacat><', kind: 'digital menu',
    lines: ['QR-powered bilingual menu with search & dietary filters,', 'plus an admin studio for dishes, settings & QR prints.'],
    tags: ['React', 'TypeScript', 'Tailwind', 'Redux', 'i18n'],
  });
}

function aman() {
  const r = rng(5); let stars = '';
  for (let i = 0; i < 7; i++) stars += sparkle(f(290 + r() * 270), f(24 + r() * 50), f(3 + r() * 4), '#fff', f(2 + r() * 2), f(r() * 2));
  const scene = `
    <rect x="0" y="0" width="${PW}" height="210" fill="url(#sky)"/>
    ${stars}
    <circle class="sun" cx="425" cy="118" r="46" fill="#FFF6FA"/>
    <circle class="glow" cx="425" cy="118" r="46" fill="none" stroke="#fff" stroke-width="3"/>
    <path d="M300 205 L345 145 L390 205 Z" fill="${C.p400}"/><path d="M345 145 L390 205 L360 205 Z" fill="${C.p600}"/>
    <path d="M360 205 L450 90 L540 205 Z" fill="${C.p400}"/><path d="M450 90 L540 205 L480 205 Z" fill="${C.p600}"/>
    <path d="M520 205 L565 140 L610 205 Z" fill="${C.p300}"/><path d="M565 140 L610 205 L580 205 Z" fill="${C.p500}"/>
    <g class="dune"><path d="M-40 190 Q60 168 160 186 T360 184 T560 182 T760 186 V220 H-40 Z" fill="${C.p200}"/></g>
    <text class="sans" x="40" y="98" font-size="38" font-weight="800" fill="${C.plum}" letter-spacing="-1">Aman Bazaar</text>
    <text class="sans" x="42" y="128" font-size="14" font-weight="600" fill="${C.p700}">ancient luxury · artifacts · heritage décor</text>`;
  const sceneDefs = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.p200}"/><stop offset="1" stop-color="#FFEFE8"/></linearGradient>`;
  const sceneCss = `
    .sun{animation:sun 6s ease-in-out infinite}
    @keyframes sun{0%,100%{transform:translateY(6px)}50%{transform:translateY(-6px)}}
    .glow{animation:pulse 3s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
    .dune{animation:dune 8s ease-in-out infinite}
    @keyframes dune{0%,100%{transform:translateX(0)}50%{transform:translateX(-30px)}}`;
  project({
    file: 'project-aman.svg', alt: 'Aman Bazaar — responsive e-commerce site for handmade artifacts and heritage decor',
    scene, sceneDefs, sceneCss, name: 'Aman Bazaar', kind: 'e-commerce',
    lines: ['A responsive shop for handmade artifacts & souvenirs', 'with category browsing and a heritage-inspired UI.'],
    tags: ['HTML', 'CSS', 'JavaScript', 'Responsive'],
  });
}

function nextProject() {
  const css = `
    .dash{animation:dash 1.2s linear infinite}
    @keyframes dash{to{stroke-dashoffset:-36}}
    .bar{transform-box:fill-box;transform-origin:left center;animation:load 2.8s cubic-bezier(.6,0,.3,1) infinite}
    @keyframes load{0%{transform:scaleX(.05)}70%,100%{transform:scaleX(1)}}
    .in{animation:rise .8s cubic-bezier(.2,.8,.2,1) .2s both}`;
  const body = `
  <g class="in">
  <rect class="dash" x="12" y="12" width="${PW - 24}" height="${PH - 28}" rx="24" fill="#FFF9FC" stroke="${C.p300}" stroke-width="2.5" stroke-dasharray="20 16"/>
  <circle cx="${PW / 2}" cy="140" r="78" fill="${C.p100}"/>
  ${logo(PW / 2, 140, 1.25, C.p500, 12)}
  ${sparkle(PW / 2 + 82, 78, 10, C.p400, 2.4, 0)}
  ${sparkle(PW / 2 - 90, 196, 7, C.p300, 3, 1)}
  <text class="sans" x="${PW / 2}" y="258" font-size="24" font-weight="800" fill="${C.plum}" text-anchor="middle">next project loading…</text>
  <text class="sans" x="${PW / 2}" y="286" font-size="15" fill="${C.ink}" text-anchor="middle">something soft, bilingual &amp; animated is cooking</text>
  <rect x="${PW / 2 - 120}" y="310" width="240" height="10" rx="5" fill="${C.p100}"/>
  <rect class="bar" x="${PW / 2 - 120}" y="310" width="240" height="10" rx="5" fill="${C.p500}"/>
  </g>`;
  save('project-next.svg', svg(PW, PH, 'Next project loading', body, css));
}

/* ───────────────────────── small pieces ───────────────────────── */
function divider() {
  const W = 1200, H = 50;
  const css = `.flow{animation:flow 1.6s linear infinite}@keyframes flow{to{stroke-dashoffset:-28}}`;
  const defs = `
    <linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="${C.p500}" stop-opacity="0"/><stop offset="1" stop-color="${C.p500}"/></linearGradient>
    <linearGradient id="gr" x1="1" x2="0"><stop offset="0" stop-color="${C.p500}" stop-opacity="0"/><stop offset="1" stop-color="${C.p500}"/></linearGradient>`;
  const body = `
  <line class="flow" x1="60" y1="25" x2="560" y2="25" stroke="url(#gl)" stroke-width="3" stroke-linecap="round" stroke-dasharray="14 14"/>
  <line class="flow" x1="1140" y1="25" x2="640" y2="25" stroke="url(#gr)" stroke-width="3" stroke-linecap="round" stroke-dasharray="14 14"/>
  ${logo(600, 25, 0.36, C.p500, 14)}`;
  save('divider.svg', svg(W, H, 'divider', body, css, defs));
}

function button(file, label, icon) {
  const W = 300, H = 76;
  const icons = {
    web: `<rect x="-11" y="-9" width="22" height="18" rx="3" fill="none" stroke="${C.p600}" stroke-width="2.4"/><line x1="-11" y1="-3" x2="11" y2="-3" stroke="${C.p600}" stroke-width="2.4"/>`,
    in: `<text class="sans" x="0" y="6.5" font-size="18" font-weight="800" fill="${C.p600}" text-anchor="middle">in</text>`,
    mail: `<rect x="-11" y="-8" width="22" height="16" rx="3" fill="none" stroke="${C.p600}" stroke-width="2.4"/><path d="M-10 -6 L0 2 L10 -6" fill="none" stroke="${C.p600}" stroke-width="2.4" stroke-linejoin="round"/>`,
  };
  const css = `.sh{animation:shine 5s ease-in-out infinite} .ar{animation:nudge 2s ease-in-out infinite}
    @keyframes nudge{0%,100%{transform:translate(0,0)}50%{transform:translate(3px,-3px)}}`;
  const defs = `
    <linearGradient id="bb" x1="0" x2="1"><stop offset="0" stop-color="${C.p600}"/><stop offset="1" stop-color="${C.p400}"/></linearGradient>
    <linearGradient id="sw" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <clipPath id="bc"><rect x="6" y="6" width="${W - 12}" height="${H - 16}" rx="${(H - 16) / 2}"/></clipPath>`;
  const body = `
  <rect x="6" y="6" width="${W - 12}" height="${H - 16}" rx="${(H - 16) / 2}" fill="url(#bb)" filter="url(#shadow)"/>
  <g clip-path="url(#bc)"><rect class="sh" x="0" y="0" width="60" height="${H}" fill="url(#sw)"/></g>
  <circle cx="40" cy="36" r="22" fill="#fff"/>
  <g transform="translate(40 36)">${icons[icon]}</g>
  <text class="sans" x="76" y="43" font-size="20" font-weight="800" fill="#fff">${esc(label)}</text>
  <g class="ar"><path d="M254 42 L266 30 M257 30 H266 V39" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  save(file, svg(W, H, label, body, css, defs));
}

function footer() {
  const W = 1200, H = 230;
  const wave = (amp, y, period = 300) => {
    let d = `M0 ${y}`;
    for (let x = 0; x < 2400; x += period) d += ` q${period / 4} ${-amp} ${period / 2} 0 t${period / 2} 0`;
    return d + ` V${H} H0 Z`;
  };
  const css = `.w1{animation:slide 14s linear infinite}.w2{animation:slide 9s linear infinite reverse}
    @keyframes slide{from{transform:translateX(0)}to{transform:translateX(-1200px)}}`;
  const body = `
  ${logo(600, 40, 0.5, C.p500, 12)}
  <text class="sans" x="600" y="104" font-size="28" font-weight="800" fill="${C.p500}" text-anchor="middle">thanks for stopping by</text>
  <text class="sans" x="600" y="132" font-size="15" fill="${C.p600}" text-anchor="middle">made with ♡, pink pixels &amp; a lot of &gt;&lt;</text>
  <g class="w2"><path d="${wave(14, 182, 400)}" fill="${C.p300}" opacity=".55"/></g>
  <g class="w1"><path d="${wave(12, 196)}" fill="${C.p500}" opacity=".85"/></g>`;
  save('footer.svg', svg(W, H, 'Thanks for stopping by', body, css));
}

/* ───────────────────────── build ───────────────────────── */
console.log('generating ><');
header();
about();
title('title-about.svg', 'about me', 'a quick peek at what i do and how i like to build');
title('title-toolbox.svg', 'the toolbox', 'tools i reach for when turning designs into living interfaces');
title('title-projects.svg', 'featured work', 'click a card to open the live site');
title('title-activity.svg', 'activity', 'a pink snake eating my contributions');
skills();
ons();
lolacat();
aman();
nextProject();
divider();
button('btn-portfolio.svg', 'portfolio', 'web');
button('btn-linkedin.svg', 'linkedin', 'in');
button('btn-email.svg', 'email me', 'mail');
footer();
console.log('done ><');
