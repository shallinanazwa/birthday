'use strict';
const CONFIG = {
  name: 'Sayangg',        // nama di judul "Happy Birthday, ...!"
  letterName: 'Anggi',    // nama di dalam surat
  dateText: '1 January',
  startSeason: 'night',
  autoSeasons: false,      // true = langsung berganti musim otomatis
  seasonInterval: 8,       // detik per musim (3–20)
  songTitle: 'Our Little Song  ♪',
  greeting: 'Another trip around the sun, and the sky has saved its brightest stars just for you. May this day be as warm, gentle and wonderful as you are.',
  letter: "Dear [NAMA],\n\nToday the whole sky seems to shine a little brighter, because today is yours. Thank you for being exactly who you are — for every laugh, every kind word, and every quiet moment that made the world feel softer.\n\nI hope this new year brings you gentle mornings, brave dreams, and people who treat your heart with care. May every season ahead — the blossoms, the golden light, the falling leaves and the quiet snow — hold something beautiful for you.\n\nWherever you go, may you always find your way back to the stars that were written for you.\n\nHappy Birthday ✦",
  playlist: [
    { title: 'Love', artist: 'Wave to Earth', dur: 301.5, src: 'assets/music/love.m4a' },
    { title: 'Bad', artist: 'Wave to Earth', dur: 60, src: 'assets/music/bad.m4a' },
    { title: 'Besok Kita Makan', artist: 'Sal Priadi', dur: 203.4, src: 'assets/music/besok-kita-makan.m4a' },
    { title: 'Last Night on Earth', artist: 'Green Day', dur: 60, src: 'assets/music/last-night-on-earth.m4a' }
  ],
  appleWindows: [0, 1, 2, 3].map(() => ({ src: 'assets/gallery/apple1.jpg', pos: 'center 49%' })),
  letterId: "Untuk [NAMA],\n\nHari ini langit terasa sedikit lebih terang, karena hari ini milikmu. Terima kasih sudah menjadi dirimu sendiri — untuk setiap tawa, setiap kata baik, dan setiap momen tenang yang membuat dunia terasa lebih lembut.\n\nSemoga tahun yang baru membawakanmu pagi yang tenang, mimpi-mimpi yang berani, dan orang-orang yang menjaga hatimu dengan baik. Semoga setiap musim yang akan datang — bunga yang mekar, cahaya keemasan, daun yang berguguran, dan salju yang hening — menyimpan sesuatu yang indah untukmu.\n\nKe mana pun kamu pergi, semoga kamu selalu menemukan jalan pulang ke bintang-bintang yang ditulis untukmu.\n\nSelamat ulang tahun ✦",
  gallery: [
    { src: 'assets/gallery/photo1.jpg', caption: 'Dressed up, back to back', pos: 'center 97%' },
    { src: 'assets/gallery/photo2.jpg', caption: 'That shy little laugh', pos: 'center 100%' },
    { src: 'assets/gallery/photo3.jpg', caption: 'Out of this world', pos: 'center 37%' },
    { src: 'assets/gallery/photo4.jpg', caption: 'Two little goldfish', pos: 'center 24%' },
    { src: 'assets/gallery/photo5.jpg', caption: 'Our little shadows', pos: 'center 57%' },
    { src: 'assets/gallery/photo6.jpg', caption: 'Howdy, partner!', pos: 'center 52%' }
  ]
};
const SEASONS = {
  spring: ['Spring', 'Soft petals drift through a pastel-lavender sky, little flowers bloom, and a gentle rain whispers by.'],
  summer: ['Summer', 'Golden sunlight, slow white clouds and glittering light — a bright sky made of blue and gold.'],
  autumn: ['Autumn', 'Amber leaves ride the wind beneath a deep blue sky warmed by a glow of orange.'],
  winter: ['Winter', 'Snow falls softly through a thin mist of icy blue light — calm, quiet and a little magical.'],
  rainy: ['Rainy Day', 'A quiet rain taps the glass beneath dusty-blue clouds, while a veiled moon glows through the mist.'],
  night: ['Starry Night', 'A deep midnight sky full of stars, drifting nebulae, fireflies and the occasional shooting star.']
};
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const wait = ms => new Promise(r => setTimeout(r, RM ? Math.min(ms, 40) : ms));
const TAU = Math.PI * 2;
const FALLBACK = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#1b2f8f"/><text x="200" y="205" font-size="26" fill="#f5d58a" text-anchor="middle" font-family="Georgia">Image not found</text></svg>');

function typeText(el, text, speed = 30) {
  el._t = (el._t || 0) + 1; const id = el._t;
  if (RM || skipped) { el.textContent = text; el.classList.remove('typing'); return Promise.resolve(); }
  el.textContent = ''; el.classList.add('typing');
  return new Promise(res => {
    let i = 0;
    (function step() {
      if (el._t !== id) return res();
      el.textContent = text.slice(0, ++i);
      if (i < text.length) setTimeout(step, speed + Math.random() * speed * .6);
      else { el.classList.remove('typing'); res(); }
    })();
  });
}

$$('[data-name]').forEach(e => e.textContent = CONFIG.name);
$('#dateText').textContent = CONFIG.dateText;
$('#greet').textContent = CONFIG.greeting;
$('#songTitle').textContent = CONFIG.songTitle;
function imgFallback(img) {
  if (img.dataset.done) return; img.dataset.done = 1;
  const d = document.createElement('div'); d.className = 'ph';
  d.innerHTML = '<span>✦</span><small>Put your image<br>in assets/</small>'; img.replaceWith(d);
}
$$('img[data-fb]').forEach(img => {
  img.addEventListener('error', () => imgFallback(img));
  if (img.complete && img.naturalWidth === 0) imgFallback(img);
});

const sky = $('#sky'), sx = sky.getContext('2d'), fxCv = $('#fx'), fxc = fxCv.getContext('2d');
let W, H, DPR, stars = [], parts = [], shoot = [], amb = [], dust = [], season = CONFIG.startSeason, starSpeed = .08, starTarget = .08, acc = 0;
let mx = 0, my = 0, mxT = 0, myT = 0, sFade = 1, twk = 1, skipped = false, introMode = true, rainMode = 'gentle';
const mouse = { x: -999, y: -999, on: false };
function resize() {
  DPR = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
  for (const c of [sky, fxCv]) { c.width = W * DPR; c.height = H * DPR; }
  sx.setTransform(DPR, 0, 0, DPR, 0, 0); fxc.setTransform(DPR, 0, 0, DPR, 0, 0);
  const n = RM ? 70 : W < 700 ? 90 : 170; stars = [];
  for (let i = 0; i < n; i++) { const l = i % 3; stars.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(.3, 1.1) + l * .25, l, p: rnd(0, TAU), sp: rnd(.6, 2), g: Math.random() < .14, big: false, boom: 0 }); }
  for (let i = 0; i < (RM ? 4 : W < 700 ? 6 : 10); i++) stars.push({ x: rnd(30, W - 30), y: rnd(30, H * .8), r: rnd(1.8, 2.6), l: 2, p: rnd(0, TAU), sp: rnd(.5, 1), g: true, big: true, boom: 0, shine: rnd(0, 9000) });
  amb = []; const na = RM ? 18 : W < 700 ? 34 : 64;
  for (let i = 0; i < na; i++) amb.push({ x: rnd(0, W), y: rnd(0, H), z: rnd(.4, 1), vx: rnd(-.15, .15), vy: rnd(-.25, -.04), p: rnd(0, TAU), c: ['rgb(255,255,255)', 'rgb(170,200,255)', 'rgb(245,213,138)'][i % 3], s: Math.random() < .3 });
}
function sparkle(c, x, y, s) {
  c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s);
  c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s); c.fill();
}
const RATE = { spring: .9, summer: .4, autumn: .45, winter: 1.1, rainy: 1.5, night: .22 };
const count = k => { let n = 0; for (const p of parts) if (p.k === k && !p.dying) n++; return n; };
function spawn() {
  const s = season, r = Math.random(), o = { a: 0, dying: false, t: 0, m: 1 };
  if (s === 'spring') {
    if (r < .5) Object.assign(o, { k: 'petal', x: rnd(-20, W), y: -12, z: rnd(5, 10), vx: rnd(.2, 1), vy: rnd(.6, 1.4), rot: rnd(0, TAU), vr: rnd(-.03, .03), sw: rnd(0, TAU), c: Math.random() < .5 ? '#ffd0e6' : '#fff0f7', m: .85 });
    else if (r < .85) Object.assign(o, { k: 'rain', x: rnd(0, W + 60), y: -20, l: rnd(10, 18), vy: rnd(9, 13), vx: -1.5, m: .35 });
    else if (r < .93) { if (count('bloom') > 9) return; Object.assign(o, { k: 'bloom', x: rnd(20, W - 20), y: rnd(H * .6, H - 20), z: rnd(8, 15), age: 0, max: rnd(240, 420), c: ['#ffc2e0', '#e5d4ff', '#fff'][~~rnd(0, 3)], m: .9 }); }
    else { if (count('bird') > 2) return; Object.assign(o, { k: 'bird', x: -30, y: rnd(H * .08, H * .4), vx: rnd(1.2, 2.4), ph: rnd(0, 6), z: rnd(6, 11), m: .8 }); }
  } else if (s === 'summer') {
    if (r < .6) Object.assign(o, { k: 'mote', x: rnd(0, W), y: rnd(H * .3, H + 10), z: rnd(1, 3.5), vx: rnd(-.2, .4), vy: rnd(-.5, -.15), m: .8 });
    else { if (count('glint') > 22) return; Object.assign(o, { k: 'glint', x: rnd(0, W), y: rnd(0, H), z: rnd(5, 11), age: 0, max: rnd(50, 110) }); }
  } else if (s === 'autumn') {
    if (r < .85) Object.assign(o, { k: 'leaf', x: rnd(-60, W), y: -15, z: rnd(7, 14), vx: rnd(.6, 1.8), vy: rnd(.7, 1.8), rot: rnd(0, TAU), vr: rnd(-.05, .05), sw: rnd(0, TAU), c: ['#e8741f', '#b5541a', '#f2b640', '#8a4a22', '#d9922b'][~~rnd(0, 5)], m: .92 });
    else { if (count('wind') > 5) return; Object.assign(o, { k: 'wind', x: -220, y: rnd(0, H), l: rnd(80, 200), vx: rnd(8, 14), m: .2 }); }
  } else if (s === 'winter') Object.assign(o, { k: 'snow', x: rnd(0, W), y: -6, z: rnd(1, 4.2), vy: rnd(.4, 1.2), sw: rnd(0, TAU), vx: rnd(-.2, .2), m: .8 });
  else if (s === 'rainy') {
    if (r < .78) { const z = Math.random(), hv = rainMode === 'heavy'; Object.assign(o, { k: 'drop', x: rnd(-40, W + 120), y: -30, l: 8 + z * 24, vy: (9 + z * 9) * (hv ? 1.25 : 1), vx: hv ? -3.2 : -1.2, w: .7 + z * 1.2, m: .35 + z * .5, gy: rnd(H * .86, H) }); }
    else if (r < .86) { if (count('gd') > 11) return; Object.assign(o, { k: 'gd', x: rnd(10, W - 10), y: rnd(10, H * .85), z: rnd(2.6, 6.5), vy: 0, life: rnd(300, 620), m: .9 }); }
    else if (r < .94) { if (count('glint') > 12) return; Object.assign(o, { k: 'glint', x: rnd(0, W), y: rnd(H * .3, H), z: rnd(3, 6), age: 0, max: rnd(40, 90), c: '#dff0ff' }); }
    else return;
  } else {
    if (r < .55) { if (count('ff') > 16) return; Object.assign(o, { k: 'ff', x: rnd(0, W), y: rnd(H * .3, H), z: rnd(1.4, 2.8), ph: rnd(0, TAU), m: .9 }); }
    else { if (count('glint') > 12) return; Object.assign(o, { k: 'glint', x: rnd(0, W), y: rnd(0, H), z: rnd(8, 14), age: 0, max: rnd(70, 140), c: '#ffe9a0' }); }
  }
  parts.push(o);
}
function drawParts(t) {
  const wind = Math.sin(t / 3000) * .6 + .5;
  if (!introMode) {
    acc += (season === 'rainy' ? (rainMode === 'heavy' ? 3.4 : 1.5) : RATE[season]) * (RM ? .35 : 1);
    const cap = season === 'rainy' ? (W < 700 ? 190 : 340) : (W < 700 ? 140 : 260);
    while (acc >= 1) { acc--; if (parts.length < cap) spawn(); }
  }
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.t++;
    p.a = p.dying ? p.a - .025 : Math.min(1, p.a + .03);
    let dead = p.a <= 0 && p.dying;
    sx.globalAlpha = Math.max(0, p.a) * p.m;
    switch (p.k) {
      case 'petal': case 'leaf':
        p.x += p.vx * (p.k === 'leaf' ? 1 + wind : 1); p.y += p.vy + Math.sin(p.t * .05 + p.sw) * .5; p.rot += p.vr * (1 + (p.k === 'leaf' ? wind : 0));
        sx.save(); sx.translate(p.x, p.y); sx.rotate(p.rot); sx.fillStyle = p.c; sx.beginPath();
        if (p.k === 'petal') sx.ellipse(0, 0, p.z, p.z * .55, 0, 0, TAU);
        else { sx.moveTo(-p.z, 0); sx.quadraticCurveTo(0, -p.z * .75, p.z, 0); sx.quadraticCurveTo(0, p.z * .75, -p.z, 0); }
        sx.fill(); sx.restore();
        if (p.y > H + 30 || p.x > W + 50) dead = true; break;
      case 'rain':
        p.x += p.vx; p.y += p.vy; sx.strokeStyle = 'rgba(190,215,255,1)'; sx.lineWidth = 1; sx.beginPath(); sx.moveTo(p.x, p.y); sx.lineTo(p.x + p.vx * 1.2, p.y + p.l); sx.stroke();
        if (p.y > H) dead = true; break;
      case 'bloom': {
        p.age++; if (p.age > p.max) p.dying = true;
        const g = Math.min(1, p.age / 70), z = p.z * g; sx.fillStyle = p.c;
        for (let j = 0; j < 5; j++) { const an = j * TAU / 5 + p.age * .002; sx.beginPath(); sx.ellipse(p.x + Math.cos(an) * z * .6, p.y + Math.sin(an) * z * .6, z * .5, z * .3, an, 0, TAU); sx.fill(); }
        sx.fillStyle = '#ffe9a0'; sx.beginPath(); sx.arc(p.x, p.y, z * .22, 0, TAU); sx.fill(); break; }
      case 'bird': {
        p.x += p.vx; p.y += Math.sin(p.t * .03) * .3; const w = Math.sin(p.t * .2 + p.ph) * p.z * .6;
        sx.strokeStyle = '#fff'; sx.lineWidth = 1.6; sx.beginPath(); sx.moveTo(p.x - p.z, p.y + w); sx.quadraticCurveTo(p.x - p.z * .5, p.y - p.z * .35, p.x, p.y); sx.quadraticCurveTo(p.x + p.z * .5, p.y - p.z * .35, p.x + p.z, p.y + w); sx.stroke();
        if (p.x > W + 40) dead = true; break; }
      case 'mote':
        p.x += p.vx + Math.sin(p.t * .02) * .2; p.y += p.vy; sx.fillStyle = '#ffe6a0'; sx.beginPath(); sx.arc(p.x, p.y, p.z, 0, TAU); sx.fill();
        sx.globalAlpha *= .18; sx.beginPath(); sx.arc(p.x, p.y, p.z * 3.2, 0, TAU); sx.fill(); if (p.y < -10) dead = true; break;
      case 'glint':
        p.age++; sx.fillStyle = p.c || '#fff6cf'; sparkle(sx, p.x, p.y, p.z * Math.sin(Math.min(1, p.age / p.max) * Math.PI)); if (p.age > p.max) dead = true; break;
      case 'wind':
        p.x += p.vx; sx.strokeStyle = '#ffdcb4'; sx.lineWidth = 1; sx.beginPath(); sx.moveTo(p.x, p.y); sx.quadraticCurveTo(p.x + p.l / 2, p.y - 8, p.x + p.l, p.y); sx.stroke(); if (p.x > W + 20) dead = true; break;
      case 'drop':
        p.x += p.vx; p.y += p.vy; sx.strokeStyle = '#cfe0ff'; sx.lineWidth = p.w; sx.beginPath(); sx.moveTo(p.x, p.y); sx.lineTo(p.x - p.vx * 1.4, p.y - p.l); sx.stroke();
        if (p.y >= p.gy) {
          dead = true;
          if (!p.dying && parts.length < 420) {
            const n = p.l > 18 ? 3 : 2;
            for (let j = 0; j < n; j++) parts.push({ k: 'splash', x: p.x, y: p.gy, vx: rnd(-1.6, 1.6), vy: -rnd(1, 2.8), a: 1, t: 0, m: .7, dying: false });
            if (Math.random() < .3 && count('ripple') < 10) parts.push({ k: 'ripple', x: p.x, y: p.gy, r: 1, max: rnd(14, 34), a: 1, t: 0, m: .6, dying: false });
          }
        }
        break;
      case 'splash':
        p.x += p.vx; p.y += p.vy; p.vy += .2; sx.globalAlpha *= Math.max(0, 1 - p.t / 16); sx.fillStyle = '#e4efff'; sx.beginPath(); sx.arc(p.x, p.y, 1.1, 0, TAU); sx.fill();
        if (p.t > 16) dead = true; break;
      case 'ripple':
        p.r += .55; sx.globalAlpha *= Math.max(0, 1 - p.r / p.max); sx.strokeStyle = '#cfe0ff'; sx.lineWidth = 1; sx.beginPath(); sx.ellipse(p.x, p.y, p.r, p.r * .32, 0, 0, TAU); sx.stroke();
        if (p.r >= p.max) dead = true; break;
      case 'gd': {
        if (p.t > p.life * .45) p.vy = Math.min(p.vy + .012, 1.1); p.y += p.vy; const z = p.z;
        if (p.vy > .2) { sx.fillStyle = 'rgba(190,215,255,.08)'; sx.fillRect(p.x - .7, p.y - p.vy * 26, 1.4, p.vy * 26); }
        sx.strokeStyle = 'rgba(255,255,255,.5)'; sx.lineWidth = .8; sx.fillStyle = 'rgba(190,215,255,.16)';
        sx.beginPath(); sx.ellipse(p.x, p.y, z * .8, z * 1.1, 0, 0, TAU); sx.fill(); sx.stroke();
        sx.fillStyle = '#fff'; sx.globalAlpha *= .8; sx.beginPath(); sx.arc(p.x - z * .25, p.y - z * .4, z * .22, 0, TAU); sx.fill();
        if (p.t > p.life || p.y > H + 10) p.dying = true; break; }
      case 'ff':
        p.x += Math.cos(p.t * .011 + p.ph) * .45; p.y += Math.sin(p.t * .014 + p.ph) * .35 - .04; sx.globalAlpha *= .35 + .65 * Math.sin(p.t * .04 + p.ph) ** 2;
        sx.fillStyle = '#ffe9a0'; sx.beginPath(); sx.arc(p.x, p.y, p.z, 0, TAU); sx.fill(); sx.globalAlpha *= .22; sx.beginPath(); sx.arc(p.x, p.y, p.z * 4, 0, TAU); sx.fill();
        if (p.t > 1100 || p.y < -10) p.dying = true; break;
      case 'bfly': {
        p.x += p.vx; p.y += Math.sin(p.t * .045 + p.ph) * 1.1; const f = Math.abs(Math.sin(p.t * .22 + p.ph)) * .85 + .15, z = p.z;
        sx.fillStyle = p.c;
        for (const sd of [-1, 1]) {
          sx.beginPath(); sx.ellipse(p.x + sd * z * .5 * f, p.y - z * .25, z * .55 * f, z * .75, sd * .5, 0, TAU); sx.fill();
          sx.beginPath(); sx.ellipse(p.x + sd * z * .38 * f, p.y + z * .5, z * .36 * f, z * .46, sd * -.4, 0, TAU); sx.fill();
        }
        sx.fillStyle = '#fff'; sx.fillRect(p.x - .8, p.y - z * .6, 1.6, z * 1.3);
        if (p.x > W + 40) dead = true; break; }
      case 'snow':
        p.y += p.vy * (.5 + p.z * .35); p.x += Math.sin(p.t * .02 + p.sw) * .35 + p.vx; sx.fillStyle = '#fff'; sx.beginPath(); sx.arc(p.x, p.y, p.z, 0, TAU); sx.fill(); if (p.y > H + 6) dead = true; break;
    }
    if (dead) parts.splice(i, 1);
  }
  sx.globalAlpha = 1;
}
function shootStar() { shoot.push({ x: rnd(W * .3, W * 1.05), y: rnd(0, H * .35), vx: -rnd(9, 14), vy: rnd(4, 7), l: rnd(90, 170), a: 1 }); }
let nextShoot = 2500, nextBfly = 8000;
const FOLLOW = [0, 1, 2, 3, 4].map(() => ({ x: -99, y: -99 }));
function spawnButterfly() {
  if (count('bfly') > 1) return;
  parts.push({ k: 'bfly', x: -30, y: rnd(H * .2, H * .65), vx: rnd(1, 1.7), ph: rnd(0, TAU), z: rnd(8, 13), c: ['#cdb8ff', '#9fd0ff', '#ffe29a'][~~rnd(0, 3)], a: 0, t: 0, m: .9, dying: false });
}
function skyLoop(t) {
  requestAnimationFrame(skyLoop); if (document.hidden) return;
  sx.clearRect(0, 0, W, H);
  starSpeed += (starTarget - starSpeed) * .03; mx += (mxT - mx) * .06; my += (myT - my) * .06;
  if (sFade < 1) sFade = Math.min(1, sFade + .007);
  const night = season === 'night';
  for (const s of stars) {
    s.y += starSpeed * (.2 + s.l * .35 + s.r * .2); if (s.y > H) { s.y = -2; s.x = rnd(0, W); }
    const x = s.x + mx * (6 + s.l * 12), y = s.y + my * (4 + s.l * 8); s.boom *= .94;
    sx.fillStyle = s.g ? '#ffdf8e' : '#fff';
    if (s.big) {
      const k = Math.max(0, Math.sin(((t + s.shine) % 7000) / 7000 * Math.PI)) ** 14;
      sx.globalAlpha = (.55 + k * .45) * sFade; sparkle(sx, x, y, s.r * 3 + k * 16 + s.boom * 18);
      if (k > .05) { const R = 16 + k * 26, g = sx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, 'rgba(255,225,150,.55)'); g.addColorStop(1, 'rgba(255,225,150,0)'); sx.globalAlpha = k * sFade; sx.fillStyle = g; sx.fillRect(x - R, y - R, R * 2, R * 2); }
      continue;
    }
    sx.globalAlpha = Math.min(1, .45 + .55 * Math.sin(t / 1000 * s.sp * twk + s.p) ** 2 + s.boom) * sFade * (night ? 1 : .85);
    if (s.g) sparkle(sx, x, y, s.r * 3.4 + s.boom * 10); else { sx.beginPath(); sx.arc(x, y, s.r + s.boom * 2, 0, TAU); sx.fill(); }
  }
  for (const a of amb) {
    a.x += a.vx * (1 + a.z); a.y += a.vy * (1 + a.z); a.p += .02;
    if (mouse.on && !RM) { const dx = mouse.x - a.x, dy = mouse.y - a.y, d = dx * dx + dy * dy; if (d < 22000 && d > 100) { a.x += dx * .0016; a.y += dy * .0016; } }
    if (a.y < -10) { a.y = H + 10; a.x = rnd(0, W); } if (a.x < -10) a.x = W + 10; if (a.x > W + 10) a.x = -10;
    const x = a.x + mx * 30 * a.z, y = a.y + my * 20 * a.z;
    sx.globalAlpha = (.25 + .5 * Math.sin(a.p) ** 2) * a.z * sFade; sx.fillStyle = a.c;
    if (a.s) sparkle(sx, x, y, 3 + a.z * 3); else { sx.beginPath(); sx.arc(x, y, 1 + a.z * 1.8, 0, TAU); sx.fill(); }
  }
  if (mouse.on && !RM) { sx.fillStyle = '#ffe9a8'; let px = mouse.x, py = mouse.y; FOLLOW.forEach((f, i) => { f.x += (px - f.x) * (.12 - i * .018); f.y += (py - f.y) * (.12 - i * .018); px = f.x; py = f.y; sx.globalAlpha = .5 - i * .08; sparkle(sx, f.x, f.y, 5 - i * .6); }); }
  if (dust.length) {
    const cx = W / 2, cy = H * .44;
    for (let i = dust.length - 1; i >= 0; i--) {
      const d = dust[i]; d.life++; const k = d.life / d.max, e = k * k * (3 - 2 * k), rad = d.r0 * (1 - e * .97); d.an += d.sp * (1 + e * 3);
      sx.globalAlpha = Math.min(1, k * 5) * (k > .88 ? (1 - k) / .12 : 1) * .9; sx.fillStyle = d.c; sx.beginPath(); sx.arc(cx + Math.cos(d.an) * rad, cy + Math.sin(d.an) * rad * .75, d.z, 0, TAU); sx.fill();
      if (d.life >= d.max) dust.splice(i, 1);
    }
  }
  sx.globalAlpha = 1; drawParts(t);
  if (!RM && !introMode && t > nextBfly) { if (season !== 'rainy' && season !== 'winter') spawnButterfly(); nextBfly = t + rnd(12000, 26000); }
  if (!RM && t > nextShoot) { shootStar(); nextShoot = t + (season === 'night' ? rnd(1500, 3500) : rnd(3500, 8000)); }
  for (let i = shoot.length - 1; i >= 0; i--) {
    const s = shoot[i]; s.x += s.vx; s.y += s.vy; s.a -= .012;
    if (s.a <= 0 || s.x < -200 || s.y > H + 100) { shoot.splice(i, 1); continue; }
    const k = Math.hypot(s.vx, s.vy), tx = s.x - s.vx / k * s.l, ty = s.y - s.vy / k * s.l;
    const g = sx.createLinearGradient(s.x, s.y, tx, ty); g.addColorStop(0, `rgba(255,248,220,${s.a})`); g.addColorStop(1, 'rgba(255,248,220,0)');
    sx.strokeStyle = g; sx.lineWidth = 2; sx.beginPath(); sx.moveTo(s.x, s.y); sx.lineTo(tx, ty); sx.stroke();
    sx.fillStyle = `rgba(255,255,255,${s.a})`; sx.beginPath(); sx.arc(s.x, s.y, 2.2, 0, TAU); sx.fill();
  }
}

let fxp = [], fxRun = false;
const PAL = ['#ffe08a', '#9fb4ff', '#e5d4ff', '#ffffff', '#7fd0ff', '#ffc2e0'];
function fxStart() { if (!fxRun) { fxRun = true; requestAnimationFrame(fxLoop); } }
function fxLoop() {
  fxc.clearRect(0, 0, W, H);
  if (orbitRef.el) { const ob = orbitRef.el.getBoundingClientRect(); orbitRef.x = ob.left + ob.width / 2; orbitRef.y = ob.top + ob.height / 2; }
  for (let i = fxp.length - 1; i >= 0; i--) {
    const p = fxp[i];
    if (p.k === 'rocket') {
      p.y += p.vy; p.x += (p.tx - p.x) * .03; fxc.globalAlpha = 1; fxc.fillStyle = '#fff'; fxc.fillRect(p.x, p.y, 2, 8);
      if (p.y <= p.ty) { fxp.splice(i, 1); const c = PAL[~~rnd(0, PAL.length)], n = RM ? 20 : 64;
        for (let j = 0; j < n; j++) { const an = j / n * TAU, sp = rnd(1.4, 4.4); fxp.push({ k: 'spark', x: p.x, y: p.y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, g: .045, life: 0, max: rnd(55, 90), c: Math.random() < .3 ? '#ffe08a' : c, r: rnd(1.2, 2.4) }); } }
      continue;
    }
    if (p.k === 'orbit') {
      p.life++; const k = p.life / p.max, e = k * k * (3 - 2 * k), rad = p.r0 * (1 - .88 * e); p.an += p.sp * (1 + e * 2);
      const x = orbitRef.x + Math.cos(p.an) * rad, y = orbitRef.y + Math.sin(p.an) * rad * .9;
      fxc.globalAlpha = Math.min(1, k * 6) * (1 - Math.max(0, (k - .88) / .12)); fxc.fillStyle = p.c;
      if (p.star) sparkle(fxc, x, y, p.r * 2.2); else { fxc.beginPath(); fxc.arc(x, y, p.r, 0, TAU); fxc.fill(); }
      if (p.life >= p.max) fxp.splice(i, 1); continue;
    }
    p.life++; p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= p.k === 'conf' ? .985 : (p.d || .98); if (p.d) p.vy *= p.d;
    const a = 1 - p.life / p.max; if (a <= 0 || p.y > H + 20) { fxp.splice(i, 1); continue; }
    fxc.globalAlpha = a; fxc.fillStyle = p.c;
    if (p.k === 'conf') { p.rot += p.vr; fxc.save(); fxc.translate(p.x, p.y); fxc.rotate(p.rot); fxc.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.cos(p.life * .2)); fxc.restore(); }
    else if (p.star) sparkle(fxc, p.x, p.y, p.r); else { fxc.beginPath(); fxc.arc(p.x, p.y, p.r, 0, TAU); fxc.fill(); }
  }
  fxc.globalAlpha = 1;
  if (fxp.length) requestAnimationFrame(fxLoop); else { fxRun = false; fxc.clearRect(0, 0, W, H); }
}
function confetti(x, y, n = 90) {
  if (RM) n = 25; if (fxp.length > 700) return;
  for (let i = 0; i < n; i++) fxp.push({ k: 'conf', x, y, vx: rnd(-6, 6), vy: rnd(-11, -3), g: .22, w: rnd(6, 11), h: rnd(4, 8), rot: rnd(0, TAU), vr: rnd(-.3, .3), life: 0, max: rnd(90, 150), c: PAL[~~rnd(0, PAL.length)] });
  fxStart();
}
function starBurst(x, y, n = 70, cols = ['#ffe08a', '#ffffff', '#9fb4ff', '#cdb8ff']) {
  if (RM) n = Math.min(n, 24); if (fxp.length > 800) return;
  for (let i = 0; i < n; i++) { const an = rnd(0, TAU), sp = rnd(1.5, 9); fxp.push({ k: 'spark', star: Math.random() < .6, x, y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, g: .03, d: .955, life: 0, max: rnd(40, 80), c: cols[~~rnd(0, cols.length)], r: rnd(1.6, 4.2) }); }
  fxStart();
}
function firework() { if (fxp.length > 700) return; fxp.push({ k: 'rocket', x: rnd(W * .3, W * .7), y: H, vy: -rnd(9, 12), ty: rnd(H * .15, H * .45), tx: rnd(W * .15, W * .85) }); fxStart(); }
function celebrate(x, y) { confetti(x, y); for (let i = 0; i < 4; i++) setTimeout(firework, i * 450); for (let i = 0; i < 4; i++) setTimeout(shootStar, i * 300); }

const PX = $$('.char:not(.w-char), .px');
addEventListener('blur', () => mouse.on = false);
let lastSp = 0;
addEventListener('pointermove', e => {
  const x = e.clientX / W - .5, y = e.clientY / H - .5; mxT = RM ? 0 : x; myT = RM ? 0 : y; mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true;
  if (!RM) {
    PX.forEach(c => c.style.transform = `translate3d(${x * -18}px,${y * -12}px,0)`);
    $('.bgimg').style.transform = `translate3d(${x * -16}px,${y * -10}px,0)`;
    const n = performance.now();
    if (e.pointerType !== 'touch' && n - lastSp > 45) { lastSp = n; fxp.push({ k: 'spark', star: true, x: e.clientX, y: e.clientY, vx: rnd(-.5, .5), vy: rnd(.2, .9), g: .01, life: 0, max: rnd(25, 45), c: '#ffe9a8', r: rnd(2.5, 5) }); fxStart(); }
  }
}, { passive: true });
addEventListener('pointerdown', e => { if (RM) return; for (let i = 0; i < 6; i++) fxp.push({ k: 'spark', star: true, x: e.clientX, y: e.clientY, vx: rnd(-2.5, 2.5), vy: rnd(-2.5, 1), g: .06, life: 0, max: rnd(25, 40), c: '#ffe9a8', r: rnd(2.5, 5) }); fxStart(); });

const sleep = ms => new Promise(r => setTimeout(r, skipped || RM ? 30 : ms));
function spawnDust(n) {
  for (let i = 0; i < n; i++) dust.push({ an: rnd(0, TAU), r0: rnd(Math.min(W, H) * .3, Math.max(W, H) * .6), sp: rnd(.008, .025) * (Math.random() < .5 ? 1 : -1), life: 0, max: rnd(150, 230), z: rnd(.8, 2.4), c: ['#fff', '#b7ccff', '#ffe08a'][i % 3] });
}
async function intro() {
  const eye = $('#wEye'), wc = $('.w-char');
  await sleep(1400); if (skipped) return;
  $('.w-moon').classList.add('show'); await sleep(2000); if (skipped) return;
  starTarget = .5; twk = 2.2; await sleep(1800); if (skipped) return;
  $('.orb').classList.add('go'); spawnDust(RM ? 30 : W < 700 ? 90 : 150); await sleep(2600); if (skipped) return;
  starTarget = .1; twk = 1.3;
  await typeText(eye, 'SOMEWHERE IN THE UNIVERSE...', 55); if (skipped) return;
  await sleep(1000); if (skipped) return;
  wc.classList.add('sil'); await sleep(2800); if (skipped) return;
  wc.classList.add('clear'); await sleep(3000); if (skipped) return;
  await typeText(eye, 'A SPECIAL DAY IS WAITING FOR YOU', 48); if (skipped) return;
  await typeText($('#wTitle'), 'Happy Birthday!', 85); if (skipped) return;
  await typeText($('#wSub'), 'Today, the universe celebrates you.', 32); if (skipped) return;
  $('#openGift').classList.add('show');
}
let entering = false;
function finishEnter() {
  $('#welcome').style.display = 'none'; $('#wbg').style.display = 'none';
  introMode = false; acc = 0; twk = 1; starTarget = .1; document.body.classList.remove('intro', 'locked'); scrollTo(0, 0);
}
function openPortal(dur) {
  const w = $('#wbg'), t0 = performance.now();
  (function f(t) {
    const k = Math.min(1, (t - t0) / dur), e = k * k * (3 - 2 * k), r = e * 150;
    w.style.webkitMaskImage = w.style.maskImage = `radial-gradient(circle at 50% 45%,transparent ${r}%,#000 ${r + 12}%)`;
    if (k < 1) requestAnimationFrame(f);
  })(t0);
}
function enterWorld(quick) {
  if (entering) return; entering = true; skipped = true; $('#skip').style.display = 'none';
  if (quick || RM) {
    $('#welcome').classList.add('leave'); const b = $('#wbg'); b.style.transition = 'opacity .8s'; b.style.opacity = 0;
    $('#main').classList.add('on'); startReveals(); setTimeout(finishEnter, RM ? 60 : 900); return;
  }
  const cx = W / 2, cy = H * .45;
  $('#boom').classList.add('go'); $('#portal').classList.add('go'); starBurst(cx, cy, 170); starTarget = 1.6;
  for (let i = 0; i < 4; i++) setTimeout(shootStar, i * 250);
  setTimeout(() => { $('#welcome').classList.add('leave'); openPortal(2000); }, 450);
  setTimeout(() => { $('#main').classList.add('on'); startReveals(); starTarget = .1; }, 1300);
  setTimeout(finishEnter, 3000);
}
$('#openGift').addEventListener('click', () => enterWorld(false));
$('#skip').addEventListener('click', () => enterWorld(true));
function startReveals() {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  $$('.rv').forEach(el => io.observe(el));
  const links = $$('.nav a'), no = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { threshold: .45 });
  $$('.sec').forEach(s => no.observe(s));
}

let wishing = false;
$('#wish').addEventListener('click', e => {
  if (wishing) return; wishing = true;
  const r = e.currentTarget.getBoundingClientRect(); $('#candles').classList.add('out'); celebrate(r.left + r.width / 2, r.top);
  typeText($('#wishMsg'), 'May all the beautiful things find their way to you.', 40);
  setTimeout(() => { $('#candles').classList.remove('out'); wishing = false; }, 9000);
});

let autoOn = false, autoT = null, secs = CONFIG.seasonInterval;
function setSeason(s) {
  const prev = season; season = s; document.body.dataset.season = s; acc = 0; parts.forEach(p => p.dying = true);
  $$('.ov').forEach(o => o.classList.toggle('on', o.dataset.s === s));
  $$('.sbtn').forEach(b => { const on = b.dataset.s === s; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
  const d = $('#sDesc'); d.style.opacity = 0; setTimeout(() => { $('#sName').textContent = SEASONS[s][0]; d.textContent = SEASONS[s][1]; d.style.opacity = 1; }, 250);
  Snd.update(); scheduleZap(); if (!introMode && prev !== s) starBurst(W / 2, H * .4, 36, SPAL[s]);
}
function setAuto(on) {
  autoOn = on; clearInterval(autoT); $('#autoSw').setAttribute('aria-checked', on);
  if (on) autoT = setInterval(() => { const k = Object.keys(SEASONS); setSeason(k[(k.indexOf(season) + 1) % k.length]); }, secs * 1000);
}
$$('.sbtn').forEach(b => b.addEventListener('click', () => { setSeason(b.dataset.s); setAuto(autoOn); }));
$('#autoSw').addEventListener('click', () => setAuto(!autoOn));
$('#secs').addEventListener('input', e => { secs = +e.target.value; $('#secsOut').textContent = secs + 's'; setAuto(autoOn); });
$('#secs').value = secs; $('#secsOut').textContent = secs + 's';

const env = $('#env'), card = $('#letterCard'), lt = $('#letterText');
let letterLang = 'en';
function typeLetter() {
  const id = letterLang === 'id'; $('#letterTitle').textContent = id ? 'Sepucuk Surat Kecil untukmu' : 'A Little Letter for You';
  return typeText(lt, (id ? CONFIG.letterId : CONFIG.letter).replace(/\[NAMA\]/g, CONFIG.letterName), 24);
}
$$('.lang .chip').forEach(b => b.addEventListener('click', () => {
  letterLang = b.dataset.l; $$('.lang .chip').forEach(x => { x.classList.toggle('active', x === b); x.setAttribute('aria-pressed', x === b); });
  if (env.classList.contains('open')) typeLetter();
}));
env.addEventListener('click', () => {
  const open = !env.classList.contains('open'); env.classList.toggle('open', open); env.setAttribute('aria-expanded', open);
  if (open) { setTimeout(() => { card.classList.add('show'); typeLetter(); }, RM ? 0 : 1000); }
  else { lt._t++; card.classList.remove('show'); lt.textContent = ''; }
});

const polas = $('#polas');
CONFIG.gallery.forEach((it, i) => {
  const fig = document.createElement('figure'); fig.className = 'rv';
  const p = document.createElement('div'); p.className = 'pola'; p.tabIndex = 0; p.setAttribute('role', 'button'); p.setAttribute('aria-label', 'Open photo: ' + it.caption);
  p.style.setProperty('--r', ((i % 2 ? 1 : -1) * (1 + (i % 3) * 1.3)).toFixed(1) + 'deg');
  const img = document.createElement('img'); img.loading = 'lazy'; img.src = it.src; img.alt = it.caption; img.style.objectPosition = it.pos || 'center'; img.onerror = () => { img.onerror = null; img.src = FALLBACK; };
  const cap = document.createElement('div'); cap.className = 'cap'; cap.textContent = it.caption;
  p.append(img, cap); fig.append(p); polas.append(fig);
  p.addEventListener('pointermove', e => { if (RM || e.pointerType === 'touch') return; const b = p.getBoundingClientRect(); p.style.setProperty('--rx', ((e.clientY - b.top) / b.height - .5) * -14 + 'deg'); p.style.setProperty('--ry', ((e.clientX - b.left) / b.width - .5) * 14 + 'deg'); });
  p.addEventListener('pointerleave', () => { p.style.setProperty('--rx', '0deg'); p.style.setProperty('--ry', '0deg'); });
  p.addEventListener('click', () => openLB(i));
  p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLB(i); } });
});
const lb = $('#lb'), lbImg = $('#lbImg'), lbCap = $('#lbCap'); let li = 0, lbTimer;
lbImg.onload = () => lbImg.style.opacity = 1;
lbImg.onerror = () => { if (lbImg.src !== FALLBACK) lbImg.src = FALLBACK; lbImg.style.opacity = 1; };
function showLB() {
  const it = CONFIG.gallery[li]; lbImg.style.opacity = 0; clearTimeout(lbTimer);
  lbTimer = setTimeout(() => { lbImg.src = it.src; lbImg.alt = it.caption; lbCap.textContent = it.caption; if (lbImg.complete && lbImg.naturalWidth) lbImg.style.opacity = 1; }, RM ? 0 : 200);
}
function openLB(i) { li = i; showLB(); lb.classList.add('on'); document.body.classList.add('locked'); $('.lb-x').focus(); }
function closeLB() { lb.classList.remove('on'); document.body.classList.remove('locked'); }
const step = d => { li = (li + d + CONFIG.gallery.length) % CONFIG.gallery.length; showLB(); };
$('.lb-x').onclick = closeLB; $('.prev').onclick = () => step(-1); $('.next').onclick = () => step(1);
lb.addEventListener('click', e => { if (e.target === lb) closeLB(); });
addEventListener('keydown', e => { if (!lb.classList.contains('on')) return; if (e.key === 'Escape') closeLB(); if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
let tx0 = 0; lb.addEventListener('touchstart', e => tx0 = e.touches[0].clientX, { passive: true });
lb.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - tx0; if (Math.abs(d) > 50) step(d < 0 ? 1 : -1); });

const pp = $('#pp'), seek = $('#seek'), eq = $('#eq'), pl = $('#plist'), plBtn = $('#plBtn'), PL = CONFIG.playlist, trks = $('#trks');
let ti = 0, shuf = false;
const fmt = x => isFinite(x) && x > 0 ? `${~~(x / 60)}:${String(~~(x % 60)).padStart(2, '0')}` : '–:––';
const au = (() => {
  const T = new EventTarget(), cache = new Map();
  let ctx = null, gain = null, node = null, buf = null, src = '', off = 0, t0 = 0, playing = false, tick = 0, req = 0, vol = .6, muted = false, err = null, load = null;
  const ev = n => T.dispatchEvent(new Event(n));
  const bytes = async s => {
    if (s.startsWith('data:')) { const i = s.indexOf(','), bin = atob(s.slice(i + 1)), u = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) u[k] = bin.charCodeAt(k); return u.buffer; }
    if (location.protocol === 'file:') throw new Error('needs a web server');
    return (await fetch(s)).arrayBuffer();
  };
  const ensure = () => {
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; ctx = new C(); gain = ctx.createGain(); gain.gain.value = muted ? 0 : vol; gain.connect(ctx.destination); }
    if (ctx.state === 'suspended') ctx.resume(); return ctx;
  };
  const decode = async s => {
    if (cache.has(s)) return cache.get(s);
    const ab = await bytes(s), c = ctx || new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100);
    const b = await new Promise((res, rej) => { const p = c.decodeAudioData(ab, res, rej); if (p && p.catch) p.catch(rej); });
    cache.set(s, b); if (cache.size > 1) cache.delete(cache.keys().next().value); return b;
  };
  const stop = () => { clearInterval(tick); if (node) { node.onended = null; try { node.stop(); } catch (e) {} node.disconnect(); node = null; } };
  const cur = () => buf ? Math.min(buf.duration, playing ? off + (ctx.currentTime - t0) : off) : 0;
  const startAt = o => {
    stop(); off = o; node = ctx.createBufferSource(); node.buffer = buf; node.connect(gain); t0 = ctx.currentTime;
    node.onended = () => { if (playing && cur() >= buf.duration - .15) { playing = false; off = 0; stop(); ev('pause'); ev('ended'); } };
    node.start(0, o); playing = true; tick = setInterval(() => ev('timeupdate'), 250);
  };
  const ld = () => load || (load = (async () => { const id = req, v = src; try { if (!cache.has(v)) ev('waiting'); const b = await decode(v); if (id === req) { buf = b; ev('loadedmetadata'); } } catch (e) { if (id === req) { err = { code: 4 }; ev('error'); } } })());
  return {
    addEventListener: (n, f) => T.addEventListener(n, f),
    get src() { return src; },
    set src(v) { stop(); playing = false; off = 0; buf = null; src = v; err = null; req++; load = null; ev('emptied'); },
    get paused() { return !playing; }, get duration() { return buf ? buf.duration : NaN; }, get error() { return err; },
    get currentTime() { return cur(); },
    set currentTime(v) { if (!buf) { off = Math.max(0, v); return; } v = Math.max(0, Math.min(buf.duration - .05, v)); if (playing) startAt(v); else off = v; ev('timeupdate'); },
    get volume() { return vol; }, set volume(v) { vol = v; if (gain) gain.gain.value = muted ? 0 : vol; },
    get muted() { return muted; }, set muted(m) { muted = m; if (gain) gain.gain.value = m ? 0 : vol; },
    getAttribute: n => n === 'src' ? src : null,
    play() { ensure(); return ld().then(() => { if (!buf) throw Object.assign(new Error('Cannot decode this song'), { name: 'NotSupportedError' }); if (playing) return; startAt(off >= buf.duration - .1 ? 0 : off); ev('play'); }); },
    pause() { if (!playing) return; off = cur(); playing = false; stop(); ev('pause'); },
    async probe(s) { return (await decode(s)).duration; }
  };
})();
au.volume = .6;
let probeQ = Promise.resolve();
const probe = (s, el) => { probeQ = probeQ.then(() => au.probe(s)).then(d => { el.textContent = fmt(d); }).catch(() => {}); };
PL.forEach((t, i) => {
  const r = document.createElement('button'); r.type = 'button'; r.className = 'trk';
  r.innerHTML = `<span class="n">${String(i + 1).padStart(2, '0')}</span><span class="teq" aria-hidden="true"><i></i><i></i><i></i></span><span class="meta"><b></b><small></small></span><span class="d">–:––</span>`;
  $('b', r).textContent = t.title; $('small', r).textContent = t.artist; trks.append(r);
  r.addEventListener('click', () => { if (i === ti && au.src) { au.paused ? au.play().catch(() => {}) : au.pause(); } else loadTrack(i, true); });
  if (t.dur) $('.d', r).textContent = fmt(t.dur); else setTimeout(() => probe(t.src, $('.d', r)), 3500);
});
function syncUI() { const p = !au.paused; pp.textContent = p ? '❚❚' : '▶'; pp.setAttribute('aria-label', p ? 'Pause' : 'Play'); eq.classList.toggle('on', p); pl.classList.toggle('playing', p); }
function loadTrack(i, play) {
  ti = (i % PL.length + PL.length) % PL.length; const t = PL[ti]; au.src = t.src; seek.value = 0;
  $('#songTitle').textContent = `${t.title} · ${t.artist}`; $('#npTitle').textContent = t.title; $('#npArtist').textContent = t.artist;
  $$('.trk').forEach((r, k) => r.classList.toggle('on', k === ti));
  if ('mediaSession' in navigator && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: t.artist, album: 'A Birthday Written in the Stars' });
  if (play) au.play().catch(() => {}); syncUI();
}
const nextT = () => loadTrack(shuf && PL.length > 1 ? ti + 1 + ~~rnd(0, PL.length - 1) : ti + 1, true);
const prevT = () => { if (au.currentTime > 3) au.currentTime = 0; else loadTrack(ti - 1, !au.paused); };
pp.addEventListener('click', () => { if (au.paused) au.play().catch(err => { $('#songTitle').textContent = 'Cannot play: ' + (err && err.name || 'error'); }); else au.pause(); });
$('#next').addEventListener('click', nextT); $('#prev').addEventListener('click', prevT);
['play', 'pause', 'emptied'].forEach(ev => au.addEventListener(ev, syncUI));
au.addEventListener('waiting', () => { $('#songTitle').textContent = 'Preparing song…'; pp.textContent = '…'; });
au.addEventListener('loadedmetadata', () => { const t = PL[ti]; $('#songTitle').textContent = `${t.title} · ${t.artist}`; syncUI(); }); au.addEventListener('ended', nextT);
au.addEventListener('timeupdate', () => { if (au.duration) seek.value = au.currentTime / au.duration * 100; });
seek.addEventListener('input', () => { if (au.duration) au.currentTime = seek.value / 100 * au.duration; });
$('#vol').addEventListener('input', e => { au.volume = +e.target.value; au.muted = au.volume === 0; $('#mute').textContent = au.muted ? '🔇' : '🔊'; });
$('#mute').addEventListener('click', () => { au.muted = !au.muted; $('#mute').textContent = au.muted ? '🔇' : '🔊'; });
au.addEventListener('error', () => { if (au.getAttribute('src')) $('#songTitle').textContent = location.protocol === 'file:' ? 'Open via hosting / Live Server to play music' : 'Cannot load song (code ' + (au.error ? au.error.code : '?') + ')'; });
const setPl = o => { pl.classList.toggle('open', o); plBtn.setAttribute('aria-expanded', o); };
plBtn.addEventListener('click', () => setPl(!pl.classList.contains('open')));
document.addEventListener('pointerdown', e => { if (pl.classList.contains('open') && !e.target.closest('#plist,#player')) setPl(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') setPl(false); });
$('#shuf').addEventListener('click', e => { shuf = !shuf; e.currentTarget.classList.toggle('active', shuf); e.currentTarget.setAttribute('aria-pressed', shuf); });
if ('mediaSession' in navigator) { const ms = navigator.mediaSession; try { ms.setActionHandler('play', () => au.play()); ms.setActionHandler('pause', () => au.pause()); ms.setActionHandler('previoustrack', prevT); ms.setActionHandler('nexttrack', nextT); } catch (e) {} }
loadTrack(0, false);

const stage = $('#stage'), swapEl = $('#swap'), miniEl = $('#mini'), orbitRef = { el: null, x: 0, y: 0 };
let swapping = false;
async function magicSwap() {
  if (swapping || introMode) return; swapping = true;
  const sl = ms => new Promise(r => setTimeout(r, RM ? Math.min(ms, 120) : ms));
  swapEl.classList.add('casting'); orbitRef.el = swapEl;
  const w = swapEl.getBoundingClientRect().width, n = RM ? 14 : W < 700 ? 30 : 46, cols = ['#9fc4ff', '#ffffff', '#ffe08a', '#cdb8ff'];
  for (let i = 0; i < n; i++) fxp.push({ k: 'orbit', an: i / n * TAU, r0: w * rnd(.62, 1.05), sp: (i % 2 ? 1 : -1) * rnd(.03, .065), life: 0, max: RM ? 40 : 150, c: cols[i % 4], r: rnd(1.6, 3.4), star: i % 3 === 0 });
  fxStart();
  await sl(1500); stage.classList.toggle('flip');
  await sl(1100);
  const b = swapEl.getBoundingClientRect(); starBurst(b.left + b.width / 2, b.top + b.height / 2, 80);
  swapEl.classList.remove('casting'); await sl(500); orbitRef.el = null; swapping = false;
}
[swapEl, miniEl].forEach(el => {
  let last = 0;
  el.addEventListener('click', magicSwap);
  el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); magicSwap(); } });
  el.addEventListener('pointermove', e => {
    if (RM || e.pointerType === 'touch') return; const n = performance.now(); if (n - last < 70 || fxp.length > 700) return; last = n;
    fxp.push({ k: 'spark', x: e.clientX + rnd(-20, 20), y: e.clientY + rnd(-20, 20), vx: rnd(-.4, .4), vy: rnd(-1, -.2), g: -.005, life: 0, max: rnd(35, 60), c: Math.random() < .5 ? '#9fc4ff' : '#fff', r: rnd(1.2, 2.6) }); fxStart();
  });
});

const cakeEl = $('#cake');
function cakePop() { const r = cakeEl.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height * .3, 80); }
cakeEl.addEventListener('click', cakePop);
cakeEl.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cakePop(); } });

const CONS = [
  { n: 'Cassiopeia', p: [[14, 38], [32, 60], [50, 42], [68, 62], [86, 36]] },
  { n: 'The Little Dipper', p: [[18, 72], [32, 64], [46, 56], [58, 46], [66, 32], [82, 30], [80, 48]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
  { n: 'Lyra', p: [[50, 22], [38, 46], [62, 46], [42, 72], [58, 72]], e: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4]] }
];
let consIdx = 0, consBusy = false;
$('#moonBtn').addEventListener('click', e => {
  const b = e.currentTarget.getBoundingClientRect(); starBurst(b.left + b.width / 2, b.top + b.height / 2, 40, ['#f4f1ff', '#ffe08a']);
  if (consBusy) return; consBusy = true;
  const c = CONS[consIdx++ % CONS.length], g = $('#cg'), svg = $('#constel'), NS = 'http://www.w3.org/2000/svg';
  g.textContent = '';
  (c.e || c.p.slice(1).map((_, i) => [i, i + 1])).forEach(([a, z], i) => {
    const l = document.createElementNS(NS, 'line');
    l.setAttribute('x1', c.p[a][0]); l.setAttribute('y1', c.p[a][1]); l.setAttribute('x2', c.p[z][0]); l.setAttribute('y2', c.p[z][1]); l.setAttribute('pathLength', '1'); l.setAttribute('class', 'cl'); l.style.animationDelay = (.5 + i * .35) + 's'; g.append(l);
  });
  c.p.forEach(([x, y], i) => { const s = document.createElementNS(NS, 'circle'); s.setAttribute('cx', x); s.setAttribute('cy', y); s.setAttribute('r', 1.1); s.setAttribute('class', 'cs'); s.style.animationDelay = (i * .3) + 's'; g.append(s); });
  $('#cname').textContent = c.n; svg.classList.add('on');
  setTimeout(() => svg.classList.remove('on'), 6500); setTimeout(() => { g.textContent = ''; consBusy = false; }, 7600);
});

addEventListener('pointerdown', e => {
  if (introMode || !e.target.closest || e.target.closest('button,a,input,[role=button],#lb,#plist')) return;
  let best = null, bd = 26 * 26;
  for (const s of stars) { const x = s.x + mx * (6 + s.l * 12), y = s.y + my * (4 + s.l * 8), d = (x - e.clientX) ** 2 + (y - e.clientY) ** 2; if (d < bd) { bd = d; best = { s, x, y }; } }
  if (best) { best.s.boom = 1.3; starBurst(best.x, best.y, 26, ['#ffe08a', '#ffffff']); }
});
let lastScroll = 0, lastSY = scrollY;
addEventListener('scroll', () => {
  if (RM || introMode) return; const n = performance.now(); if (n - lastScroll < 90 || fxp.length > 600) return; lastScroll = n;
  const dir = scrollY > lastSY ? 1 : -1; lastSY = scrollY;
  for (let i = 0; i < 3; i++) fxp.push({ k: 'spark', star: true, x: rnd(0, W), y: dir > 0 ? H + 6 : -6, vx: rnd(-.5, .5), vy: -dir * rnd(1.5, 4), g: 0, d: .985, life: 0, max: rnd(40, 70), c: '#ffe9a8', r: rnd(2, 4.5) });
  fxStart();
}, { passive: true });

const SPAL = { spring: ['#f6c9ea', '#e5d4ff'], summer: ['#ffe08a', '#ffffff'], autumn: ['#ffbf80', '#f2b640'], winter: ['#e1f2ff', '#9fd0ff'], rainy: ['#9fb4ff', '#cfe0ff'], night: ['#ffe08a', '#cdb8ff'] };
const Snd = {
  ctx: null, out: null, nb: null, on: false, beds: {}, lt: null,
  LV: { spring: .5, summer: .55, autumn: .6, winter: .6, rainy: .15, night: .5 },
  GAP: { spring: [1200, 4000], summer: [4000, 9000], autumn: [1500, 3500], winter: [3000, 7000], night: [900, 2200] },
  init() {
    if (this.ctx) return true; const C = window.AudioContext || window.webkitAudioContext; if (!C) return false;
    const c = this.ctx = new C(), n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    this.nb = b; this.out = c.createGain(); this.out.gain.value = .9; this.out.connect(c.destination); return true;
  },
  src() { const s = this.ctx.createBufferSource(); s.buffer = this.nb; s.loop = true; s.start(); return s; },
  f(type, hz, q = 1) { const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.value = hz; f.Q.value = q; return f; },
  lfo(hz, amt, target) { const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.frequency.value = hz; g.gain.value = amt; o.connect(g); g.connect(target); o.start(); },
  bed(name) {
    if (this.beds[name]) return; const c = this.ctx, g = c.createGain(); g.gain.value = 0; g.connect(this.out); this.beds[name] = g;
    const m = c.createGain();
    if (name === 'spring') { m.gain.value = .6; this.src().connect(this.f('bandpass', 520, .7)).connect(m); m.connect(g); this.lfo(.13, .3, m.gain); }          // soft breeze
    else if (name === 'summer') { m.gain.value = .55; this.src().connect(this.f('lowpass', 700)).connect(m); m.connect(g); this.lfo(.1, .4, m.gain); }       // gentle waves
    else if (name === 'autumn') { m.gain.value = .5; this.src().connect(this.f('bandpass', 450, 1)).connect(m); m.connect(g); this.lfo(.07, .45, m.gain); }  // wind gusts
    else if (name === 'winter') { const bp = this.f('bandpass', 300, 2); this.src().connect(bp).connect(g); this.lfo(.08, 120, bp.frequency); }               // cold howling wind
    else if (name === 'rainy') { this.src().connect(this.f('highpass', 700)).connect(this.f('lowpass', 9000)).connect(g); }                                 // rain
    else { [110, 165.5].forEach(hz => { const o = c.createOscillator(), og = c.createGain(); o.frequency.value = hz; og.gain.value = .05; o.connect(og); og.connect(g); o.start(); }); } // night pad
  },
  tone(f0, f1, t, dur, vol, type = 'sine') {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type;
    o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .2); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(this.out); o.start(t); o.stop(t + dur + .05); o.onended = () => { o.disconnect(); g.disconnect(); };
  },
  EV: {
    spring() { const t = this.ctx.currentTime, n = ~~rnd(2, 5), b = rnd(2200, 3400); for (let i = 0; i < n; i++) this.tone(b * rnd(.9, 1.2), b * rnd(1.2, 1.5), t + i * .13, .1, .05); },
    summer() { const t = this.ctx.currentTime, n = ~~rnd(2, 4), b = rnd(3000, 4200); for (let i = 0; i < n; i++) this.tone(b * rnd(.95, 1.1), b * rnd(1.1, 1.3), t + i * .15, .12, .035); },
    autumn() {
      const c = this.ctx, t = c.currentTime;
      for (let i = 0; i < 3; i++) { const s = c.createBufferSource(), h = this.f('highpass', 2500), g = c.createGain(), st = t + i * .18; s.buffer = this.nb; s.connect(h); h.connect(g); g.connect(this.out);
        g.gain.setValueAtTime(0, st); g.gain.linearRampToValueAtTime(.12, st + .05); g.gain.exponentialRampToValueAtTime(.0001, st + .5); s.start(st, rnd(0, 1), .55); s.onended = () => { s.disconnect(); h.disconnect(); g.disconnect(); }; }
    },
    winter() { const f = [880, 988, 1175, 1319, 1568][~~rnd(0, 5)], t = this.ctx.currentTime; this.tone(f, f, t, 2.6, .035); this.tone(f * 2, f * 2, t, 1.6, .012); },
    night() { const t = this.ctx.currentTime, b = rnd(4200, 4600); for (let g = 0; g < 2; g++) for (let i = 0; i < 6; i++) this.tone(b, b, t + g * .5 + i * .06, .035, .014); }
  },
  update() {
    if (!this.ctx) return; if (this.ctx.state === 'suspended') this.ctx.resume();
    for (const k of Object.keys(this.LV)) {
      if (this.on && k === season) this.bed(k);
      const g = this.beds[k]; if (g) g.gain.setTargetAtTime(this.on && k === season ? (k === 'rainy' && rainMode === 'heavy' ? .3 : this.LV[k]) : 0, this.ctx.currentTime, .8);
    }
    this.loop();
  },
  loop() {
    clearTimeout(this.lt); if (!this.on || !this.EV[season]) return;
    this.lt = setTimeout(() => { if (!document.hidden && this.on && this.EV[season]) this.EV[season].call(this); this.loop(); }, rnd(...this.GAP[season]));
  },
  toggle() { if (!this.init()) return false; this.on = !this.on; this.update(); return true; },
  thunder() {
    if (!this.ctx || !this.on || season !== 'rainy') return;
    const c = this.ctx, s = c.createBufferSource(), lp = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
    s.buffer = this.nb; lp.type = 'lowpass'; lp.frequency.value = 170;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.7, t + .4); g.gain.exponentialRampToValueAtTime(.001, t + 3.2);
    s.connect(lp); lp.connect(g); g.connect(this.out); s.start(t); s.stop(t + 3.3); s.onended = () => { s.disconnect(); lp.disconnect(); g.disconnect(); };
  }
};
let zapT = null;
function scheduleZap() {
  clearTimeout(zapT); if (season !== 'rainy' || RM) return;
  zapT = setTimeout(() => {
    if (!document.hidden && !introMode) { const f = $('#flash'); f.classList.remove('zap'); void f.offsetWidth; f.classList.add('zap'); setTimeout(() => Snd.thunder(), rnd(500, 1800)); }
    scheduleZap();
  }, rnd(9000, 20000) * (rainMode === 'heavy' ? .65 : 1));
}
$$('.chip[data-m]').forEach(b => b.addEventListener('click', () => {
  rainMode = b.dataset.m; $$('.chip[data-m]').forEach(x => { x.classList.toggle('active', x === b); x.setAttribute('aria-pressed', x === b); });
  Snd.update(); scheduleZap();
}));
$('#rainSnd').addEventListener('click', e => {
  const b = e.currentTarget; if (!Snd.toggle()) { b.textContent = 'Sound unavailable'; b.disabled = true; return; }
  b.textContent = Snd.on ? '🔊 Season sound on' : '🔇 Season sound off'; b.setAttribute('aria-pressed', Snd.on);
});

const AP = { w: 736, h: 1308 };
const AP_STARS = [[131, 193, 1], [362, 70, 1], [578, 213, 1], [65, 488, 1], [661, 608, 1], [385, 522, 1], [108, 902, 1], [628, 927, 1], [570, 1188, 1], [118, 1197, 1], [177, 72, 0], [671, 72, 0], [683, 355, 0], [663, 799, 0], [84, 579, 0], [98, 1075, 0], [659, 1130, 0], [424, 1280, 0], [321, 165, 0]];
const AP_WIN = [[110, 522, 252, 188], [376, 522, 252, 188], [110, 722, 252, 186], [376, 722, 252, 186]];
const apIn = $('.apple-in'), apT = $('.apple-tilt'), apEl = $('#apple');
AP_STARS.forEach(([x, y, big], i) => {
  const st = document.createElement('i'); st.className = 'as';
  st.style.cssText = `left:${x / AP.w * 100}%;top:${y / AP.h * 100}%;width:${big ? 13 : 7}%;animation-delay:${(i * .37 % 2.6).toFixed(2)}s`; apIn.append(st);
});
(CONFIG.appleWindows || []).slice(0, 4).forEach((src, i) => {
  const [x, y, w, h] = AP_WIN[i], im = document.createElement('img'), o = typeof src === 'string' ? { src } : src; im.className = 'aw'; im.src = o.src; im.alt = ''; im.style.objectPosition = o.pos || 'center';
  im.style.cssText = `left:${x / AP.w * 100}%;top:${y / AP.h * 100}%;width:${w / AP.w * 100}%;height:${h / AP.h * 100}%;--i:${i}`; im.style.objectPosition = o.pos || 'center';
  im.onerror = () => { im.onerror = null; im.src = FALLBACK; }; apIn.append(im);
});
apEl.addEventListener('pointermove', e => {
  if (RM || e.pointerType === 'touch') return; const b = apEl.getBoundingClientRect();
  apT.style.setProperty('--rx', ((e.clientY - b.top) / b.height - .5) * -12 + 'deg'); apT.style.setProperty('--ry', ((e.clientX - b.left) / b.width - .5) * 12 + 'deg');
});
apEl.addEventListener('pointerleave', () => { apT.style.setProperty('--rx', '0deg'); apT.style.setProperty('--ry', '0deg'); });
function apPop() {
  const b = apEl.getBoundingClientRect(); apT.classList.remove('wig'); void apT.offsetWidth; apT.classList.add('wig');
  starBurst(b.left + b.width / 2, b.top + b.height * .4, 60, ['#ff7a7a', '#ffe08a', '#ffffff', '#ff4d4d']); for (let i = 0; i < 3; i++) setTimeout(shootStar, i * 200);
}
apEl.addEventListener('click', apPop);
apEl.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); apPop(); } });

resize(); let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
setSeason(season); setAuto(CONFIG.autoSeasons);
sFade = RM ? 1 : 0; requestAnimationFrame(skyLoop); intro();
