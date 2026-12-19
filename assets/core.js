(() => {
'use strict';
const T = window.TOPIC, MODE = window.MODE;
if (MODE.css) document.head.insertAdjacentHTML('beforeend', `<style>${MODE.css}</style>`);
document.body.insertAdjacentHTML('afterbegin', `
<main id="map" class="screen">
  <a class="link all" href="../">Все уроки</a>
  <header class="map-head">
    <img class="head-owl" src="../assets/img/wave.webp" alt="" width="279" height="337">
    <div>
      <h1 id="mapTitle"></h1>
      <p id="mapSub"></p>
      <p class="score" id="mapScore"></p>
    </div>
  </header>
  <div id="trail" class="trail"></div>
  <footer class="map-foot"><button class="link" id="reset" type="button">Начать заново</button></footer>
</main>

<main id="play" class="screen" hidden>
  <canvas id="stage"></canvas>
  <div id="layer" class="layer" hidden></div>
  <div class="bar">
    <button class="icon" id="quit" type="button" aria-label="Вернуться на карту">
      <svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>
    </button>
    <div class="progress" role="progressbar" aria-label="Пройдено слов" aria-valuemin="0"><i id="fill"></i></div>
    <button class="icon" id="sound" type="button" aria-label="Звук" aria-pressed="true">
      <svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10H4z"/><path class="wave" d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/></svg>
    </button>
  </div>
  <div class="word-zone">
    <p id="word" aria-live="polite"></p>
    <p id="note"></p>
  </div>
  <section id="lesson" class="lesson" hidden aria-live="assertive">
    <div class="lesson-in">
      <img src="../assets/img/read.webp" alt="" width="243" height="366">
      <div>
        <p class="right" id="lessonWord"></p>
        <p id="lessonHint"></p>
        <button class="btn" id="next" type="button">Понятно</button>
      </div>
    </div>
  </section>
</main>

<main id="result" class="screen" hidden>
  <div class="result-in">
    <img id="resOwl" src="../assets/img/joy.webp" alt="">
    <h2 id="resTitle"></h2>
    <div id="resStars" class="stars big"></div>
    <p id="resText"></p>
    <div class="actions" id="resActions"></div>
    <div id="resErrors"></div>
  </div>
</main>

<dialog id="picker">
  <button class="icon close" type="button" aria-label="Закрыть"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  <h2 id="pickName"></h2>
  <p id="pickRule"></p>
  <div id="pickLevels" class="levels"></div>
</dialog>
`);
const $ = id => document.getElementById(id);
const OPEN_ALL = new URLSearchParams(location.search).has('all'); // ссылка для учителя: ?all
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ROUND = 12, FINAL = T.final || 20;
const LEVELS = ['Лёгкий', 'Средний', 'Сложный'];
const PAIRS = { о: ['о', 'а'], а: ['о', 'а'], е: ['е', 'и'], и: ['е', 'и'], д: ['д', 'т'], т: ['д', 'т'], з: ['з', 'с'], с: ['з', 'с'], б: ['б', 'п'], п: ['б', 'п'] };
const KEY = 'sova-' + T.id;

/* ---------- сохранение ---------- */
let save = { stars: {}, seen: {}, at: 0, sound: true };
try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };

/* ---------- разбор слов ---------- */
function parse(raw, stop) {
  if (typeof raw === 'object') return { raw, data: raw, parts: [''], gaps: [], stop };   // задание со своим устройством, его понимает режим
  const cut = raw.indexOf('|');
  const text = cut < 0 ? raw : raw.slice(0, cut);
  const tail = cut < 0 ? '' : raw.slice(cut + 1);
  const parts = [], gaps = [];
  let last = 0;
  text.replace(/\{([^}]*)\}/g, (m, letter, i) => {
    const [right, own] = letter.split(':');
    parts.push(text.slice(last, i)); gaps.push({ letter: right, own: own && (own.includes('/') ? own.split('/') : [...own]) }); last = i + m.length; return m;
  });
  parts.push(text.slice(last));
  const codes = gaps.length > 1 ? tail.split(/,(?! )/) : [tail];
  gaps.forEach((g, i) => {
    g.options = g.own || (stop.byLetter && stop.byLetter[g.letter]) || stop.options || PAIRS[g.letter];
    g.hint = hintFor(stop, codes[i] || '', g.letter, parts, i);
  });
  return { raw, parts, gaps, stop };
}
function hintFor(stop, code, letter, parts, i) {
  if (stop.hints && stop.hints[code]) return stop.hints[code];
  if (stop.kind === 'prefix' && /^[а-яё]+$/.test(code)) return `Приставка «${code}-» не меняется, как бы она ни звучала.`;
  if (stop.kind === 'oe' && /^[а-яё]+$/.test(code)) return `Есть родственное слово с Е: ${code}. Пишем Ё.`;
  if (code) return code;
  if (stop.kind === 'oe') return 'Родственного слова с Е нет, поэтому О.';
  if (stop.kind === 'cy') return letter === 'и' ? 'В корне после Ц пишем И.' : 'Исключения с Ы: цыган, на цыпочках, цыплёнок, цыкнуть, цыц, цыпки.';
  if (stop.kind === 'sufa') return 'иа'.includes(letter) ? `После корня есть суффикс А, поэтому ${letter.toUpperCase()}.` : `Суффикса А после корня нет, поэтому ${letter.toUpperCase()}.`;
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
    opts.forEach(o => pick.push(...order.filter(i => (items[i].data ? items[i].data.a : items[i].gaps[0].letter) === o).slice(0, half)));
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
let mapY = 0;
function show(id) {
  if (!$(id).hidden) return;                       // экран тот же: прокрутку не трогаем
  if (!$('map').hidden) mapY = window.scrollY;
  ['map', 'play', 'result'].forEach(s => { $(s).hidden = s !== id; });
  window.scrollTo(0, id === 'map' ? mapY : 0);     // на карту возвращаемся туда, откуда ушли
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
  $('mapScore').textContent = total ? `Собрано звёзд: ${total} из ${T.stops.length * 9 + 3}` : MODE.mapHint;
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
      b.innerHTML = `${MODE.icon(st)}<b>${T.stops[i].name.split(' ').map(x => `<span>${x}</span>`).join(' ')}</b><small>${sum ? `${sum} из 9 звёзд` : 'Не начато'}</small>`;
      b.onclick = () => pick(i);
    } else {
      const open = finalOpen(), s = got('final', 0);
      b.innerHTML = `<img src="../assets/img/${s ? 'joy' : open ? 'study' : 'peek'}.webp" alt=""><b>Финал</b><small>${s ? `${s} из 3 звёзд` : open ? 'Все правила сразу' : 'Откроется, когда пройдёшь хотя бы один уровень в каждом разделе'}</small>`;
      b.onclick = () => { if (open) start('final', 0); };
      if (!open) { b.setAttribute('aria-disabled', 'true'); b.style.cursor = 'default'; }
    }
    box.append(b);
  });
  if (save.at < T.stops.length) {
    const place = i => [pts[i][0] + (wide ? 84 : (i % 2 ? -1 : 1) * 92), pts[i][1] + 30];
    const o = new Image(); o.src = '../assets/img/books.webp'; o.alt = ''; o.className = 'walker';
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
    const what = T.unit || (sentences(i, l) ? 'Предложения' : 'Слов');
    b.innerHTML = `<span><b>${name}</b><small>${open ? `${what}: ${n}` : `Сначала пройди «${LEVELS[l - 1]}»`}</small></span>${open ? `<span class="stars">${stars(got(i, l))}</span>` : ''}`;
    b.onclick = () => { $('picker').close(); start(i, l); };
    box.append(b);
  });
  $('picker').showModal();
}

const sentences = (s, l) => /[.!?]$/.test(pool[s][l][0].parts.at(-1));

/* ---------- раунд ---------- */
let R = null;
function start(si, li, only) {
  let items;
  if (only) items = shuffle(only.slice());
  else if (si === 'final') {
    // поровну из каждого раздела, предложения в финал не берём
    const lists = T.stops.map((_, s) => [...draw(s, 1, 2), ...draw(s, sentences(s, 2) ? 1 : 2, 2)]);
    items = [];
    for (let k = 0; items.length < FINAL && k < 4; k++) lists.forEach(l => { if (l[k] && items.length < FINAL && !items.includes(l[k])) items.push(l[k]); });
    items = shuffle(items);
  } else items = draw(si, li, T.round || (sentences(si, li) ? 8 : ROUND));
  if (si !== 'final') save.at = si;
  store();
  R = { si, li, only: !!only, queue: items.slice(), total: items.length, done: 0, wrong: [], clean: 0 };
  show('play');
  $('layer').hidden = !MODE.dom;
  if (!stage) stage = MODE.create($('stage'), api);
  stage.begin();
  $('lesson').hidden = true;
  $('fill').style.transform = 'scaleX(0)';
  ask();
}
function ask() {
  if (!R.queue.length) return finish();
  R.item = R.queue[0]; R.gap = 0; R.failed = false; R.filled = [];
  $('note').textContent = R.done || R.wrong.length ? '' : MODE.help;
  $('note').className = $('note').textContent ? 'show' : '';
  drawWord(); launch();
}
/* текст задания для режимов со своим устройством */
function drawPrompt() {
  const el = $('word'), html = MODE.prompt ? MODE.prompt(R.item.data) : '';
  el.innerHTML = html || '';
  const len = el.textContent.length, big = innerWidth > 800 ? 1.3 : 1;
  el.style.setProperty('--fs', (len > 220 ? 16 : len > 150 ? 17.5 : len > 100 ? 19 : len > 60 ? 21 : len > 30 ? 26 : 36) * big + 'px');
  document.querySelector('.word-zone').hidden = !html;
  placeLayer();
}
function placeLayer() {
  const z = document.querySelector('.word-zone'), top = (z.hidden ? document.querySelector('.bar') : z).getBoundingClientRect().bottom;
  $('layer').style.top = Math.round(top - $('play').getBoundingClientRect().top) + 'px';
}
function drawWord() {
  if (R.item.data) return drawPrompt();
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

/* ---------- связь с режимом игры ---------- */
let stage = null, busy = false, timer = 0;
const api = {
  calm: CALM,
  /* нижний край слова: ниже него режим рисует свои предметы */
  top: () => { const z = document.querySelector('.word-zone'); return (z.hidden ? document.querySelector('.bar') : z).getBoundingClientRect().bottom; },
  layer: $('layer'),
  sfx: beep,
  img: n => `../assets/img/${n}.webp`,
  /* --- для заданий со своим устройством --- */
  /* отметить ответ: звук и учёт ошибки; задание при этом не заканчивается */
  mark(ok) { if (!R) return ok; busy = true; if (!ok) R.failed = true; beep(ok ? 'ok' : 'no'); return ok; },
  /* снова разрешить ввод, если в задании несколько шагов */
  free() { busy = false; },
  isBusy: () => busy,
  /* задание закончено: дальше следующее либо разбор ошибки */
  done(delay = 1300) {
    if (!R) return;
    const round = R, d = R.item.data;
    if (R.failed) { lesson({ hint: d.h || '' }); return; }
    if (d.h) api.note(d.h);
    timer = setTimeout(() => { if (R === round) { busy = false; step(); } }, d.h ? Math.max(delay, 1500) : delay);
  },
  progress: () => R ? R.done / R.total : 1,
  note(text) { $('note').textContent = text; $('note').className = 'show'; },
  /* ученик выбрал букву; вернёт, верно ли */
  answer(letter) {
    busy = true;
    const ok = letter === R.item.gaps[R.gap].letter;
    if (!ok) { R.failed = true; beep('no'); } else beep('ok');
    return ok;
  },
  /* анимация выбора закончилась, буква улетает в слово из точки x, y */
  settle(ok, x, y) {
    if (!R) return;
    const round = R, g = R.item.gaps[R.gap];
    const land = () => {
      if (R !== round) return;
      R.filled[R.gap] = g.letter; drawWord();
      if (ok) api.note(g.hint); else lesson(g);
    };
    if (!ok) { land(); return; }
    const to = document.querySelector('.gap.now').getBoundingClientRect();
    if (g.letter && !CALM) {
      const f = document.createElement('div'); f.className = 'flyer'; f.textContent = g.letter; document.body.append(f);
      const at = (px, py) => `translate(${px - 14}px,${py - 24}px)`;
      f.animate([{ transform: at(x, y) }, { transform: at(to.left + to.width / 2, to.top + to.height / 2) }], { duration: 300, easing: 'ease-in' }).onfinish = () => { f.remove(); land(); };
    } else land();
    timer = setTimeout(() => { if (R === round) { busy = false; step(); } }, R.gap < R.item.gaps.length - 1 ? 1050 : 1450);
  }
};
function launch() {
  if (R.item.data) { stage.ask({ data: R.item.data, level: R.si === 'final' ? 1 : R.li, stop: R.item.stop, index: R.done }); return; }
  const g = R.item.gaps[R.gap];
  stage.ask({ options: shuffle(g.options.slice()), level: R.si === 'final' ? 1 : R.li, long: R.item.parts.join('').length > 45 });
}

/* ---------- разбор ошибки ---------- */
function lesson(g) {
  const p = $('lessonWord'); p.innerHTML = markup(R.item, R.gap); p.classList.toggle('long', p.textContent.length > 40); p.classList.toggle('xlong', p.textContent.length > 150);
  $('lessonHint').textContent = g.hint;
  $('lesson').hidden = false; $('next').focus({ preventScroll: true });
}
function markup(item, upto) {
  if (item.data) return MODE.solution(item.data);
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
  if (R.gap < R.item.gaps.length - 1) { R.gap++; $('note').className = ''; drawWord(); launch(); return; }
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
  stage.stop();
  const { si, li, clean, total, wrong, only } = R, share = clean / total;
  const n = share >= .9 ? 3 : share >= .7 ? 2 : share >= .5 ? 1 : 0;
  const key = si + '-' + li;
  if (!only && n > (save.stars[key] || 0)) { save.stars[key] = n; store(); }
  show('result');
  $('resOwl').src = `../assets/img/${n >= 2 ? 'joy' : n ? 'wave' : 'sleep'}.webp`;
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
  $('resErrors').innerHTML = wrong.length ? `<h3>Где были ошибки</h3><ul class="errs">${wrong.map(w => `<li><b>${markup(w)}</b>${w.data ? w.data.h || '' : [...new Set(w.gaps.map(g => g.hint))].join(' ')}</li>`).join('')}</ul>` : '';
  R = null;
}

/* ---------- управление ---------- */
$('quit').onclick = () => { stage.stop(); clearTimeout(timer); busy = false; R = null; $('lesson').hidden = true; drawMap(); };
$('sound').onclick = () => { save.sound = !save.sound; store(); $('sound').setAttribute('aria-pressed', save.sound); if (save.sound) beep('ok'); };
$('sound').setAttribute('aria-pressed', save.sound);
$('reset').onclick = () => { if (confirm('Стереть все звёзды и начать сначала?')) { save.stars = {}; save.seen = {}; save.at = 0; walkerFrom = null; store(); drawMap(); } };
document.querySelector('.close').onclick = () => $('picker').close();
$('picker').onclick = e => { if (e.target === $('picker')) $('picker').close(); };
addEventListener('keydown', e => {
  if ($('play').hidden || !R || busy || e.ctrlKey || e.metaKey) return;
  if (stage.key(e.key === '-' ? '' : e.key.toLowerCase())) e.preventDefault();
});
/* на телефоне высота окна меняется при каждой прокрутке (сворачивается адресная строка),
   поэтому карту перерисовываем только при смене ширины */
let rt, seenW = document.documentElement.clientWidth;
addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => {
  const w = document.documentElement.clientWidth, turned = w !== seenW; seenW = w;
  if (!$('map').hidden) { if (turned) drawMap(); } else if (R) { drawWord(); stage.resize(); }
}, 150); });
/* для проверок: запустить раунд из выбранных заданий и ответить за ученика */
window.GAME = {
  pool, parse, markup,
  start: (s, l, ids) => start(s, l, ids && ids.map(i => pool[s][l][i])),
  state: () => ({ screen: ['map', 'play', 'result'].find(x => !$(x).hidden), lesson: !$('lesson').hidden, busy, item: R && R.item ? pool.flat(2).indexOf(R.item) : -1, gap: R ? R.gap : 0, done: R ? R.done : 0, total: R ? R.total : 0 }),
  play(ok) {
    if (R.item.data) return stage.auto(ok);
    const g = R.item.gaps[R.gap];
    return stage.key(ok ? g.letter : g.options.find(o => o !== g.letter));
  }
};
drawMap();
})();
