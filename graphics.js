/* Fabric graphics library. Version 1.0, 16-Dec-2026 17:55 IST.
   Every drawing is generated from yarn geometry: knits are built from interlocking loops,
   weaves from warp and weft yarns crossing over and under in the real weave order.
   API: FabricGraphics.list (metadata), .body(id) (SVG markup without wrapper), .defs() (shared gradients),
        .svg(id) (stand-alone SVG text, for copying), .sprite() (one hidden SVG with every drawing as a <symbol>). */
(function () {
  const W = 420, H = 150;
  const f = n => Math.round(n * 10) / 10;
  const DEFS = new Map();
  const seeded = s => () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const m = v => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
    return '#' + [m(r), m(g), m(b)].map(v => v.toString(16).padStart(2, '0')).join('');
  }
  /* shared gradients: tube shading across a yarn, raised cells, recessed cells */
  function grad(c, dir) {
    const id = 'fg' + dir + c.slice(1);
    if (!DEFS.has(id)) {
      if (dir === 'r') DEFS.set(id, `<radialGradient id="${id}" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="${shade(c, .55)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -.38)}"/></radialGradient>`);
      else if (dir === 'w') DEFS.set(id, `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(c, -.42)}"/><stop offset=".5" stop-color="${shade(c, -.12)}"/><stop offset="1" stop-color="${shade(c, .18)}"/></linearGradient>`);
      else {
        const xy = dir === 'v' ? 'x1="0" y1="0" x2="1" y2="0"' : 'x1="0" y1="0" x2="0" y2="1"';
        DEFS.set(id, `<linearGradient id="${id}" ${xy}><stop offset="0" stop-color="${shade(c, -.42)}"/><stop offset=".32" stop-color="${shade(c, .3)}"/><stop offset=".62" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -.5)}"/></linearGradient>`);
      }
    }
    return `url(#${id})`;
  }
  /* a yarn drawn as a shaded tube: dark outline, body, highlight */
  function yarn(d, c, w, op = 1) {
    return `<g opacity="${op}" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${shade(c, -.5)}" stroke-width="${f(w + 1.8)}"/><path d="${d}" stroke="${c}" stroke-width="${f(w)}"/><path d="${d}" stroke="${shade(c, .5)}" stroke-width="${f(w * .3)}" transform="translate(${f(-w * .17)} ${f(-w * .17)})" opacity=".85"/></g>`;
  }
  /* ---------- knits ---------- */
  /* one plain stitch, from the left sinker loop to the right sinker loop */
  function stitch(cx, y, sw, sh) {
    return `C${f(cx - sw * .1)} ${f(y + sh * .86)} ${f(cx - sw * .64)} ${f(y + sh * .42)} ${f(cx - sw * .38)} ${f(y + sh * .02)}` +
      `C${f(cx - sw * .22)} ${f(y - sh * .34)} ${f(cx + sw * .22)} ${f(y - sh * .34)} ${f(cx + sw * .38)} ${f(y + sh * .02)}` +
      `C${f(cx + sw * .64)} ${f(y + sh * .42)} ${f(cx + sw * .1)} ${f(y + sh * .86)} ${f(cx + sw * .5)} ${f(y + sh)}`;
  }
  const course = (x0, y, n, sw, sh) => { let d = `M${f(x0)} ${f(y + sh)}`; for (let i = 0; i < n; i++) d += stitch(x0 + sw * (i + .5), y, sw, sh); return d; };
  /* face of single jersey: newer courses (higher up) lie over the heads of the course below */
  function jersey(o) {
    const { sw = 18, sh = 17, c = '#5b6aa8', ox = 0, yw = sw * .27, w = W, h = H, back = false, op = 1 } = o;
    const dy = sh * .64, n = Math.ceil(w / sw) + 2, rows = [];
    for (let y = -sh; y < h + sh; y += dy) rows.push(y);
    if (!back) rows.reverse();
    return rows.map(y => yarn(course(ox - sw, y, n, sw, sh), c, yw, op)).join('');
  }
  const bg = (c, w = W, h = H) => `<rect width="${w}" height="${h}" fill="${c}"/>`;
  const K = {};
  K.jersey = () => bg('#323a5e') + jersey({ c: '#6574b4' });
  K.slub = () => {
    const r = seeded(7), sw = 18, sh = 17, dy = sh * .64, c = '#c9a27a'; let o = bg('#6e5640');
    const rows = []; for (let y = -sh; y < H + sh; y += dy) rows.push(y);
    rows.reverse().forEach((y, ri) => {
      let x = -sw; const thick = r() < .35;
      for (let i = 0; i < 26; i++) {
        const t = thick && i > 4 && i < 4 + r() * 18 ? 1.6 + r() * .5 : .8 + r() * .35;
        o += yarn(`M${f(x + sw * i)} ${f(y + sh)}` + stitch(x + sw * (i + .5), y, sw, sh), t > 1.4 ? shade(c, .18) : c, sw * .24 * t);
      }
    });
    return o;
  };
  K.interlock = () => bg('#141c38') + jersey({ sw: 12, sh: 12, c: '#26335f', ox: 6, op: .9 }) + jersey({ sw: 12, sh: 12, c: '#3a4a86' });
  K.double = () => {
    DEFS.set('fgclipdbl', `<clipPath id="fgclipdbl"><path d="M0 0H420V64L300 150H0Z"/></clipPath>`);
    DEFS.set('fgcurl', `<linearGradient id="fgcurl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>`);
    return bg('#6b7183') + jersey({ sw: 13, sh: 13, c: '#b9bfd0' }) +
      `<g clip-path="url(#fgclipdbl)">${bg('#22252e')}${jersey({ sw: 14, sh: 14, c: '#4a4f5c' })}</g>` +
      `<path d="M300 150L420 64V92Q360 118 326 150Z" fill="url(#fgcurl)"/><path d="M300 150L420 64" stroke="#f2f3f7" stroke-width="2.5" opacity=".7"/>` +
      yarn('M318 150Q352 118 420 80', '#4a4f5c', 4);
  };
  K.rib = () => {
    const sw = 18, sh = 17, dy = sh * .64, c = '#e9e2d0'; let o = bg('#8d8471');
    for (let i = 1; i < 26; i += 2) o += `<rect x="${f(i * sw - sw)}" y="0" width="${sw}" height="${H}" fill="#5c5547"/>`;
    const rows = []; for (let y = -sh; y < H + sh; y += dy) rows.push(y);
    rows.forEach(y => { for (let i = 1; i < 26; i += 2) { const cx = i * sw - sw * .5; o += yarn(`M${f(cx - sw * .55)} ${f(y + sh * .55)}Q${f(cx)} ${f(y + sh * .05)} ${f(cx + sw * .55)} ${f(y + sh * .55)}`, shade(c, -.2), sw * .26); } });
    rows.reverse().forEach(y => { for (let i = 0; i < 26; i += 2) { const cx = i * sw - sw * .5; o += yarn(`M${f(cx - sw * .5)} ${f(y + sh)}` + stitch(cx, y, sw, sh), c, sw * .27); } });
    return o;
  };
  K.pique = () => {
    const c = '#f1f0ea'; let o = bg('#b9b8b0') + jersey({ sw: 9, sh: 9, c: '#dcdbd3' });
    const cw = 26, chh = 22;
    for (let r = -1; r < H / chh + 1; r++) for (let q = -1; q < W / cw + 1; q++) {
      const x = q * cw + (r % 2 ? cw / 2 : 0), y = r * chh;
      o += `<path d="M${x} ${y + 2}L${x + 11} ${y + 11}L${x} ${y + 20}L${x - 11} ${y + 11}Z" fill="${grad(c, 'r')}" stroke="${shade(c, -.3)}" stroke-width=".8"/>`;
      o += `<ellipse cx="${x + 13}" cy="${y + 11}" rx="2.2" ry="3" fill="#6f6e66"/>`;
    }
    return o;
  };
  K.ottoman = () => {
    const c = '#8a7461'; let o = bg('#3b2f25') + jersey({ sw: 7, sh: 7, c: '#5f4e40' });
    for (let y = 2; y < H; y += 25) {
      o += `<rect x="-5" y="${y}" width="${W + 10}" height="19" rx="9.5" fill="${grad(c, 'h')}"/>`;
      for (let x = 3; x < W; x += 9) o += `<path d="M${x} ${y + 5}L${x + 4.5} ${y + 14}L${x + 9} ${y + 5}" fill="none" stroke="${shade(c, -.35)}" stroke-width="1.1" opacity=".55"/>`;
    }
    return o;
  };
  K.waffle = () => {
    const c = '#d9cdb6', s = 30, rw = 8; let o = bg(shade(c, -.3));
    for (let y = 0; y < H + s; y += s) for (let x = 0; x < W + s; x += s) o += `<rect x="${x + rw / 2}" y="${y + rw / 2}" width="${s - rw}" height="${s - rw}" rx="3" fill="${grad(c, 'w')}"/>`;
    for (let y = 0; y < H + s; y += s) o += `<rect x="0" y="${y - rw / 2}" width="${W}" height="${rw}" rx="${rw / 2}" fill="${grad(c, 'h')}"/>`;
    for (let x = 0; x < W + s; x += s) o += `<rect x="${x - rw / 2}" y="0" width="${rw}" height="${H}" rx="${rw / 2}" fill="${grad(c, 'v')}"/>`;
    return o;
  };
  K.terry = () => {
    DEFS.set('fgcliptl', `<clipPath id="fgcliptl"><rect width="215" height="150"/></clipPath>`);
    DEFS.set('fgfold', `<linearGradient id="fgfold" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>`);
    const r = seeded(3), lc = '#dfe3ec'; let o = bg('#8d95a8');
    for (let y = 4; y < H + 10; y += 11) for (let x = 200 + (y % 22 ? 6 : 0); x < W + 10; x += 13) {
      const j = r() * 3;
      o += yarn(`M${f(x)} ${f(y + 9)}C${f(x - 3)} ${f(y - 5 - j)} ${f(x + 12)} ${f(y - 5 - j)} ${f(x + 9)} ${f(y + 9)}`, lc, 3.2);
    }
    o += `<g clip-path="url(#fgcliptl)">${bg('#4b5468')}${jersey({ sw: 14, sh: 13, c: '#7d879e' })}</g>`;
    o += `<rect x="215" y="0" width="22" height="150" fill="url(#fgfold)"/><path d="M215 0V150" stroke="#eef0f5" stroke-width="2" opacity=".6"/>`;
    return o;
  };
  /* ---------- weaves ---------- */
  function weave(o) {
    const { cw, ch, over, warpC, weftC, warpW = .78, weftW = .84, warpWf, weftWf, gap = '#1d1f26' } = o;
    const cols = Math.ceil(W / cw) + 1, rows = Math.ceil(H / ch) + 1; let b = bg(gap);
    const ww = c => cw * (warpWf ? warpWf(c) : warpW), wh = r => ch * (weftWf ? weftWf(r) : weftW);
    for (let c = 0; c < cols; c++) b += `<rect x="${f(c * cw + (cw - ww(c)) / 2)}" y="0" width="${f(ww(c))}" height="${H}" fill="${grad(warpC(c), 'v')}"/>`;
    for (let r = 0; r < rows; r++) b += `<rect x="0" y="${f(r * ch + (ch - wh(r)) / 2)}" width="${W}" height="${f(wh(r))}" fill="${grad(weftC(r), 'h')}"/>`;
    for (let c = 0; c < cols; c++) {
      let r = 0; const x = c * cw + (cw - ww(c)) / 2;
      while (r < rows) {
        if (!over(c, r)) { r++; continue; }
        const s = r; while (r < rows && over(c, r)) r++;
        const y = s * ch + ch * .06, hh = (r - s) * ch - ch * .12;
        b += `<rect x="${f(x + 1.2)}" y="${f(y + 1.5)}" width="${f(ww(c))}" height="${f(hh)}" rx="${f(ww(c) / 2)}" fill="#000" opacity=".28"/>`;
        b += `<rect x="${f(x)}" y="${f(y)}" width="${f(ww(c))}" height="${f(hh)}" rx="${f(Math.min(ww(c), hh) / 2)}" fill="${grad(warpC(c), 'v')}"/>`;
      }
    }
    return b;
  }
  const plain = (c, r) => (c + r) % 2 === 0;
  const V = {};
  V.poplin = () => weave({ cw: 5, ch: 7, over: plain, warpC: () => '#e3ebf7', weftC: () => '#d2ddef', warpW: .74, weftW: .9, gap: '#8293b0' });
  V.oxford = () => weave({ cw: 6, ch: 11, over: (c, r) => (Math.floor(c / 2) + r) % 2 === 0, warpC: () => '#7d9bd1', weftC: () => '#f5f3ee', warpW: .8, weftW: .9, gap: '#5a6b8c' });
  V.pinpoint = () => weave({ cw: 4, ch: 7, over: (c, r) => (Math.floor(c / 2) + r) % 2 === 0, warpC: () => '#e7a9b5', weftC: () => '#fbf9f6', warpW: .82, weftW: .9, gap: '#a7838a' });
  V.royalox = () => weave({ cw: 6, ch: 9, over: (c, r) => (Math.floor(c / 2) + r) % 3 !== 0, warpC: () => '#94bde6', weftC: () => '#ffffff', warpW: .84, weftW: .86, gap: '#55708f' }) +
    `<rect width="${W}" height="${H}" fill="#fff" opacity=".08"/>`;
  V.twill = () => weave({ cw: 8, ch: 8, over: (c, r) => ((c - r) % 3 + 3) % 3 < 2, warpC: () => '#2b3a68', weftC: () => '#4a5a8a', gap: '#0e1428' });
  V.herring = () => weave({ cw: 7, ch: 7, over: (c, r) => { const d = Math.floor(c / 8) % 2 ? c + r : c - r; return ((d % 4) + 4) % 4 < 2; }, warpC: () => '#45484f', weftC: () => '#bcc0c8', gap: '#1b1c20' });
  V.dobby = () => weave({ cw: 6, ch: 7, over: (c, r) => { const dx = Math.abs((c % 10) - 5), dy = Math.abs((r % 10) - 5); return dx + dy <= 2 ? true : plain(c, r); }, warpC: () => '#a9c2e6', weftC: () => '#ffffff', gap: '#5c7092' });
  V.linen = () => { const r1 = seeded(11), r2 = seeded(29), wa = [], we = [], ca = [], ce = []; for (let i = 0; i < 120; i++) { wa.push(.55 + r1() * .45); we.push(.5 + r2() * .48); ca.push(shade('#cdbb98', (r1() - .5) * .25)); ce.push(shade('#d8c9a8', (r2() - .5) * .25)); }
    return weave({ cw: 8, ch: 8, over: plain, warpC: c => ca[c], weftC: r => ce[r], warpWf: c => wa[c], weftWf: r => we[r], gap: '#6b5c44' }); };
  V.chambray = () => weave({ cw: 7, ch: 7, over: plain, warpC: () => '#3f5f9c', weftC: () => '#f0efe9', gap: '#22324f' });
  V.denim = () => weave({ cw: 7, ch: 7, over: (c, r) => ((c + r) % 4 + 4) % 4 !== 0, warpC: () => '#24406f', weftC: () => '#e9e4d8', gap: '#101c33' });
  V.seer = () => { let o = weave({ cw: 6, ch: 6, over: plain, warpC: c => Math.floor(c / 4) % 2 ? '#6d8fd0' : '#f7f8fb', weftC: () => '#f7f8fb', gap: '#8796b5' });
    for (let x = 24; x < W; x += 48) for (let y = 0; y < H; y += 14) o += `<ellipse cx="${x + 12}" cy="${y + 5}" rx="13" ry="4" fill="#fff" opacity=".35"/><ellipse cx="${x + 12}" cy="${y + 10}" rx="13" ry="3" fill="#000" opacity=".12"/>`;
    return o; };
  V.flannel = () => { const pal = ['#9b2f2b', '#9b2f2b', '#9b2f2b', '#9b2f2b', '#9b2f2b', '#232a48', '#232a48', '#232a48', '#c49a3a', '#232a48', '#232a48', '#9b2f2b'];
    let o = weave({ cw: 6, ch: 6, over: (c, r) => ((c - r) % 4 + 4) % 4 < 2, warpC: c => pal[Math.floor(c / 2) % 12], weftC: r => pal[Math.floor(r / 2) % 12], gap: '#1a1416' });
    const r = seeded(5); for (let i = 0; i < 420; i++) { const x = r() * W, y = r() * H, a = r() * 6.28; o += `<path d="M${f(x)} ${f(y)}l${f(Math.cos(a) * 4)} ${f(Math.sin(a) * 4)}" stroke="#f4e9de" stroke-width=".6" opacity=".35"/>`; }
    return o; };
  /* ---------- explanatory drawings ---------- */
  const X = {};
  X.hero = () => {
    const sw = 70, sh = 66, dy = sh * .6, yw = sw * .25, n = 10; let o = bg('#262d78', 560, 420);
    const rows = []; for (let y = -sh; y < 420 + sh; y += dy) rows.push(y);
    rows.reverse().forEach(y => { for (let i = 0; i < n; i++) { const cx = -sw / 2 + sw * i; o += yarn(`M${f(cx - sw / 2)} ${f(y + sh)}` + stitch(cx, y, sw, sh), i === 5 ? '#ff8b7d' : '#f1ede4', yw); } });
    return o;
  };
  X.weights = () => {
    const list = [[120, 'Light'], [160, 'Everyday'], [200, 'Mid'], [240, 'Heavy'], [320, 'Sweat']];
    let o = bg('#ffffff', 560, 190);
    list.forEach(([g, n], i) => {
      const x = 14 + i * 110, t = 4 + (g - 100) / 16, mid = 92;
      let d = `M${x + 10} ${mid}`; for (let k = 0; k < 10; k++) d += ` Q${x + 10 + k * 8 + 4} ${mid + (k % 2 ? 1 : -1) * t * .7} ${x + 10 + k * 8 + 8} ${mid}`;
      o += `<rect x="${x - 4}" y="20" width="104" height="140" rx="10" fill="#eef0fb"/>`;
      o += yarn(d, '#262d78', t);
      o += `<text x="${x + 48}" y="46" text-anchor="middle" font-family="Archivo,Arial,sans-serif" font-weight="800" font-size="20" fill="#16182e">${g}</text>`;
      o += `<text x="${x + 48}" y="142" text-anchor="middle" font-family="Instrument Sans,Arial,sans-serif" font-size="14" fill="#555a76">${n}</text>`;
    });
    return o;
  };
  X.ply = () => {
    DEFS.set('fgclipply', `<clipPath id="fgclipply"><rect x="20" y="30" width="380" height="22" rx="11"/></clipPath>`);
    let o = bg('#ffffff', 420, 170) + `<rect x="20" y="30" width="380" height="22" rx="11" fill="${grad('#262d78', 'h')}"/><g clip-path="url(#fgclipply)">`;
    for (let x = 0; x < 420; x += 7) o += `<path d="M${x} 52L${x + 14} 30" stroke="#8f97ff" stroke-width="1.3" opacity=".7"/>`;
    o += `</g>`;
    const A = [], B = []; for (let x = 20; x <= 400; x += 2) { A.push([x, 122 + Math.sin((x - 20) / 18) * 8]); B.push([x, 122 - Math.sin((x - 20) / 18) * 8]); }
    for (let s = 0; s < A.length - 1; s += 14) {
      const seg = (P) => 'M' + P.slice(s, s + 15).map(p => f(p[0]) + ' ' + f(p[1])).join('L');
      const first = Math.floor(s / 14) % 2;
      o += first ? yarn(seg(A), '#262d78', 13) + yarn(seg(B), '#c4362b', 13) : yarn(seg(B), '#c4362b', 13) + yarn(seg(A), '#262d78', 13);
    }
    o += `<text x="20" y="20" font-family="Instrument Sans,Arial,sans-serif" font-size="14" fill="#16182e">1 ply: one spun strand, fibres twisted together</text>`;
    o += `<text x="20" y="160" font-family="Instrument Sans,Arial,sans-serif" font-size="14" fill="#16182e">2 ply: two strands twisted around each other</text>`;
    return o;
  };
  /* fibre icons, 120 x 120 */
  const F = {};
  F.cotton = () => { let o = bg('#f3f0e8', 120, 120); [[42, 52], [74, 50], [58, 40], [50, 72], [72, 72]].forEach(([x, y]) => o += `<circle cx="${x}" cy="${y}" r="20" fill="${grad('#f4f4f2', 'r')}" stroke="#c9c6bd"/>`);
    o += `<path d="M40 92L60 78L80 92L60 110Z" fill="#6b4a2f"/><path d="M60 78V110" stroke="#4a321f" stroke-width="2"/>`; return o; };
  F.modal = () => bg('#eef3ee', 120, 120) + `<path d="M60 18C92 30 100 74 60 104C20 74 28 30 60 18Z" fill="${grad('#5f8a55', 'r')}"/><path d="M60 22V104M60 44L78 36M60 60L82 52M60 76L78 70M60 44L42 36M60 60L38 52M60 76L42 70" stroke="#e9f2e4" stroke-width="2" fill="none"/>` + yarn('M8 112C40 100 80 118 112 104', '#c7b48f', 5);
  F.viscose = () => bg('#f2eee6', 120, 120) + `<circle cx="60" cy="56" r="38" fill="#c9a06b"/><circle cx="60" cy="56" r="28" fill="none" stroke="#8a6238" stroke-width="2"/><circle cx="60" cy="56" r="16" fill="none" stroke="#8a6238" stroke-width="2"/><circle cx="60" cy="56" r="5" fill="#8a6238"/>` + yarn('M10 108C40 96 80 116 110 102', '#d8cfe0', 5);
  F.lyocell = () => bg('#eef2f3', 120, 120) + `<path d="M30 96C30 56 60 26 96 18C92 58 66 92 30 96Z" fill="${grad('#6f9a9a', 'r')}"/><path d="M30 96L92 22" stroke="#e8f2f2" stroke-width="2"/>` + yarn('M10 110C40 100 80 116 110 104', '#c9d6dc', 5);
  F.polyester = () => bg('#eef0fb', 120, 120) + yarn('M10 40C40 30 80 50 110 38', '#5b6bd8', 9) + yarn('M10 62C40 52 80 72 110 60', '#7a88e6', 9) + yarn('M10 84C40 74 80 94 110 82', '#4351b8', 9);
  F.cvc = () => { let o = F.cotton().replace(/<rect[^>]*>/, bg('#eef0fb', 120, 120)); return o + yarn('M6 114C40 98 80 118 114 100', '#5b6bd8', 7); };
  F.elastane = () => { let d = ''; for (let t = 0; t <= 7.001; t += .04) { const x = 16 + t * 11 + 9 * Math.sin(t * 6.283), y = 60 - 34 * Math.cos(t * 6.283); d += (d ? 'L' : 'M') + f(x) + ' ' + f(y); } return bg('#fbefee', 120, 120) + yarn(d, '#c4362b', 5); };

  const list = [
    ['jersey', 'Single jersey', 'knit', K.jersey], ['slub', 'Slub jersey', 'knit', K.slub], ['interlock', 'Interlock', 'knit', K.interlock],
    ['double', 'Double knit', 'knit', K.double], ['rib', 'Rib knit', 'knit', K.rib], ['pique', 'Pique', 'knit', K.pique],
    ['ottoman', 'Ottoman', 'knit', K.ottoman], ['waffle', 'Waffle', 'knit', K.waffle], ['terry', 'French terry', 'knit', K.terry],
    ['poplin', 'Poplin', 'weave', V.poplin], ['oxford', 'Oxford', 'weave', V.oxford], ['pinpoint', 'Pinpoint oxford', 'weave', V.pinpoint],
    ['royalox', 'Royal oxford', 'weave', V.royalox], ['twill', 'Twill', 'weave', V.twill], ['herring', 'Herringbone', 'weave', V.herring],
    ['dobby', 'Dobby', 'weave', V.dobby], ['linen', 'Linen', 'weave', V.linen], ['chambray', 'Chambray', 'weave', V.chambray],
    ['denim', 'Denim', 'weave', V.denim], ['seer', 'Seersucker', 'weave', V.seer], ['flannel', 'Flannel', 'weave', V.flannel],
    ['hero', 'Magnified jersey stitches', 'diagram', X.hero, 560, 420], ['weights', 'Fabric weight scale', 'diagram', X.weights, 560, 190], ['ply', 'Single and two-ply yarn', 'diagram', X.ply, 420, 170],
    ['f-cotton', 'Cotton', 'fibre', F.cotton, 120, 120], ['f-modal', 'Modal', 'fibre', F.modal, 120, 120], ['f-viscose', 'Viscose', 'fibre', F.viscose, 120, 120],
    ['f-lyocell', 'Lyocell', 'fibre', F.lyocell, 120, 120], ['f-polyester', 'Polyester', 'fibre', F.polyester, 120, 120], ['f-cvc', 'Cotton-polyester', 'fibre', F.cvc, 120, 120],
    ['f-elastane', 'Elastane', 'fibre', F.elastane, 120, 120]
  ].map(([id, name, group, make, w = W, h = H]) => ({ id, name, group, make, w, h }));
  const cache = {};
  const body = id => cache[id] || (cache[id] = list.find(x => x.id === id).make());
  list.forEach(x => body(x.id));
  const defs = () => [...DEFS.values()].join('');
  const svg = id => { const it = list.find(x => x.id === id); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${it.w} ${it.h}"><defs>${defs()}</defs>${body(id)}</svg>`; };
  const sprite = () => `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${defs()}</defs>${list.map(x => `<symbol id="g-${x.id}" viewBox="0 0 ${x.w} ${x.h}">${body(x.id)}</symbol>`).join('')}</svg>`;
  window.FabricGraphics = { version: '1.0', list: list.map(({ id, name, group, w, h }) => ({ id, name, group, w, h })), body, defs, svg, sprite };
})();
