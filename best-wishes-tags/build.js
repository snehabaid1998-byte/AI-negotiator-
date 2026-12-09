// Builds a "Best Wishes" floral gift tag (SVG) + A4 print sheet.
// v2: layered realistic roses, centred composition, gold celebratory type.
const fs = require('fs');

let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const r = (a, b) => a + (b - a) * rnd();
const f = (n) => (+n).toFixed(1);
let uid = 0;

const W = 750, H = 1125; // 2.5in x 3.75in @300dpi

// ---------- helpers ----------
function smooth(pts, closed = true) {
  const n = pts.length, P = (i) => pts[(i + n) % n];
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = closed || i > 0 ? P(i - 1) : P(i), p1 = P(i), p2 = P(i + 1), p3 = closed || i < n - 2 ? P(i + 2) : P(i + 1);
    d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + (closed ? 'Z' : '');
}

const PAL = {
  pink:  { deep: '#a84f62', mid: '#de97a1', light: '#f6d3d3', lip: '#fff0ee', vein: '#9c4458' },
  peach: { deep: '#c06c4f', mid: '#eeb08e', light: '#fbdcc6', lip: '#fff5ec', vein: '#a85b40' },
  cream: { deep: '#c4867a', mid: '#efcabb', light: '#faeae1', lip: '#fffbf7', vein: '#b07468' },
};

// ---------- defs ----------
const grads = Object.entries(PAL).map(([k, c]) => `
  <linearGradient id="pg-${k}" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0" stop-color="${c.deep}"/><stop offset="0.38" stop-color="${c.mid}"/>
    <stop offset="0.8" stop-color="${c.light}"/><stop offset="1" stop-color="${c.lip}"/>
  </linearGradient>
  <linearGradient id="lip-${k}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${c.lip}"/><stop offset="1" stop-color="${c.light}"/>
  </linearGradient>
  <radialGradient id="ctr-${k}" cx="0.5" cy="0.5" r="0.6">
    <stop offset="0" stop-color="${c.vein}"/><stop offset="0.7" stop-color="${c.deep}"/><stop offset="1" stop-color="${c.mid}"/>
  </radialGradient>`).join('');

const defs = `
<defs>
  <filter id="paper" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="3" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.6  0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0.16 0"/>
  </filter>
  <filter id="ps" x="-30%" y="-30%" width="160%" height="160%">
    <feDropShadow dx="0" dy="-5" stdDeviation="4" flood-color="#6b2f3a" flood-opacity="0.28"/>
  </filter>
  <filter id="ls" x="-30%" y="-30%" width="160%" height="160%">
    <feDropShadow dx="2" dy="3" stdDeviation="3" flood-color="#33442f" flood-opacity="0.22"/>
  </filter>
  <filter id="drop" x="-20%" y="-20%" width="140%" height="140%">
    <feDropShadow dx="3" dy="6" stdDeviation="7" flood-color="#7a4b45" flood-opacity="0.22"/>
  </filter>
  <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2"/></filter>
  <filter id="tex" x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="5" result="t"/>
    <feDisplacementMap in="SourceGraphic" in2="t" scale="2.5"/>
  </filter>
  <filter id="foil" x="-5%" y="-20%" width="110%" height="140%">
    <feDropShadow dx="0" dy="1.5" stdDeviation="0.8" flood-color="#6e4a1c" flood-opacity="0.45"/>
  </filter>
  <radialGradient id="bg" cx="0.5" cy="0.5" r="0.75">
    <stop offset="0" stop-color="#fdf8f3"/><stop offset="0.7" stop-color="#f8ebe2"/><stop offset="1" stop-color="#f1dacd"/>
  </radialGradient>
  ${grads}
  <linearGradient id="lf-a" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0" stop-color="#4e6f49"/><stop offset="0.6" stop-color="#7e9f6f"/><stop offset="1" stop-color="#a9c095"/>
  </linearGradient>
  <linearGradient id="lf-b" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0" stop-color="#5d7d57"/><stop offset="0.6" stop-color="#95b285"/><stop offset="1" stop-color="#c3d3ae"/>
  </linearGradient>
  <radialGradient id="bl" cx="0.5" cy="1" r="1.1">
    <stop offset="0" stop-color="#efe2d6"/><stop offset="0.45" stop-color="#fdfaf5"/><stop offset="1" stop-color="#ffffff"/>
  </radialGradient>
  <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#a8742f"/><stop offset="0.25" stop-color="#e9c97f"/><stop offset="0.5" stop-color="#b98a3e"/>
    <stop offset="0.75" stop-color="#f3dc9e"/><stop offset="1" stop-color="#a06c2a"/>
  </linearGradient>
  <linearGradient id="goldT" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f4dea2"/><stop offset="0.45" stop-color="#c99a4c"/><stop offset="0.55" stop-color="#b3833a"/><stop offset="1" stop-color="#e3c07a"/>
  </linearGradient>
</defs>`;

// ---------- rose ----------
function petalPts(R, w, wav) {
  const pts = [[0.07 * R, 0], [0.38 * w * R, -0.22 * R], [0.62 * w * R, -0.55 * R]];
  const tips = [];
  for (let i = 0; i <= 8; i++) {
    const a = 0.75 - (1.5 * i) / 8;
    const rad = R * (0.97 + r(-wav, wav) + (i % 2 ? 0.02 : 0));
    tips.push([Math.sin(a) * w * 0.92 * rad, -Math.cos(a) * rad]);
  }
  return { pts: [...pts, ...tips, [-0.62 * w * R, -0.55 * R], [-0.38 * w * R, -0.22 * R], [-0.07 * R, 0]], tips };
}

function petal(R, w, k, rot, opts = {}) {
  const { pts, tips } = petalPts(R, w, opts.wav ?? 0.05);
  let g = `<g transform="rotate(${f(rot)})" filter="url(#ps)">`;
  g += `<path d="${smooth(pts)}" fill="url(#pg-${k})"/>`;
  // veins
  for (let i = -2; i <= 2; i++) {
    g += `<path d="M0,0 Q${f(i * 0.12 * R)},${f(-0.45 * R)} ${f(i * 0.24 * w * R)},${f(-0.82 * R)}" stroke="${PAL[k].vein}" stroke-opacity="0.09" stroke-width="1.2" fill="none"/>`;
  }
  // rolled lip
  if (opts.lip) {
    const depth = opts.lip;
    const inner = tips.slice(1, -1).reverse().map(([x, y], i) => [x * (1 - depth), y * (1 - depth) + Math.sin(i * 1.7) * R * 0.015]);
    g += `<path d="${smooth([...tips.slice(1, -1), ...inner])}" fill="url(#lip-${k})"/>`;
    g += `<path d="${smooth(inner, false)}" stroke="${PAL[k].deep}" stroke-opacity="0.35" stroke-width="1.4" fill="none"/>`;
  }
  // edge sheen
  g += `<path d="${smooth(tips, false)}" stroke="#fff" stroke-opacity="0.55" stroke-width="1.6" fill="none"/>`;
  return g + '</g>';
}

function rose(x, y, R, k, rot = 0, tilt = 0.92) {
  let g = `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)}) scale(1,${tilt})" filter="url(#tex)">`;
  const ring = (n, Rr, w, off, lip, wav) => {
    for (let i = 0; i < n; i++) g += petal(Rr * r(0.93, 1.05), w * r(0.92, 1.08), k, (360 / n) * i + off + r(-9, 9), { lip: rnd() < lip ? r(0.1, 0.17) : 0, wav });
  };
  ring(6, R, 0.78, 0, 0.75, 0.05);
  ring(6, R * 0.8, 0.72, 30, 0.7, 0.045);
  ring(5, R * 0.6, 0.7, 12, 0.85, 0.04);
  ring(5, R * 0.44, 0.75, 48, 1, 0.03);
  // heart: tight spiral of cupped petals
  const c = R * 0.27;
  g += `<circle r="${f(c)}" fill="url(#ctr-${k})"/>`;
  for (let i = 0; i < 5; i++) {
    const s = c * (1 - i * 0.17), a = i * 72 + r(-10, 10);
    g += `<g transform="rotate(${f(a)})" filter="url(#ps)"><path d="M${f(-s)},${f(s * 0.1)} C${f(-s * 0.95)},${f(-s * 0.9)} ${f(s * 0.95)},${f(-s * 0.9)} ${f(s)},${f(s * 0.1)} C${f(s * 0.55)},${f(-s * 0.35)} ${f(-s * 0.55)},${f(-s * 0.35)} ${f(-s)},${f(s * 0.1)}Z" fill="url(#pg-${k})"/>` +
      `<path d="M${f(-s * 0.9)},${f(-s * 0.3)} C${f(-s * 0.7)},${f(-s * 0.85)} ${f(s * 0.7)},${f(-s * 0.85)} ${f(s * 0.9)},${f(-s * 0.3)}" stroke="#fff" stroke-opacity="0.6" stroke-width="1.3" fill="none"/></g>`;
  }
  g += `<circle r="${f(c * 0.2)}" fill="${PAL[k].vein}" opacity="0.8"/>`;
  g += `<ellipse cx="${f(-R * 0.3)}" cy="${f(-R * 0.35)}" rx="${f(R * 0.32)}" ry="${f(R * 0.16)}" fill="#fff" opacity="0.16" filter="url(#soft)"/>`;
  return g + '</g>';
}

// ---------- foliage ----------
function leaflet(L, grad) {
  const w = L * 0.3, pts = [[0, 0]];
  const N = 14;
  for (let i = 1; i < N; i++) { const t = i / N; pts.push([Math.sin(Math.PI * t) ** 0.8 * w * (i % 2 ? 1.07 : 0.95), -L * t]); }
  pts.push([0, -L]);
  for (let i = N - 1; i > 0; i--) { const t = i / N; pts.push([-(Math.sin(Math.PI * t) ** 0.8) * w * (i % 2 ? 1.07 : 0.95), -L * t]); }
  let g = `<path d="${smooth(pts)}" fill="url(#${grad})"/>`;
  g += `<path d="M0,0 ${pts.slice(0, N + 1).map(([x, y]) => `L${f(x)},${f(y)}`).join(' ')} L0,0Z" fill="#2f4a2e" opacity="0.18"/>`;
  g += `<path d="M0,0 Q${f(w * 0.06)},${f(-L * 0.5)} 0,${f(-L * 0.97)}" stroke="#dfe8cf" stroke-opacity="0.75" stroke-width="1.5" fill="none"/>`;
  for (let i = 1; i <= 5; i++) {
    const yy = -L * 0.15 * i;
    g += `<path d="M0,${f(yy)} q${f(w * 0.45)},${f(-L * 0.05)} ${f(w * 0.8)},${f(-L * 0.13)} M0,${f(yy)} q${f(-w * 0.45)},${f(-L * 0.05)} ${f(-w * 0.8)},${f(-L * 0.13)}" stroke="#dfe8cf" stroke-opacity="0.35" stroke-width="0.9" fill="none"/>`;
  }
  return g;
}

// compound rose leaf: stalk with 3 or 5 leaflets
function leaf(x, y, L, rot, n = 3) {
  const grad = rnd() < 0.5 ? 'lf-a' : 'lf-b';
  let g = `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)})" filter="url(#ls)">`;
  g += `<path d="M0,0 Q${f(L * 0.04)},${f(-L * 0.6)} 0,${f(-L * 1.15)}" stroke="#6b8a5e" stroke-width="2.2" fill="none"/>`;
  const pairs = (n - 1) / 2;
  for (let p = 0; p < pairs; p++) {
    const yy = -L * (0.35 + p * 0.38), s = L * (0.55 + p * 0.08);
    g += `<g transform="translate(0,${f(yy)}) rotate(-58)">${leaflet(s, grad)}</g>`;
    g += `<g transform="translate(0,${f(yy)}) rotate(58)">${leaflet(s, grad)}</g>`;
  }
  g += `<g transform="translate(0,${f(-L * 1.1)})">${leaflet(L * 0.75, grad)}</g>`;
  return g + '</g>';
}

function blossom(x, y, s, rot = 0) {
  let g = `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)})" filter="url(#ls)">`;
  for (let i = 0; i < 5; i++) {
    g += `<path d="M0,0 C${f(s * 0.45)},${f(-s * 0.2)} ${f(s * 0.5)},${f(-s * 0.95)} ${f(s * 0.1)},${f(-s)} L0,${f(-s * 0.9)} L${f(-s * 0.1)},${f(-s)} C${f(-s * 0.5)},${f(-s * 0.95)} ${f(-s * 0.45)},${f(-s * 0.2)} 0,0Z" transform="rotate(${i * 72})" fill="url(#bl)" stroke="#e3d6c8" stroke-width="0.7"/>`;
  }
  g += `<circle r="${f(s * 0.2)}" fill="#e6d9a0"/>`;
  for (let i = 0; i < 6; i++) g += `<circle cx="${f(Math.cos(i) * s * 0.26)}" cy="${f(Math.sin(i) * s * 0.26)}" r="${f(s * 0.045)}" fill="#b69a54"/>`;
  return g + '</g>';
}
const cluster = (x, y, s, n = 4) => { let g = ''; for (let i = 0; i < n; i++) g += blossom(x + r(-s, s) * 1.1, y + r(-s, s) * 0.9, s * r(0.7, 1), r(0, 72)); return g; };

function bud(x, y, s, rot, k = 'pink') {
  const c = PAL[k];
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)})" filter="url(#ls)">
    <path d="M0,${f(s * 1.6)} Q${f(s * 0.1)},${f(s * 0.7)} 0,${f(s * 0.1)}" stroke="#6b8a5e" stroke-width="2.4" fill="none"/>
    <path d="M0,${f(s * 0.15)} C${f(s * 0.55)},${f(-s * 0.05)} ${f(s * 0.38)},${f(-s * 0.95)} 0,${f(-s * 1.1)} C${f(-s * 0.38)},${f(-s * 0.95)} ${f(-s * 0.55)},${f(-s * 0.05)} 0,${f(s * 0.15)}Z" fill="url(#pg-${k})"/>
    <path d="M${f(-s * 0.3)},${f(-s * 0.55)} C${f(-s * 0.05)},${f(-s * 0.95)} ${f(s * 0.25)},${f(-s * 0.7)} ${f(s * 0.35)},${f(-s * 0.2)}" stroke="${c.deep}" stroke-opacity="0.5" stroke-width="1.2" fill="none"/>
    <path d="M0,${f(s * 0.15)} C${f(s * 0.5)},${f(-s * 0.1)} ${f(s * 0.55)},${f(-s * 0.5)} ${f(s * 0.62)},${f(-s * 0.8)} C${f(s * 0.35)},${f(-s * 0.45)} ${f(s * 0.2)},${f(-s * 0.2)} 0,${f(s * 0.15)}Z
             M0,${f(s * 0.15)} C${f(-s * 0.5)},${f(-s * 0.1)} ${f(-s * 0.55)},${f(-s * 0.5)} ${f(-s * 0.62)},${f(-s * 0.8)} C${f(-s * 0.35)},${f(-s * 0.45)} ${f(-s * 0.2)},${f(-s * 0.2)} 0,${f(s * 0.15)}Z" fill="#6f8f60"/>
  </g>`;
}

const stem = (d) => `<path d="${d}" stroke="#6b8a5e" stroke-width="3" fill="none" stroke-linecap="round"/>`;

// ---------- composition (centred & symmetric) ----------
const cx = W / 2;
let top = '';
// sweeping stems
top += stem(`M${cx},250 C${cx - 140},235 ${cx - 260},250 ${cx - 330},300`);
top += stem(`M${cx},250 C${cx + 140},235 ${cx + 260},250 ${cx + 330},300`);
// back foliage fanning out
[[cx - 300, 290, 95, -110, 5], [cx + 300, 290, 95, 110, 5], [cx - 230, 200, 90, -60, 3], [cx + 230, 200, 90, 60, 3],
 [cx - 140, 340, 80, -150, 3], [cx + 140, 340, 80, 150, 3], [cx - 60, 150, 85, -20, 3], [cx + 60, 150, 85, 20, 3]]
  .forEach(([x, y, L, a, n]) => (top += leaf(x, y, L, a, n)));
top += bud(cx - 330, 210, 24, -70, 'pink') + bud(cx + 330, 210, 24, 70, 'pink');
top += bud(cx - 285, 175, 20, -45, 'cream') + bud(cx + 285, 175, 20, 45, 'cream');
top += cluster(cx - 260, 300, 24, 4) + cluster(cx + 260, 300, 24, 4);
// roses: big centre, flanking pair, small outer pair
top += rose(cx - 205, 265, 72, 'cream', -20);
top += rose(cx + 205, 265, 72, 'cream', 25);
top += rose(cx - 115, 245, 92, 'peach', 10);
top += rose(cx + 115, 245, 92, 'peach', -15);
top += rose(cx, 255, 118, 'pink', 5, 0.95);
// front accents
top += leaf(cx - 175, 345, 60, -165, 3) + leaf(cx + 175, 345, 60, 165, 3);
top += cluster(cx - 60, 355, 18, 3) + cluster(cx + 60, 355, 18, 3);

let bottom = '';
const by = 1000;
bottom += stem(`M${cx},${by} C${cx - 90},${by + 5} ${cx - 170},${by - 5} ${cx - 220},${by - 30}`);
bottom += stem(`M${cx},${by} C${cx + 90},${by + 5} ${cx + 170},${by - 5} ${cx + 220},${by - 30}`);
bottom += leaf(cx - 200, by - 20, 65, -100, 5) + leaf(cx + 200, by - 20, 65, 100, 5);
bottom += leaf(cx - 95, by + 30, 55, -140, 3) + leaf(cx + 95, by + 30, 55, 140, 3);
bottom += bud(cx - 230, by - 45, 17, -80, 'peach') + bud(cx + 230, by - 45, 17, 80, 'peach');
bottom += cluster(cx - 125, by - 10, 16, 3) + cluster(cx + 125, by - 10, 16, 3);
bottom += rose(cx - 72, by, 48, 'peach', -10) + rose(cx + 72, by, 48, 'peach', 15);
bottom += rose(cx, by, 62, 'pink', 0, 0.94);

// gold sparkles
const star = (x, y, s, o = 0.9) => `<path d="M${x},${y - s} Q${x},${y} ${x + s},${y} Q${x},${y} ${x},${y + s} Q${x},${y} ${x - s},${y} Q${x},${y} ${x},${y - s}Z" fill="url(#gold)" opacity="${o}"/>`;
const sparkles = [[150, 470, 9], [600, 470, 9], [120, 560, 5], [630, 560, 5], [150, 880, 7], [600, 880, 7], [90, 700, 4], [660, 700, 4], [235, 420, 4], [515, 420, 4]]
  .map(([x, y, s]) => star(x, y, s)).join('');

// ornate divider
const divider = (y, w = 120) => `
  <path d="M${cx - w},${y} L${cx - 16},${y} M${cx + 16},${y} L${cx + w},${y}" stroke="#c49b57" stroke-width="1.6"/>
  <path d="M${cx},${y - 8} L${cx + 8},${y} L${cx},${y + 8} L${cx - 8},${y}Z" fill="url(#gold)"/>
  <circle cx="${cx - w - 6}" cy="${y}" r="2.5" fill="url(#gold)"/><circle cx="${cx + w + 6}" cy="${y}" r="2.5" fill="url(#gold)"/>`;

const corner = (x, y, sx, sy) => `<path transform="translate(${x},${y}) scale(${sx},${sy})" d="M0,40 Q0,0 40,0 M10,40 Q10,10 40,10 M0,0 m14,14 l5,5" stroke="url(#gold)" stroke-width="1.6" fill="none"/>`;

const tag = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" height="100%">
  ${defs}
  <clipPath id="clip"><rect width="${W}" height="${H}" rx="20"/></clipPath>
  <g clip-path="url(#clip)">
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    <rect width="${W}" height="${H}" filter="url(#paper)"/>
    <rect x="26" y="26" width="${W - 52}" height="${H - 52}" rx="10" fill="none" stroke="url(#gold)" stroke-width="2.5"/>
    <rect x="38" y="38" width="${W - 76}" height="${H - 76}" rx="6" fill="none" stroke="url(#gold)" stroke-width="0.9" opacity="0.8"/>
    ${corner(46, 46, 1, 1)}${corner(W - 46, 46, -1, 1)}${corner(46, H - 46, 1, -1)}${corner(W - 46, H - 46, -1, -1)}

    <circle cx="${cx}" cy="82" r="21" fill="#fff" stroke="url(#gold)" stroke-width="5"/>
    <circle cx="${cx}" cy="82" r="13" fill="#eadbd1"/>

    <g filter="url(#drop)">${top}</g>
    ${sparkles}

    <text x="${cx}" y="555" text-anchor="middle" font-family="'Cormorant Garamond', serif" font-style="italic" font-size="44" fill="#8f4f5b">To</text>
    <line x1="${cx - 190}" y1="605" x2="${cx + 190}" y2="605" stroke="#b9848a" stroke-width="1.6"/>

    ${divider(668)}

    <text x="${cx}" y="790" text-anchor="middle" font-family="'Pinyon Script', cursive" font-size="122" fill="url(#goldT)" filter="url(#foil)">Best Wishes</text>

    <text x="${cx}" y="870" text-anchor="middle" font-family="'Cinzel', serif" font-weight="600" font-size="34" letter-spacing="7" fill="#8f4f5b">RESHU ANIL BAID</text>
    ${divider(900, 70)}

    <g filter="url(#drop)">${bottom}</g>
  </g>
</svg>`;

const fonts = `<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600&family=Cormorant+Garamond:ital,wght@1,500&family=Pinyon+Script&display=swap" rel="stylesheet">`;

fs.writeFileSync('tag.html', `<!DOCTYPE html><html><head><meta charset="utf-8">${fonts}
<style>html,body{margin:0;background:#f1ece8}body{width:${W}px;height:${H}px}</style></head><body>${tag}</body></html>`);

const cell = `<div class="t">${tag}</div>`;
fs.writeFileSync('print-sheet.html', `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Best Wishes Tags - Print Sheet</title>${fonts}
<style>@page{size:A4;margin:0}html,body{margin:0}
.sheet{width:210mm;height:297mm;display:grid;grid-template-columns:repeat(3,2.5in);grid-auto-rows:3.75in;justify-content:center;align-content:center}
.t{width:2.5in;height:3.75in;outline:0.3px dashed #ccc}.t svg{display:block}</style></head>
<body><div class="sheet">${cell.repeat(9)}</div></body></html>`);
console.log('built');
