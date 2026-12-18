(() => {
'use strict';
const T = window.TOPIC;
const $ = id => document.getElementById(id);
const OPEN_ALL = new URLSearchParams(location.search).has('all'); // ссылка для учителя: ?all
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ROUND = 12, FINAL = 20;
const LEVELS = ['Лёгкий', 'Средний', 'Сложный'];
const PAIRS = { о: ['о', 'а'], а: ['о', 'а'], е: ['е', 'и'], и: ['е', 'и'], д: ['д', 'т'], т: ['д', 'т'], з: ['з', 'с'], с: ['з', 'с'], б: ['б', 'п'], п: ['б', 'п'] };
const KEY = 'sova-' + T.id;

/* ---------- сохранение ---------- */
let save = { stars: {}, seen: {}, at: 0, sound: true };
try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };

/* ---------- разбор слов ---------- */
function parse(raw, stop) {
  const cut = raw.indexOf('|');
  const text = cut < 0 ? raw : raw.slice(0, cut);
  const tail = cut < 0 ? '' : raw.slice(cut + 1);
  const parts = [], gaps = [];
  let last = 0;
  text.replace(/\{([^}]*)\}/g, (m, letter, i) => {
    parts.push(text.slice(last, i)); gaps.push({ letter }); last = i + m.length; return m;
  });
  parts.push(text.slice(last));
  const codes = gaps.length > 1 ? tail.split(/,(?! )/) : [tail];
  gaps.forEach((g, i) => {
    g.options = stop.options || PAIRS[g.letter];
    g.hint = hintFor(stop, codes[i] || '', g.letter, parts, i);
  });
  return { raw, parts, gaps, stop };
}
function hintFor(stop, code, letter, parts, i) {
  if (stop.hints[code]) return stop.hints[code];
  if (stop.kind === 'prefix' && /^[а-яё]+$/.test(code)) return `Приставка «${code}-» не меняется, как бы она ни звучала.`;
  if (code) return code;
  const next = (parts[i + 1] || '')[0];
  if (stop.kind === 'zs') {
    if ('аеёиоуыэюя'.includes(next)) return `Дальше гласная «${next}», поэтому З.`;
    return 'пфктшщсхцч'.includes(next) ? `Дальше глухая «${next}», поэтому С.` : `Дальше звонкая «${next}», поэтому З.`;
  }
  if (stop.kind === 'razroz') return letter === 'о' ? 'Ударение падает на приставку, поэтому О.' : 'Приставка без ударения, поэтому А.';
  if (stop.kind === 'tverd') return letter === 'ъ' ? `Приставка на согласный, дальше «${next}»: пишем Ъ.` : 'Перед пропуском нет приставки на согласный, поэтому Ь.';
  if (stop.kind === 'yi') return 'Русская приставка на согласный: И меняется на Ы.';
  return stop.rule;
}
const pool = T.stops.map(s => s.levels.map(l => l.map(r => parse(r, s))));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* слова раунда: сначала те, что ещё не попадались, и поровну на каждый ответ */
function draw(si, li, n) {
  const key = si + '-' + li, items = pool[si][li];
  let seen = new Set(save.seen[key] || []);
  if (items.length - seen.size < n) seen = new Set();
  const order = shuffle(items.map((_, i) => i)).sort((a, b) => seen.has(a) - seen.has(b));
  let pick = [];
  const opts = T.stops[si].options;
  if (opts && n >= 6) {
    const half = Math.floor(n / 2) - 1;
    opts.forEach(o => pick.push(...order.filter(i => items[i].gaps[0].letter === o).slice(0, half)));
  }
  for (const i of order) { if (pick.length >= n) break; if (!pick.includes(i)) pick.push(i); }
  pick = pick.slice(0, n);
  pick.forEach(i => seen.add(i));
  save.seen[key] = [...seen]; store();
  return shuffle(pick).map(i => items[i]);
}

/* ---------- картинки ---------- */
const star = on => `<svg viewBox="0 0 24 24" class="${on ? 'on' : ''}" aria-hidden="true"><path d="M12 2.6l2.8 6 6.5.8-4.8 4.5 1.3 6.5L12 17.200l-5.800 3.200 1.300-6.500L2.700 9.400l6.500-.8z" fill="${on ? '#E9A23B' : 'none'}" stroke="${on ? '#E9A23B' : '#D9B0B4'}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const stars = n => [0, 1, 2].map(i => star(i < n)).join('');
const leaf = '<path d="M52 20c4-13 17-16 27-13-3 11-15 17-27 13z" fill="#86A570"/><path d="M50 27c0-8 0-12 3-18" fill="none" stroke="#6B4A2F" stroke-width="4" stroke-linecap="round"/>';
const FRUITS = [
  { c: '#B3243F', svg: '<path d="M50 28c-12-9-40-5-40 25 0 24 18 41 29 41 5 0 7-2 11-2s6 2 11 2c11 0 29-17 29-41 0-30-28-34-40-25z" fill="#B3243F"/><path d="M21 48c1-9 6-14 13-15" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="5" stroke-linecap="round"/>' + leaf },
  { c: '#E88B5A', light: 1, svg: '<circle cx="50" cy="59" r="37" fill="#F0A070"/><path d="M50 23c-9 14-9 50 4 73" fill="none" stroke="#D9784A" stroke-width="3" stroke-linecap="round" stroke-opacity=".6"/><path d="M20 55c1-9 6-15 13-18" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-linecap="round"/>' + leaf },
  { c: '#6B2A55', svg: '<path d="M50 24c22 0 35 17 35 36S69 96 50 96 15 79 15 60s13-36 35-36z" fill="#6B2A55"/><path d="M25 55c1-9 6-15 13-18" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="5" stroke-linecap="round"/>' + leaf },
  { c: '#C9BE55', light: 1, svg: '<path d="M50 18c13 0 15 12 18 22 3 9 20 15 20 33 0 17-17 24-38 24s-38-7-38-24c0-18 17-24 20-33 3-10 5-22 18-22z" fill="#D8CD6B"/><path d="M24 68c1-7 5-11 10-14" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round"/>' + leaf }
];
function tree(done) {
  const spots = [[38, 48], [80, 40], [62, 70]];
  return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="110" rx="34" ry="6" fill="#F3DCD2"/><path d="M53 110c2-14 1-24-1-36h14c-2 12-3 22-1 36z" fill="#8A5B3F"/><path d="M59 6c15 0 25 9 27 19 13 2 21 12 20 25-1 12-10 20-21 21-5 9-15 14-26 14s-21-5-26-14C22 70 13 62 12 50c-1-13 7-23 20-25C34 15 44 6 59 6z" fill="#A9C393"/><path d="M28 34c4-9 12-15 22-16" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="5" stroke-linecap="round"/>${spots.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="11" fill="${done[i] ? '#B3243F' : '#C9DAB9'}" stroke="${done[i] ? '#7C1631' : '#86A570'}" stroke-width="2"/>`).join('')}</svg>`;
}

/* ---------- звук ---------- */
let ac;
function beep(kind) {
  if (!save.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const notes = { ok: [[660, 0], [880, .09]], no: [[230, 0], [180, .12]], win: [[523, 0], [659, .12], [784, .24], [1047, .36]] }[kind];
    notes.forEach(([f, at]) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
      o.type = kind === 'no' ? 'triangle' : 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + .26);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .3);
    });
  } catch (e) {}
}

/* ---------- экраны ---------- */
function show(id) {
  ['map', 'play', 'result'].forEach(s => { $(s).hidden = s !== id; });
  window.scrollTo(0, 0);
}
const got = (s, l) => save.stars[s + '-' + l] || 0;
const finalOpen = () => OPEN_ALL || T.stops.every((_, s) => [0, 1, 2].some(l => got(s, l)));
const levelOpen = (s, l) => OPEN_ALL || l === 0 || got(s, l - 1) > 0;

/* ---------- карта ---------- */
let walkerFrom = null;
function drawMap() {
  show('map');
  const total = T.stops.reduce((n, _, s) => n + got(s, 0) + got(s, 1) + got(s, 2), 0) + got('final', 0);
  $('mapTitle').textContent = T.title;
  $('mapSub').textContent = T.sub;
  $('mapScore').textContent = total ? `Собрано звёзд: ${total} из ${T.stops.length * 9 + 3}` : 'Выбери дерево и собери первые фрукты';
  const box = $('trail'), w = box.clientWidth, wide = w > 860, count = T.stops.length + 1;
  const pts = [];
  for (let i = 0; i < count; i++) {
    if (wide) { const row = i / 4 | 0, c = i % 4; pts.push([w * (.125 + .25 * (row % 2 ? 3 - c : c)), row * 250 + 10]); }
    else pts.push([w / 2 + (i % 2 ? 1 : -1) * Math.min(w * .25, 130), i * 138 + 6]);
  }
  box.style.height = pts[count - 1][1] + 200 + 'px';
  let d = '';
  pts.forEach(([x, y], i) => {
    const cy = y + 106;
    if (!i) { d = `M${x} ${cy}`; return; }
    const [px, py0] = pts[i - 1], py = py0 + 106, my = (py + cy) / 2;
    d += wide && py === cy ? ` Q${(px + x) / 2} ${cy + 34} ${x} ${cy}` : wide ? ` C${px + 150} ${py + 30} ${x + 150} ${cy - 30} ${x} ${cy}` : ` C${px} ${my} ${x} ${my} ${x} ${cy}`;
  });
  box.innerHTML = `<svg aria-hidden="true"><path d="${d}" fill="none" stroke="#F3C9C2" stroke-width="12" stroke-linecap="round" stroke-dasharray="2 24"/></svg>`;
  pts.forEach(([x, y], i) => {
    const b = document.createElement('button');
    b.className = 'stop'; b.type = 'button'; b.style.left = x + 'px'; b.style.top = y + 'px';
    if (i < T.stops.length) {
      const st = [0, 1, 2].map(l => got(i, l)), sum = st[0] + st[1] + st[2];
      b.innerHTML = `${tree(st)}<b>${T.stops[i].name}</b><small>${sum ? `${sum} из 9 звёзд` : 'Не начато'}</small>`;
      b.onclick = () => pick(i);
    } else {
      const open = finalOpen(), s = got('final', 0);
      b.innerHTML = `<img src="img/${s ? 'joy' : open ? 'study' : 'peek'}.webp" alt=""><b>Финал</b><small>${s ? `${s} из 3 звёзд` : open ? 'Все правила сразу' : 'Откроется, когда пройдёшь каждое дерево'}</small>`;
      b.onclick = () => { if (open) start('final', 0); };
      if (!open) { b.setAttribute('aria-disabled', 'true'); b.style.cursor = 'default'; }
    }
    box.append(b);
  });
  if (save.at < T.stops.length) {
    const place = i => [pts[i][0] + (wide ? 84 : (i % 2 ? -1 : 1) * 92), pts[i][1] + 30];
    const o = new Image(); o.src = 'img/books.webp'; o.alt = ''; o.className = 'walker';
    const a = place(walkerFrom === null ? save.at : walkerFrom), z = place(save.at);
    o.style.left = a[0] + 'px'; o.style.top = a[1] + 'px'; box.append(o);
    requestAnimationFrame(() => requestAnimationFrame(() => { o.style.left = z[0] + 'px'; o.style.top = z[1] + 'px'; }));
    walkerFrom = save.at;
  }
}
function pick(i) {
  const s = T.stops[i];
  $('pickName').textContent = s.name; $('pickRule').textContent = s.rule;
  const box = $('pickLevels'); box.innerHTML = '';
  LEVELS.forEach((name, l) => {
    const b = document.createElement('button'), open = levelOpen(i, l), n = pool[i][l].length;
    b.className = 'level'; b.type = 'button'; b.disabled = !open;
    const what = /[.!?]$/.test(pool[i][l][0].parts.at(-1)) ? 'Предложения' : 'Слов';
    b.innerHTML = `<span><b>${name}</b><small>${open ? `${what}: ${n}` : `Сначала пройди «${LEVELS[l - 1]}»`}</small></span>${open ? `<span class="stars">${stars(got(i, l))}</span>` : ''}`;
    b.onclick = () => { $('picker').close(); start(i, l); };
    box.append(b);
  });
  $('picker').showModal();
}

/* ---------- раунд ---------- */
let R = null;
function start(si, li, only) {
  let items;
  if (only) items = shuffle(only.slice());
  else if (si === 'final') {
    items = [];
    T.stops.forEach((_, s) => items.push(...draw(s, 1, 2), ...draw(s, s === T.stops.length - 1 ? 1 : 2, 1)));
    items = shuffle(items).slice(0, FINAL);
  } else items = draw(si, li, si === T.stops.length - 1 && li === 2 ? 8 : ROUND);
  if (si !== 'final') save.at = si;
  store();
  R = { si, li, only: !!only, queue: items.slice(), total: items.length, done: 0, wrong: [], clean: 0 };
  show('play');
  $('lesson').hidden = true;
  $('fill').style.transform = 'scaleX(0)';
  ask();
}
function ask() {
  if (!R.queue.length) return finish();
  R.item = R.queue[0]; R.gap = 0; R.failed = false; R.filled = [];
  $('note').className = ''; $('note').textContent = '';
  owl('think');
  drawWord(); launch();
}
function drawWord() {
  const { parts, gaps } = R.item, el = $('word');
  el.innerHTML = '';
  const len = parts.join('').length;
  const vw = Math.min(innerWidth - 36, 820);
  const longest = Math.max(...R.item.raw.split('|')[0].replace(/\{[^}]*\}/g, '##').split(' ').map(x => x.length));
  const big = innerWidth > 800 ? 1.4 : 1;
  const base = len > 70 ? 21 * big : len > 45 ? 25 * big : len > 24 ? 33 * big : 50;
  el.style.setProperty('--fs', Math.max(18, Math.min(base, vw / (longest * .66), innerHeight < 620 ? 34 : 99)) + 'px');
  // слово с пропуском не должно переноситься внутри
  let word = document.createElement('span'); word.className = 'w';
  const flush = () => { if (word.childNodes.length) el.append(word); word = document.createElement('span'); word.className = 'w'; };
  parts.forEach((p, i) => {
    p.split(/( )/).forEach(x => { if (x === ' ') { flush(); el.append(' '); } else if (x) word.append(x); });
    if (i < gaps.length) {
      const g = document.createElement('span'), f = R.filled[i] !== undefined;
      g.className = 'gap' + (f ? ' ok' + (R.filled[i] ? '' : ' none') : i === R.gap ? ' now' : '');
      g.textContent = f ? R.filled[i] || '\u00a0' : '\u00a0';
      word.append(g);
    }
  });
  flush();
}
function owl(pose, move) {
  const o = $('owl'); o.src = `img/${pose}.webp`; o.className = '';
  if (move) { void o.offsetWidth; o.className = move; }
}

/* ---------- фрукты ---------- */
let fruits = [], raf = 0, prev = 0;
function launch() {
  clearFruits();
  const sky = $('sky'), g = R.item.gaps[R.gap];
  const hard = R.si === 'final' ? 1 : R.li, sentence = R.item.parts.join('').length > 45;
  const speed = [0, 1, sentence ? .85 : 1.4][hard];
  const letters = shuffle(hard ? [...g.options, ...g.options] : g.options.slice());
  const looks = shuffle(FRUITS.slice());
  letters.forEach((letter, i) => {
    const f = looks[i % looks.length], b = document.createElement('button');
    b.type = 'button'; b.className = 'fruit' + (f.light ? ' light' : '');
    b.setAttribute('aria-label', letter ? `Буква ${letter}` : 'Без мягкого знака');
    b.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${f.svg}</svg><span class="${letter ? '' : 'word'}">${letter || 'без ь'}</span>`;
    const o = { el: b, letter, color: f.c, i, n: letters.length, t: 0, speed };
    b.addEventListener('pointerdown', e => { e.preventDefault(); hit(o); });
    b.addEventListener('click', () => hit(o));
    sky.append(b); fruits.push(o); toss(o, true);
  });
  prev = 0; place(0); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
}
function toss(o, first) {
  o.t = first ? -o.i * .32 : -Math.random() * .25;
  const lane = (o.i + .5) / o.n;
  o.x0 = lane + (Math.random() - .5) * .04;
  o.x1 = Math.min(.9, Math.max(.1, lane + (Math.random() - .5) * .14));
  o.top = .1 + Math.random() * .22;
  o.spin = (Math.random() - .5) * 40;
}
function place(dt) {
  const sky = $('sky'), w = sky.clientWidth, h = sky.clientHeight, half = innerHeight < 620 ? 42 : 52;
  const area = Math.min(w, 860), left = (w - area) / 2;
  fruits.forEach(o => {
    o.t += dt;
    let x, y, a = 0;
    if (!o.speed || CALM) {
      const lane = (o.i + .5) / o.n, k = CALM ? 0 : 1;
      x = left + area * (o.n === 2 ? .27 + o.i * .46 : lane) + Math.sin(o.t * .9 + o.i * 2) * 16 * k;
      y = h * (o.n === 2 ? .5 : .3 + (o.i % 2) * .4) + Math.sin(o.t * 1.5 + o.i * 1.7) * Math.min(26, h * .09) * k;
      a = Math.sin(o.t * 1.2 + o.i) * 6 * k;
    } else {
      const p = o.t * o.speed / 3.4;
      if (p >= 1) { toss(o); return; }
      const q = Math.max(0, p), up = 4 * q * (1 - q);
      const low = h + half + 40, top = Math.max(half, h * o.top);
      x = left + area * (o.x0 + (o.x1 - o.x0) * q);
      y = low - (low - top) * up; a = o.spin * (q - .5) * 2;
    }
    o.x = Math.max(half, Math.min(w - half, x)); o.y = y;
    o.el.style.transform = `translate(${o.x}px,${o.y}px) rotate(${a}deg)`;
  });
}
function tick(now) {
  const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now;
  place(dt); raf = requestAnimationFrame(tick);
}
function clearFruits() { cancelAnimationFrame(raf); fruits.forEach(o => o.el.remove()); fruits = []; }
function splash(o) {
  if (CALM) return;
  for (let i = 0; i < 12; i++) {
    const d = document.createElement('i'); d.className = 'drop'; d.style.background = o.color; d.style.left = o.x - 7 + 'px'; d.style.top = o.y - 7 + 'px';
    $('sky').append(d);
    const a = Math.PI * 2 * i / 12 + Math.random() * .5, r = 50 + Math.random() * 50;
    d.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r + 24}px) scale(.2)`, opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = () => d.remove();
  }
}

/* ---------- ответ ---------- */
let busy = false;
function hit(o) {
  if (busy || !fruits.includes(o)) return;
  busy = true; cancelAnimationFrame(raf);
  const g = R.item.gaps[R.gap], ok = o.letter === g.letter;
  if (!ok) {
    R.failed = true; o.el.classList.add('bad'); beep('no'); owl('think', 'no');
    R.filled[R.gap] = g.letter; drawWord();
    setTimeout(() => lesson(g), 350);
    return;
  }
  beep('ok'); splash(o);
  const from = o.el.getBoundingClientRect(), to = document.querySelector('.gap.now').getBoundingClientRect();
  fruits.forEach(x => { if (x !== o) x.el.style.opacity = .25; });
  o.el.style.visibility = 'hidden';
  const land = () => { R.filled[R.gap] = g.letter; drawWord(); owl('joy', 'hop'); $('note').textContent = g.hint; $('note').className = 'show'; };
  if (g.letter && !CALM) {
    const f = document.createElement('div'); f.className = 'flyer'; f.textContent = g.letter; document.body.append(f);
    const at = r => `translate(${r.left + r.width / 2 - 14}px,${r.top + r.height / 2 - 24}px)`;
    f.animate([{ transform: at(from) }, { transform: at(to) }], { duration: 260, easing: 'ease-in' }).onfinish = () => { f.remove(); land(); };
  } else land();
  setTimeout(() => { busy = false; step(); }, R.item.gaps.length > 1 && R.gap < R.item.gaps.length - 1 ? 1000 : 1350);
}
function lesson(g) {
  const p = $('lessonWord'); p.innerHTML = markup(R.item, R.gap); p.classList.toggle('long', R.item.parts.join('').length > 40);
  $('lessonHint').textContent = g.hint;
  $('lesson').hidden = false; $('next').focus({ preventScroll: true });
}
function markup(item, upto) {
  const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  return item.parts.map((p, i) => {
    if (i >= item.gaps.length) return esc(p);
    if (upto !== undefined && i > upto) return esc(p) + '…';
    const l = item.gaps[i].letter;
    if (l) return esc(p) + `<em>${l}</em>`;
    return esc(p.slice(0, -1)) + `<em>${esc(p.slice(-1))}</em>`;
  }).join('');
}
function step() {
  if (!R) return;
  if (R.gap < R.item.gaps.length - 1) { R.gap++; $('note').className = ''; owl('think'); drawWord(); launch(); return; }
  const item = R.queue.shift(), again = R.wrong.includes(item);
  if (R.failed) { if (!again) R.wrong.push(item); R.queue.push(item); }
  else { R.done++; if (!again) R.clean++; }
  const part = R.done / R.total;
  $('fill').style.transform = `scaleX(${part})`;
  $('fill').parentNode.setAttribute('aria-valuenow', R.done); $('fill').parentNode.setAttribute('aria-valuemax', R.total);
  ask();
}
$('next').onclick = () => { $('lesson').hidden = true; busy = false; step(); };

/* ---------- итог ---------- */
function finish() {
  clearFruits();
  const { si, li, clean, total, wrong, only } = R, share = clean / total;
  const n = share >= .9 ? 3 : share >= .7 ? 2 : share >= .5 ? 1 : 0;
  const key = si + '-' + li;
  if (!only && n > (save.stars[key] || 0)) { save.stars[key] = n; store(); }
  show('result');
  $('resOwl').src = `img/${n >= 2 ? 'joy' : n ? 'wave' : 'sleep'}.webp`;
  $('resTitle').textContent = ['Попробуем ещё раз', 'Хорошее начало', 'Отлично', 'Ни одного промаха'][n === 3 && wrong.length ? 2 : n];
  $('resStars').innerHTML = only ? '' : stars(n);
  $('resText').textContent = `С первого раза: ${clean} из ${total}`;
  if (n) beep('win');
  const box = $('resActions'); box.innerHTML = '';
  const add = (text, fn, alt) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (alt ? ' alt' : ''); b.textContent = text; b.onclick = fn; box.append(b); };
  if (wrong.length) add('Повторить ошибки', () => start(si, li, wrong));
  if (si !== 'final' && li < 2 && levelOpen(si, li + 1)) add(`Уровень «${LEVELS[li + 1]}»`, () => start(si, li + 1), wrong.length);
  else if (!wrong.length || !n) add('Сыграть ещё', () => start(si, li), wrong.length);
  add('На карту', drawMap, true);
  $('resErrors').innerHTML = wrong.length ? `<h3>Слова, где были ошибки</h3><ul class="errs">${wrong.map(w => `<li><b>${markup(w)}</b>${[...new Set(w.gaps.map(g => g.hint))].join(' ')}</li>`).join('')}</ul>` : '';
  R = null;
}

/* ---------- управление ---------- */
$('quit').onclick = () => { clearFruits(); busy = false; R = null; $('lesson').hidden = true; drawMap(); };
$('sound').onclick = () => { save.sound = !save.sound; store(); $('sound').setAttribute('aria-pressed', save.sound); if (save.sound) beep('ok'); };
$('sound').setAttribute('aria-pressed', save.sound);
$('reset').onclick = () => { if (confirm('Стереть все звёзды и начать сначала?')) { save.stars = {}; save.seen = {}; save.at = 0; walkerFrom = null; store(); drawMap(); } };
document.querySelector('.close').onclick = () => $('picker').close();
$('picker').onclick = e => { if (e.target === $('picker')) $('picker').close(); };
addEventListener('keydown', e => {
  if ($('play').hidden || !R || busy || e.ctrlKey || e.metaKey) return;
  const k = e.key.toLowerCase(), o = fruits.find(f => f.letter === k || (!f.letter && k === '-'));
  if (o) hit(o);
});
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (!$('map').hidden) drawMap(); else if (R) drawWord(); }, 150); });
window.GAME = { pool, parse, markup };
drawMap();
})();
