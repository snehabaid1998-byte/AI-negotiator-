// Builds a "Best Wishes" floral gift tag (SVG) and a print sheet (HTML).
const fs = require('fs');

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const r = (a, b) => a + (b - a) * rnd();
const f = (n) => n.toFixed(1);

const W = 750, H = 1125; // 2.5in x 3.75in at 300dpi

// ---------- defs ----------
const defs = `
<defs>
  <filter id="paper" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="3" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.42  0 0 0 0 0.38  0 0 0 0.13 0"/>
    <feComposite in2="SourceGraphic" operator="in"/>
    <feBlend in2="SourceGraphic" mode="multiply"/>
  </filter>
  <filter id="wc" x="-20%" y="-20%" width="140%" height="140%">
    <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="9" result="t"/>
    <feDisplacementMap in="SourceGraphic" in2="t" scale="5" result="d"/>
    <feGaussianBlur in="d" stdDeviation="0.6"/>
  </filter>
  <filter id="soft"><feGaussianBlur stdDeviation="1.2"/></filter>
  <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
    <feGaussianBlur in="SourceAlpha" stdDeviation="5"/>
    <feOffset dx="2" dy="4"/>
    <feComponentTransfer><feFuncA type="linear" slope="0.18"/></feComponentTransfer>
    <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <radialGradient id="bg" cx="0.55" cy="0.45" r="0.85">
    <stop offset="0" stop-color="#fbf4ef"/>
    <stop offset="0.6" stop-color="#f6e6dc"/>
    <stop offset="1" stop-color="#efd3c4"/>
  </radialGradient>
  ${['pink', 'peach', 'blush'].map((k) => {
    const c = {
      pink: ['#fff3f1', '#f6c9c6', '#e39b9f', '#c66f7a'],
      peach: ['#fff6ec', '#f9d7bd', '#efb08f', '#d98a6c'],
      blush: ['#fff7f4', '#f8dcd3', '#eab4aa', '#cf8b86'],
    }[k];
    return `
  <radialGradient id="pet-${k}" cx="0.5" cy="1" r="1.05">
    <stop offset="0" stop-color="${c[3]}"/>
    <stop offset="0.35" stop-color="${c[2]}"/>
    <stop offset="0.75" stop-color="${c[1]}"/>
    <stop offset="1" stop-color="${c[0]}"/>
  </radialGradient>
  <radialGradient id="cup-${k}" cx="0.5" cy="0.2" r="0.9">
    <stop offset="0" stop-color="${c[3]}"/>
    <stop offset="0.6" stop-color="${c[2]}"/>
    <stop offset="1" stop-color="${c[1]}"/>
  </radialGradient>`;
  }).join('')}
  <linearGradient id="leaf1" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#9fb88f"/><stop offset="0.55" stop-color="#6f9168"/><stop offset="1" stop-color="#4f7150"/>
  </linearGradient>
  <linearGradient id="leaf2" x1="0" y1="1" x2="1" y2="0">
    <stop offset="0" stop-color="#b9cba6"/><stop offset="0.6" stop-color="#88a67c"/><stop offset="1" stop-color="#5e8159"/>
  </linearGradient>
  <radialGradient id="blos" cx="0.5" cy="0.9" r="1">
    <stop offset="0" stop-color="#e9ecd2"/><stop offset="0.5" stop-color="#fbfaf1"/><stop offset="1" stop-color="#ffffff"/>
  </radialGradient>
  <linearGradient id="gold" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#c79a5b"/><stop offset="0.5" stop-color="#e7c88f"/><stop offset="1" stop-color="#b8864a"/>
  </linearGradient>
</defs>`;

// ---------- motifs ----------
const petal = (R, w) =>
  `M0,0 C${f(-w * R)},${f(-0.15 * R)} ${f(-w * 1.15 * R)},${f(-0.95 * R)} ${f(-0.08 * R)},${f(-R)} ` +
  `Q0,${f(-1.06 * R)} ${f(0.08 * R)},${f(-R)} C${f(w * 1.15 * R)},${f(-0.95 * R)} ${f(w * R)},${f(-0.15 * R)} 0,0Z`;

function rose(x, y, R, tone, rot = 0, tilt = 1) {
  let g = `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)}) scale(1,${tilt})" filter="url(#wc)">`;
  // back petals
  const n1 = 6;
  for (let i = 0; i < n1; i++) {
    const a = (360 / n1) * i + r(-12, 12);
    g += `<path d="${petal(R * r(0.92, 1.05), r(0.62, 0.75))}" transform="rotate(${f(a)})" fill="url(#pet-${tone})" stroke="#c98b88" stroke-opacity="0.25" stroke-width="1"/>`;
  }
  // middle petals
  const n2 = 5;
  for (let i = 0; i < n2; i++) {
    const a = (360 / n2) * i + 30 + r(-10, 10);
    g += `<path d="${petal(R * r(0.68, 0.78), r(0.6, 0.7))}" transform="rotate(${f(a)})" fill="url(#pet-${tone})" stroke="#c07c7f" stroke-opacity="0.25" stroke-width="1"/>`;
  }
  // inner cup: wrapped crescents
  const c = R * 0.42;
  g += `<ellipse cx="0" cy="0" rx="${f(c)}" ry="${f(c * 0.92)}" fill="url(#cup-${tone})"/>`;
  for (let i = 0; i < 4; i++) {
    const s = c * (1 - i * 0.2);
    const a = i * 75 + r(-15, 15);
    g += `<path d="M${f(-s)},0 C${f(-s)},${f(s * 0.95)} ${f(s)},${f(s * 0.95)} ${f(s)},0 C${f(s * 0.7)},${f(s * 0.45)} ${f(-s * 0.7)},${f(s * 0.45)} ${f(-s)},0Z" transform="rotate(${f(a)})" fill="url(#pet-${tone})" stroke="#b36e74" stroke-opacity="0.35" stroke-width="1"/>`;
  }
  g += `<path d="M0,${f(-c * 0.25)} c${f(c * 0.2)},${f(-c * 0.05)} ${f(c * 0.25)},${f(c * 0.25)} 0,${f(c * 0.3)} c${f(-c * 0.3)},${f(c * 0.02)} ${f(-c * 0.32)},${f(-c * 0.4)} ${f(c * 0.02)},${f(-c * 0.5)}" fill="none" stroke="#a9636c" stroke-opacity="0.55" stroke-width="2" stroke-linecap="round"/>`;
  // highlight wash
  g += `<ellipse cx="${f(-R * 0.25)}" cy="${f(-R * 0.35)}" rx="${f(R * 0.35)}" ry="${f(R * 0.2)}" fill="#fff" opacity="0.22" filter="url(#soft)"/>`;
  return g + '</g>';
}

function leaf(x, y, L, rot, grad = 'leaf1') {
  const w = L * 0.36;
  let g = `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)})" filter="url(#wc)">`;
  g += `<path d="M0,0 C${f(w)},${f(-L * 0.15)} ${f(w * 0.9)},${f(-L * 0.75)} 0,${f(-L)} C${f(-w * 0.9)},${f(-L * 0.75)} ${f(-w)},${f(-L * 0.15)} 0,0Z" fill="url(#${grad})" stroke="#4d6e4c" stroke-opacity="0.3"/>`;
  g += `<path d="M0,0 Q${f(w * 0.08)},${f(-L * 0.5)} 0,${f(-L * 0.95)}" stroke="#e4ecd6" stroke-opacity="0.7" stroke-width="1.6" fill="none"/>`;
  for (let i = 1; i <= 4; i++) {
    const yy = -L * (0.18 * i);
    g += `<path d="M0,${f(yy)} q${f(w * 0.5)},${f(-L * 0.06)} ${f(w * 0.75)},${f(-L * 0.14)} M0,${f(yy)} q${f(-w * 0.5)},${f(-L * 0.06)} ${f(-w * 0.75)},${f(-L * 0.14)}" stroke="#e4ecd6" stroke-opacity="0.35" stroke-width="1" fill="none"/>`;
  }
  return g + '</g>';
}

function blossom(x, y, s, rot = 0) {
  let g = `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)})" filter="url(#wc)">`;
  for (let i = 0; i < 5; i++) {
    g += `<ellipse cx="0" cy="${f(-s * 0.55)}" rx="${f(s * 0.36)}" ry="${f(s * 0.52)}" transform="rotate(${i * 72})" fill="url(#blos)" stroke="#d9d4c0" stroke-width="0.8"/>`;
  }
  g += `<circle r="${f(s * 0.16)}" fill="#d8c56f"/><circle r="${f(s * 0.08)}" fill="#a7a04d"/>`;
  return g + '</g>';
}

function bud(x, y, s, rot, tone = 'pink') {
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)})" filter="url(#wc)">
    <path d="M0,${f(s * 0.9)} Q0,${f(s * 0.3)} 0,0" stroke="#6f9168" stroke-width="2.4" fill="none"/>
    <path d="M0,0 C${f(s * 0.45)},${f(-s * 0.2)} ${f(s * 0.3)},${f(-s * 0.9)} 0,${f(-s)} C${f(-s * 0.3)},${f(-s * 0.9)} ${f(-s * 0.45)},${f(-s * 0.2)} 0,0Z" fill="url(#pet-${tone})"/>
    <path d="M0,0 q${f(s * 0.35)},${f(-s * 0.1)} ${f(s * 0.32)},${f(-s * 0.55)} M0,0 q${f(-s * 0.35)},${f(-s * 0.1)} ${f(-s * 0.32)},${f(-s * 0.55)}" stroke="#6f9168" stroke-width="3" fill="none" stroke-linecap="round"/>
  </g>`;
}

const stem = (d) => `<path d="${d}" stroke="#7c9a6f" stroke-width="3" fill="none" stroke-linecap="round" filter="url(#wc)"/>`;

// ---------- composition ----------
let top = '';
// stems and back leaves
top += stem('M40,420 C120,360 160,300 230,250');
top += stem('M300,80 C380,120 430,140 520,130');
top += stem('M120,300 C110,380 90,450 70,520');
[[250, 240, 120, 55, 'leaf1'], [390, 140, 110, 80, 'leaf2'], [470, 70, 95, 110, 'leaf1'], [530, 150, 85, 75, 'leaf2'],
 [110, 380, 110, 200, 'leaf1'], [60, 470, 95, 215, 'leaf2'], [170, 330, 90, 150, 'leaf2'], [325, 255, 100, 120, 'leaf1'],
 [20, 300, 110, 250, 'leaf1'], [220, 30, 100, 40, 'leaf2']]
  .forEach(([x, y, L, a, g]) => (top += leaf(x, y, L, a, g)));
// sprigs of buds
top += bud(560, 120, 30, 70, 'blush') + bud(600, 150, 24, 100, 'pink') + bud(500, 175, 26, 140, 'pink');
top += bud(80, 520, 26, 200, 'pink') + bud(40, 560, 22, 175, 'blush');
// blossoms behind
top += blossom(30, 360, 30, 10) + blossom(75, 330, 24, 40) + blossom(20, 420, 22, 70) + blossom(330, 40, 26, 20) + blossom(370, 70, 20, 5);
// roses
top += rose(110, 150, 150, 'pink', -10, 0.95);
top += rose(295, 175, 86, 'peach', 20, 0.9);
top += rose(195, 300, 78, 'blush', 40, 0.92);
top += rose(-20, 300, 95, 'peach', 0, 0.95);
// front leaves + blossoms
top += leaf(255, 175, 85, 100, 'leaf2') + leaf(205, 380, 80, 165, 'leaf1') + leaf(420, 160, 70, 120, 'leaf1');
top += blossom(250, 215, 22, 25) + blossom(275, 245, 17, 0) + blossom(150, 375, 18, 50);

let bottom = '';
bottom += stem('M750,900 C690,940 640,990 600,1060');
[[700, 900, 110, 230, 'leaf1'], [640, 960, 95, 250, 'leaf2'], [720, 820, 100, 200, 'leaf2'], [600, 1050, 90, 290, 'leaf1'],
 [560, 1110, 80, 300, 'leaf2'], [745, 760, 85, 185, 'leaf1']]
  .forEach(([x, y, L, a, g]) => (bottom += leaf(x, y, L, a, g)));
bottom += bud(610, 980, 24, 300, 'pink') + bud(690, 800, 22, 330, 'blush');
bottom += blossom(560, 1080, 20, 15) + blossom(745, 860, 22, 30);
bottom += rose(690, 1040, 110, 'peach', 15, 0.93);
bottom += rose(560, 1150, 70, 'pink', -20, 0.9);
bottom += leaf(620, 1000, 70, 330, 'leaf2') + blossom(625, 1020, 17, 0);

const tag = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" height="100%">
  ${defs}
  <clipPath id="clip"><rect width="${W}" height="${H}" rx="22"/></clipPath>
  <g clip-path="url(#clip)">
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    <rect width="${W}" height="${H}" fill="#f6e6dc" filter="url(#paper)" opacity="0.9"/>
    <rect x="28" y="28" width="${W - 56}" height="${H - 56}" rx="12" fill="none" stroke="url(#gold)" stroke-width="2" opacity="0.7"/>
    <g filter="url(#shadow)">${top}</g>
    <g filter="url(#shadow)">${bottom}</g>
    <circle cx="${W / 2}" cy="78" r="20" fill="#fff" stroke="url(#gold)" stroke-width="5"/>
    <circle cx="${W / 2}" cy="78" r="13" fill="#efe4dc"/>

    <text x="150" y="640" font-family="'Cormorant Garamond', serif" font-size="46" letter-spacing="4" fill="#a8606a">To:</text>
    <line x1="232" y1="642" x2="600" y2="642" stroke="#c4878d" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/>

    <text x="${W / 2}" y="790" text-anchor="middle" font-family="'Great Vibes', cursive" font-size="118" word-spacing="22" fill="#a65a66">Best Wishes</text>
    <path d="M300,826 q75,-14 150,0" stroke="url(#gold)" stroke-width="2" fill="none"/>
    <circle cx="${W / 2}" cy="821" r="4" fill="url(#gold)"/>
    <text x="${W / 2}" y="895" text-anchor="middle" font-family="'Cormorant Garamond', serif" font-size="38" letter-spacing="9" fill="#9c5a63">RESHU ANIL BAID</text>
  </g>
</svg>`;

const fonts = `<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500&family=Great+Vibes&display=swap" rel="stylesheet">`;

fs.writeFileSync('tag.html', `<!DOCTYPE html><html><head><meta charset="utf-8">${fonts}
<style>html,body{margin:0;background:#f1ece8}body{width:${W}px;height:${H}px}</style></head><body>${tag}</body></html>`);

// A4 print sheet: 9 tags (2.5in x 3.75in), with light cut marks
const cell = `<div class="t">${tag}</div>`;
fs.writeFileSync('print-sheet.html', `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Best Wishes Tags - Print Sheet</title>${fonts}
<style>@page{size:A4;margin:0}html,body{margin:0}
.sheet{width:210mm;height:297mm;display:grid;grid-template-columns:repeat(3,2.5in);grid-auto-rows:3.75in;gap:0;justify-content:center;align-content:center}
.t{width:2.5in;height:3.75in;outline:0.3px dashed #ccc}.t svg{display:block}</style></head>
<body><div class="sheet">${cell.repeat(9)}</div></body></html>`);
console.log('built');
