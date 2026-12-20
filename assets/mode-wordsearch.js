/* Режим «Филворд»: старая типография, наборная касса с буквами. Вверху предложение и вопрос,
   в кассе спрятаны верное слово и одна-три обманки. Ученик проводит пальцем по буквам
   (или нажимает первую и последнюю), буквы улетают в строку, печатный станок делает оттиск.
   Данные: k вид (rep, ant, gap, def, text), t текст со {словом}, q вопрос, a ответ, x обманки, h подсказка. */
(() => {
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const COLS = 8, DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const count = n => `${n} ${n % 10 === 1 && n !== 11 ? 'буква' : n % 10 > 1 && n % 10 < 5 && (n < 12 || n > 14) ? 'буквы' : 'букв'}`;
/* чем заполняем пустые клетки: на лёгком больше редких согласных, дальше буквы почти как в обычном тексте */
const FILL = ['бвгджзкмпфцчшщхфцчшщгжбыэюу', 'бвгджзклмнпрстфхцчшщаеиоуыэюя', 'аоеинтсрвлкмдпуяыгзбчйхжшюцщф'];
/* корни, которые не должны сложиться из случайных букв; записаны со сдвигом на одну букву, чтобы не читались в коде */
const STOP = 'цфк цфж цфа цфй рйие жвб жвф жвй жвм вмае вма тфлб тфлй нфеб нфей зпр тсб дпго дбго цжс тжлт тйтэл щмяц шнп ежвйм фспе дойе рпрб ржсео ефсб мпц джк ржей обсл бофт усбц шмжо рпч дбе'.split(' ').map(w => [...w].map(c => c === 'а' ? 'я' : String.fromCharCode(c.charCodeAt(0) - 1)).join(''));

/* все места, где слово читается по прямой или уголком */
function places(grid, rows, word) {
  const out = [], at = (x, y) => x < 0 || y < 0 || x >= COLS || y >= rows ? '' : grid[y * COLS + x];
  const go = (x, y, i, d, turned, path) => {
    if (at(x, y) !== word[i]) return;
    path = [...path, y * COLS + x];
    if (i === word.length - 1) { out.push(path); return; }
    go(x + DIR[d][0], y + DIR[d][1], i + 1, d, turned, path);
    if (!turned && i) [(d + 1) % 4, (d + 3) % 4].forEach(n => go(x + DIR[n][0], y + DIR[n][1], i + 1, n, true, path));
  };
  for (let y = 0; y < rows; y++) for (let x = 0; x < COLS; x++) if (at(x, y) === word[0]) (word.length > 1 ? [0, 1, 2, 3] : [0]).forEach(d => go(x, y, 0, d, false, []));
  return out;
}
/* собрать сетку: слова не пересекаются, каждое читается ровно в одном месте */
function build(d, rows, level) {
  const words = [d.a, ...d.x].sort((a, b) => b.length - a.length), fits = (x, y) => x >= 0 && y >= 0 && x < COLS && y < rows;
  for (let round = 0; round < 260; round++) {
    const grid = Array(COLS * rows).fill(''), at = {};
    const ok = words.every(w => {
      for (let t = 0; t < 90; t++) {
        const n = w.length, a = Math.random() < .55 ? 0 : 1, long = n > (a ? rows : COLS), bend = long || (level > 0 && n > 4 && Math.random() < (level > 1 ? .6 : .4));
        const b = a ? 0 : level > 1 && Math.random() < .35 ? 3 : 1, cut = bend ? 2 + (Math.random() * (n - 3) | 0) : n;
        let x = Math.random() * COLS | 0, y = Math.random() * rows | 0; const path = [];
        for (let i = 0; i < n; i++) { if (i) { const s = DIR[i < cut ? a : b]; x += s[0]; y += s[1]; } if (!fits(x, y) || grid[y * COLS + x]) break; path.push(y * COLS + x); }
        if (path.length === n) { path.forEach((c, i) => { grid[c] = w[i]; }); at[w] = path; return true; }
      }
      return false;
    });
    if (!ok) continue;
    const empty = grid.map((v, i) => v ? -1 : i).filter(i => i >= 0), own = words.map(w => new Set(at[w]));
    for (let t = 0; t < 14; t++) {
      empty.forEach(i => { grid[i] = FILL[level][Math.random() * FILL[level].length | 0]; });
      const single = words.every(w => new Set(places(grid, rows, w).map(p => [...p].sort((a, b) => a - b).join())).size === 1);
      if (single && !STOP.some(s => places(grid, rows, s).some(p => !own.some(o => p.every(c => o.has(c)))))) return { grid, at };
    }
  }
  return null;
}

window.MODE = {
  help: 'Проведи пальцем по буквам слова',
  mapHint: 'Выбери наборную кассу и ищи слова',
  dom: true,
  icon(done) {
    const tile = (x, y, ch, on, col) => `<rect x="${x}" y="${y}" width="24" height="24" rx="5" fill="${on ? col : '#FFF6E9'}" stroke="${on ? '#7C1631' : '#D9B79B'}" stroke-width="1.500"/><text x="${x + 12}" y="${y + 18}" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="17" fill="${on ? '#fff' : '#B08A70'}">${ch}</text>`;
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="112" rx="42" ry="4.500" fill="#F3DCD2"/><rect x="12" y="13" width="94" height="94" rx="12" fill="#A9785A"/><rect x="18" y="19" width="82" height="82" rx="8" fill="#8A5B3F"/>${[...'БУКВЫСЛОВ'].map((ch, i) => tile(20.5 + i % 3 * 26.500, 21.500 + (i / 3 | 0) * 26.500, ch, done[i / 3 | 0], ['#A3203F', '#E9A23B', '#6B2A55'][i / 3 | 0])).join('')}</svg>`;
  },
  prompt(d) {
    const t = esc(d.t).replace(/\{\}/, '<b class="ws-hole"></b>').replace(/\{(.+?)\}/, '<b class="ws-mark">$1</b>');
    return `<span class="ws-t">${d.k === 'def' ? `«${t}»` : t}</span><span class="ws-q">${esc(d.q)}</span>`;
  },
  solution(d) {
    const a = `<em>${esc(d.a)}</em>`, t = esc(d.t);
    if (d.k === 'def') return `${a} — ${t[0].toLowerCase() + t.slice(1)}`;
    if (d.k === 'ant') return `${t.match(/\{(.+?)\}/)[1].toLowerCase()} — ${a}`;
    if (d.k === 'text') { const i = t.toLowerCase().search(new RegExp(`(?<![а-яё])${d.a}(?![а-яё])`)); return t.slice(0, i) + `<em>${t.slice(i, i + d.a.length)}</em>` + t.slice(i + d.a.length); }
    const up = /^\{/.test(d.t) ? a.replace(/>(.)/, (m, c) => '>' + c.toUpperCase()) : a;
    return t.replace(/\{.*?\}/, up);
  },
  check(d) {
    const all = [d.a, ...d.x], len = all.join('').length;
    if (!d.h || !d.q || !d.t) return 'нет вопроса, текста или подсказки';
    const bad = all.find(w => !/^[а-яё]{3,12}$/.test(w)); if (bad !== undefined) return 'слово не подходит для сетки: ' + bad;
    if (!d.x.length || d.x.length > 3 || new Set(all).size !== all.length) return 'обманок должно быть от одной до трёх: ' + d.a;
    if (d.x.some(w => w.includes(d.a) || d.a.includes(w))) return 'одно слово внутри другого: ' + d.a;
    if ('rep ant'.includes(d.k) && !/\{.+\}/.test(d.t) || d.k === 'gap' && !/\{\}/.test(d.t)) return 'нет выделенного места: ' + d.t;
    if (d.k === 'text' && all.some(w => !new RegExp(`(?<![а-яё])${w}(?![а-яё])`, 'i').test(d.t))) return 'слова нет в тексте: ' + d.t;
    if (d.t.length + d.q.length > 150) return 'слишком длинно: ' + d.t;
    if (len > 34 || !build(d, 6, 1)) return 'слова не помещаются в сетку: ' + all.join(' ');
    return null;
  },
  css: `
  #word .ws-t{display:block}
  #word .ws-q{display:block;font-size:16px;font-weight:700;color:var(--soft);line-height:1.25;margin-top:5px}
  .ws-mark{font-weight:900;color:var(--wine);text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:3px}
  .ws-mark.new{color:var(--leaf-dark);text-decoration:none;display:inline-block;animation:wsPop .45s var(--ease)}
  .ws-hole{display:inline-block;min-width:3.2em;height:1.1em;border-bottom:3px solid var(--wine);vertical-align:-.12em}
  .ws-hole.new{min-width:0;height:auto;vertical-align:baseline;border:0;color:var(--leaf-dark);animation:wsPop .45s var(--ease)}
  @keyframes wsPop{from{transform:scale(.4);opacity:0}}
  .ws{position:relative;min-height:100%;display:flex;flex-direction:column;align-items:center;padding:8px 0 84px}
  .ws-out{display:flex;gap:3px;margin:0 auto 9px;height:38px}
  .ws-out i{font-style:normal;width:var(--b,32px);height:38px;border-radius:8px;background:#fff;box-shadow:inset 0 0 0 2px #E3B9AD;display:grid;place-items:center;font-weight:900;font-size:21px;color:#fff;text-transform:uppercase;transition:background .2s,box-shadow .2s}
  .ws-out i.in{background:var(--wine);box-shadow:none}
  .ws-out.no i{background:#F6E4DE}.ws-out.no i.in{background:#E9A23B;color:#431322}
  .ws-box{position:relative;padding:6px;border-radius:14px;background:#A9785A;box-shadow:inset 0 0 0 2px #8A5B3F,0 8px 20px rgba(94,56,36,.26);touch-action:none;user-select:none;-webkit-user-select:none;animation:wsIn .4s var(--ease)}
  @keyframes wsIn{from{transform:translateY(20px);opacity:0}}
  .ws-grid{position:relative;display:grid;grid-template-columns:repeat(${COLS},var(--c));grid-auto-rows:var(--c);background:#8A5B3F;border-radius:9px;overflow:hidden}
  .ws-grid u{text-decoration:none;display:grid;place-items:center;margin:1.500px;border-radius:7px;background:linear-gradient(#FFFBF3,#F7E7D2);box-shadow:inset 0 -2px 0 #E3C9A8;font-weight:800;font-size:calc(var(--c)*.5);line-height:1;text-transform:uppercase;transition:background .12s,color .12s,transform .12s}
  .ws-grid u.on{background:#F3B7B4;box-shadow:inset 0 -2px 0 #D98A86;color:#7C1631}
  .ws-grid u.from{background:#A3203F;color:#fff;box-shadow:none}
  .ws-grid u.good{background:#86A570;box-shadow:inset 0 -2px 0 #5F7F4C;color:#fff}
  .ws-grid u.bad{background:#CDB3AE;box-shadow:none;color:#6F4A50}
  .ws-grid u.need{background:#E9A23B;box-shadow:inset 0 -2px 0 #C98F2B;color:#431322}
  .ws-grid u.hint{animation:wsHint .8s 3}
  @keyframes wsHint{50%{background:#FBD9B0;transform:scale(1.12)}}
  .ws-grid.shake{animation:wsShake .3s}
  @keyframes wsShake{25%{transform:translateX(-5px)}70%{transform:translateX(5px)}}
  .ws-grid svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .ws-grid polyline{fill:none;stroke:rgba(163,32,63,.3);stroke-width:calc(var(--c)*.62);stroke-linecap:round;stroke-linejoin:round}
  .ws-ink{position:absolute;left:14px;right:14px;bottom:-5px;height:5px;border-radius:3px;background:#E9C6BD;overflow:hidden}
  .ws-ink b{display:block;height:100%;background:#6B2A55;transform-origin:left}
  .ws-tip{position:absolute;left:104px;right:14px;bottom:14px;min-height:54px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:16px;font-weight:700;line-height:1.25;pointer-events:none}
  .ws-tip span{background:rgba(255,253,248,.96);border-radius:14px;padding:7px 13px;box-shadow:0 2px 8px rgba(94,56,36,.12)}
  .ws-tip span:empty{display:none}
  .ws-tip.ok{left:12px;right:12px;bottom:auto;top:58%;z-index:4}
  .ws-tip.ok span{background:#EAF2DF;box-shadow:0 8px 24px rgba(67,19,34,.24);max-width:420px;font-size:17px;padding:13px 18px;animation:wsPop .35s var(--ease)}
  .ws-fly{position:fixed;left:0;top:0;z-index:9;font-weight:900;font-size:22px;color:var(--wine);text-transform:uppercase;pointer-events:none}
  @media(min-width:700px){.ws-tip{left:50%;right:auto;transform:translateX(-50%);width:440px;bottom:16px}.ws-tip.ok{left:50%;right:auto}.ws-out{height:44px}.ws-out i{height:44px;font-size:24px}#word .ws-q{font-size:19px}}
  @media(max-height:640px){.ws{padding-top:3px;padding-bottom:72px}.ws-out{height:32px;margin-bottom:6px}.ws-out i{height:32px;font-size:18px}.ws-tip{bottom:8px}}`,

  create(canvas, api) {
    const c = canvas.getContext('2d'), L = api.layer;
    const pic = n => { const i = new Image(); i.src = api.img(n); return i; };
    const P = { read: pic('read'), joy: pic('joy'), wave: pic('wave') };
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, q = null, S = null, rows = 6, cell = 42, path = [], from = -1, drag = false, cur = -1, state = '', timers = [], limit = 0, left = 0, idle = 0, sheets = [];
    const owl = { pose: 'read', hop: 0 }, press = { t: 1, word: '' };
    const later = (f, ms) => timers.push(setTimeout(f, ms));
    const $ = s => L.querySelector(s);

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      if (q && S) { fit(); line(); if (state === 'shown') fillMark(); }
    }
    function begin() { clear(); resize(); sheets = []; owl.pose = 'read'; press.t = 1; prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
    function clear() { timers.forEach(clearTimeout); timers = []; document.querySelectorAll('.ws-fly').forEach(e => e.remove()); L.innerHTML = ''; q = null; S = null; state = ''; }
    function stop() { cancelAnimationFrame(raf); clear(); }

    function fit() {                                               // клетка не меньше 40px
      cell = Math.max(40, Math.min(W < 700 ? 50 : 54, Math.floor((W - 22) / COLS), Math.floor((L.clientHeight - (H < 640 ? 125 : 150)) / rows)));
      $('.ws').style.setProperty('--c', cell + 'px');
      const n = q.data.a.length; $('.ws').style.setProperty('--b', Math.min(W < 700 ? 34 : 40, Math.floor((W - 24) / n) - 3) + 'px');
    }
    function ask(n) {
      timers.forEach(clearTimeout); timers = []; q = n; state = 'play'; owl.pose = 'read'; path = []; from = -1; cur = -1; idle = 0; drag = false;
      const room = H - (api.top() - canvas.getBoundingClientRect().top) - (H < 640 ? 125 : 150);
      rows = Math.max(6, Math.min(8, Math.floor(room / (W < 700 ? 43 : 50))));
      limit = n.level === 2 && !api.calm ? 75 + (n.data.t.length + n.data.q.length) / 6 : 0; left = limit;
      L.innerHTML = `<div class="ws"><div class="ws-out" aria-label="${count(n.data.a.length)}">${'<i></i>'.repeat(n.data.a.length)}</div><div class="ws-box"><div class="ws-grid"></div>${limit ? '<div class="ws-ink"><b></b></div>' : ''}</div><p class="ws-tip" aria-live="polite"><span></span></p></div>`;
      L.scrollTop = 0; deal(); fit();
      const b = $('.ws-box'); b.addEventListener('pointerdown', down); b.addEventListener('pointermove', move); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', () => { drag = false; wipe(); });
      tip(n.index ? `В слове ${count(n.data.a.length)}` : `В слове ${count(n.data.a.length)}. Можно нажать первую и последнюю`);
    }
    function deal() {                                              // разложить буквы по кассе
      S = build(q.data, rows, q.level) || build(q.data, rows, 0) || build(q.data, 8, 0);
      rows = S.grid.length / COLS;
      $('.ws-grid').innerHTML = S.grid.map(x => `<u>${x}</u>`).join('') + '<svg aria-hidden="true"><polyline/></svg>';
    }
    function tip(t, cls) { const p = $('.ws-tip'); if (p) { p.className = 'ws-tip ' + (cls || ''); p.firstChild.textContent = t; } }
    const tiles = () => $('.ws-grid').children;
    const busy = () => state !== 'play' || api.isBusy();

    /* ---------- выбор букв ---------- */
    function at(e, strict) {
      const r = $('.ws-grid').getBoundingClientRect(), x = (e.clientX - r.left) / cell, y = (e.clientY - r.top) / cell, cx = Math.floor(x), cy = Math.floor(y);
      if (cx < 0 || cy < 0 || cx >= COLS || cy >= rows) return -1;
      if (strict && Math.max(Math.abs(x - cx - .5), Math.abs(y - cy - .5)) > .43) return -1;      // у самого края клетки не спешим
      return cy * COLS + cx;
    }
    function down(e) {
      if (busy()) return;
      const k = at(e); if (k < 0) return;
      e.preventDefault(); try { $('.ws-box').setPointerCapture(e.pointerId); } catch (x) {}
      idle = 0; drag = true; path = [k]; line();
    }
    function move(e) {
      if (!drag || busy()) return;
      const k = at(e, true); if (k < 0 || k === path.at(-1)) return;
      const was = path.indexOf(k);
      if (was >= 0) path.length = was + 1;                         // палец вернулся назад
      else { const add = route(path.at(-1), k); if (add) path.push(...add.slice(1)); }
      if (from >= 0 && path.length > 1) from = -1;
      line();
    }
    function up() {
      if (!drag) return; drag = false; if (busy()) return;
      if (path.length > 1) { judge(); return; }
      tap(path[0]);
    }
    function tap(k) {
      if (from < 0 || from === k) { from = from === k ? -1 : k; path = from < 0 ? [] : [k]; line(); if (from >= 0) tip('Теперь нажми последнюю букву'); return; }
      path = [from]; const add = route(from, k, true); from = -1; if (add) path = add; line(); judge();
    }
    /* дорожка между клетками: по прямой или уголком; из двух уголков берём тот, где читается слово */
    function route(a, b, whole) {
      const ax = a % COLS, ay = a / COLS | 0, bx = b % COLS, by = b / COLS | 0, seg = (x0, y0, x1, y1) => { const r = [], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) r.push((y0 + (n ? (y1 - y0) / n * i : 0)) * COLS + x0 + (n ? (x1 - x0) / n * i : 0)); return r; };
      const ways = ax === bx || ay === by ? [seg(ax, ay, bx, by)] : [[...seg(ax, ay, bx, ay), ...seg(bx, ay, bx, by).slice(1)], [...seg(ax, ay, ax, by), ...seg(ax, by, bx, by).slice(1)]];
      const read = p => p.map(i => S.grid[i]).join(''), known = [q.data.a, ...q.data.x], head = whole ? '' : read(path.slice(0, -1));
      const free = ways.filter(w => whole || !w.slice(1).some(i => path.includes(i)));
      return free.find(w => { const s = head + read(w), r = [...s].reverse().join(''); return whole ? known.includes(s) || known.includes(r) : known.some(x => x.startsWith(s) || x.endsWith(r)); }) || free[0];
    }
    function line() {
      [...tiles()].forEach((u, i) => { if (u.tagName === 'U') { u.classList.toggle('on', path.includes(i)); u.classList.toggle('from', i === from); u.style.outline = i === cur ? '3px solid #A3203F' : ''; } });
      const p = $('.ws-grid polyline'); if (p) p.setAttribute('points', path.length > 1 ? path.map(i => `${(i % COLS + .5) * cell},${((i / COLS | 0) + .5) * cell}`).join(' ') : '');
    }
    function wipe() { path = []; from = -1; if (S) line(); }
    const paint = (p, cls) => p.forEach(i => tiles()[i].classList.add(cls));

    function judge() {
      const d = q.data, s = path.map(i => S.grid[i]).join(''), r = [...s].reverse().join(''), hit = [d.a, ...d.x].find(w => w === s || w === r);
      idle = 0;
      if (!hit) {                                                  // просто не слово: без штрафа
        const g = $('.ws-grid'); g.classList.remove('shake'); void g.offsetWidth; g.classList.add('shake');
        tip(`Здесь слово не спрятано. Ищи: ${count(d.a.length)}`); later(() => { if (!drag && state === 'play') wipe(); }, 260); return;
      }
      state = 'shown'; const ok = hit === d.a, spot = S.at[hit]; path = []; line(); api.mark(ok); tip('');
      if (ok) { paint(spot, 'good'); owl.pose = 'joy'; owl.hop = 1; send(spot, d.a, false); later(() => { fillMark(); stamp(d.a); }, 750); later(() => { const t = Math.max(1500, d.h.length * 27); tip(d.h, 'ok'); api.done(t); api.note(''); }, 1150); }
      else { paint(spot, 'bad'); owl.pose = 'wave'; later(() => { paint(S.at[d.a], 'need'); send(S.at[d.a], d.a, true); }, 650); later(() => api.done(), 2100); }
    }
    function send(spot, word, missed) {                            // буквы улетают из кассы в строку
      const out = $('.ws-out'), box = out.children; out.classList.toggle('no', missed);
      spot.forEach((k, i) => {
        const put = () => { if (box[i]) { box[i].textContent = word[i]; box[i].classList.add('in'); } };
        if (api.calm) { put(); return; }
        const a = tiles()[k].getBoundingClientRect(), b = box[i].getBoundingClientRect(), f = document.createElement('div'), go = (r, s) => `translate(${r.left + r.width / 2 - 8}px,${r.top + r.height / 2 - 15}px) scale(${s})`;
        f.className = 'ws-fly'; f.textContent = word[i]; document.body.append(f);
        f.animate([{ transform: go(a, 1) }, { transform: go(a, 1.5), offset: .3 }, { transform: go(b, 1) }], { duration: 430, delay: i * 35, easing: 'ease-in-out', fill: 'backwards' }).onfinish = () => { f.remove(); put(); };
      });
    }
    function fillMark() {                                          // найденное слово встаёт в предложение
      const d = q.data, m = document.querySelector('#word .ws-mark, #word .ws-hole'); if (!m || owl.pose !== 'joy' || d.k === 'ant') return;
      m.textContent = /^\{/.test(d.t) ? d.a[0].toUpperCase() + d.a.slice(1) : d.a; m.classList.add('new');
    }
    function stamp(w) { press.t = 0; press.word = w; }
    function spill() {                                             // краска высохла: буквы перемешались, без штрафа
      drag = false; wipe(); deal(); fit(); left = limit; idle = 0; tip('Краска высохла. Буквы перемешались, ищи то же слово');
    }

    function key(k) {
      if (state !== 'play') return false;
      const step = { arrowright: 1, arrowleft: -1, arrowdown: COLS, arrowup: -COLS }[k];
      if (step) { const n = cur < 0 ? 0 : cur + step; if (n >= 0 && n < S.grid.length && (Math.abs(step) > 1 || cur < 0 || (n / COLS | 0) === (cur / COLS | 0))) cur = n; line(); }
      else if ((k === ' ' || k === 'enter') && cur >= 0) tap(cur);
      else return false;
      return true;
    }
    function auto(ok) { path = S.at[ok ? q.data.a : q.data.x[0]].slice(); line(); later(judge, 420); }

    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
      if (state === 'play' && !document.hidden) {
        idle += dt;
        if (q.level < 2 && idle > (q.level ? 40 : 20)) { idle = 0; [q.data.a, ...q.data.x].forEach(w => { const u = tiles()[S.at[w][0]]; u.classList.remove('hint'); void u.offsetWidth; u.classList.add('hint'); }); tip('Мигнули первые буквы спрятанных слов'); }
        if (limit) { left -= dt; const b = $('.ws-ink b'); if (b) b.style.transform = `scaleX(${Math.max(0, left / limit)})`; if (left <= 0) spill(); }
      }
      owl.hop = Math.max(0, owl.hop - dt * 1.1);
      if (press.t < 1) { const was = press.t; press.t = Math.min(1, press.t + dt / 1.5); if (was < .999 && press.t === 1) sheets.push(press.word); }
      draw(); raf = requestAnimationFrame(tick);
    }

    /* ---------- рисование ---------- */
    function rr(x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    const floor = () => H - 30;
    function draw() {
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#FDF8EF'); g.addColorStop(.75, '#FBEADF'); g.addColorStop(1, '#F6DACB');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      const top = api.top() - canvas.getBoundingClientRect().top;
      if (W >= 900) { shelf(W * .5 - 560, top + 50, 250); shelf(W * .5 - 560, top + 170, 250); rope(top); }
      else { c.strokeStyle = 'rgba(217,169,143,.3)'; c.lineWidth = 2; for (let y = top + 20; y < floor(); y += 34) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } }
      c.fillStyle = '#C98F72'; c.fillRect(0, floor() - 4, W, 60); c.fillStyle = '#D9A98F'; c.fillRect(0, floor() - 4, W, 7);
      const big = W >= 900, s = big ? 1.65 : H < 640 ? .62 : .74;
      machine(big ? W / 2 + 400 : W - 48, floor(), s);
      owlet(big);
    }
    function shelf(x, y, w) {                                      // полка с кассами и банками краски
      c.fillStyle = '#D9A98F'; rr(x, y, w, 9, 4); c.fill();
      ['#A3203F', '#E9A23B', '#86A570', '#6B2A55'].forEach((k, i) => { const xx = x + 20 + i * 34; c.fillStyle = '#FFF6EC'; rr(xx, y - 34, 26, 34, 5); c.fill(); c.fillStyle = k; c.fillRect(xx, y - 24, 26, 14); c.fillStyle = '#C49A78'; rr(xx - 1, y - 38, 28, 7, 3); c.fill(); });
      [0, 1, 2].forEach(i => { c.fillStyle = ['#C49A78', '#B98667', '#A9785A'][i]; rr(x + 162, y - 13 - i * 13, 76, 12, 3); c.fill(); c.fillStyle = '#8A5B3F'; c.beginPath(); c.arc(x + 200, y - 7 - i * 13, 2.400, 0, 7); c.fill(); });
    }
    function sheet(x, y, w, h, a, text) {
      c.save(); c.translate(x, y); c.rotate(a); c.shadowColor = 'rgba(94,56,36,.2)'; c.shadowBlur = 8; c.shadowOffsetY = 3; c.fillStyle = '#FFFDF8'; c.fillRect(-w / 2, 0, w, h); c.shadowColor = 'transparent';
      if (text) { c.fillStyle = '#7C1631'; c.textAlign = 'center'; let f = h * .3; c.font = `900 ${f}px Nunito, sans-serif`; f = Math.min(f, f * (w - 12) / c.measureText(text).width); c.font = `900 ${f}px Nunito, sans-serif`; c.fillText(text, 0, h * .46); c.fillStyle = '#EBD3CC'; c.fillRect(-w * .34, h * .62, w * .68, 3); c.fillRect(-w * .34, h * .76, w * .46, 3); }
      c.restore();
    }
    function rope(top) {                                           // на верёвке сохнут оттиски найденных слов
      const x0 = W / 2 + 250, x1 = Math.min(W - 20, W / 2 + 590), y = top + 18;
      c.strokeStyle = '#B98D7A'; c.lineWidth = 2.500; [0, 1].forEach(r => { const yy = y + r * 92; c.beginPath(); c.moveTo(x0, yy); c.quadraticCurveTo((x0 + x1) / 2, yy + 22, x1, yy); c.stroke(); });
      const last = sheets.slice(-6);
      last.forEach((w, i) => { const r = i / 3 | 0, t = (i % 3 + .5) / 3, x = x0 + (x1 - x0) * t, yy = y + r * 92 + 44 * t * (1 - t); sheet(x, yy, 98, 62, api.calm ? 0 : Math.sin(time * 1.2 + i) * .03, w); c.fillStyle = '#E9A23B'; rr(x - 4, yy - 6, 8, 15, 3); c.fill(); });
    }
    function machine(x, y, s) {                                    // печатный станок
      const t = press.t, down = t < .3 ? Math.sin(t / .3 * Math.PI) : 0, out = Math.max(0, Math.min(1, (t - .3) / .35)), gone = Math.max(0, (t - .75) / .25);
      const n = Math.min(8, sheets.length);
      c.save(); c.translate(x, y); c.scale(s, s);
      for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#F7E7D2' : '#FFFDF8'; c.fillRect(-44, -6 - i * 3.500, 30, 3.500); }
      c.fillStyle = '#6B2A55'; rr(-42, -16, 84, 14, 4); c.fill(); c.fillStyle = '#7C1631'; [-36, 26].forEach(k => { rr(k, -104, 10, 92, 4); c.fill(); }); rr(-42, -112, 84, 14, 6); c.fill();
      c.fillStyle = '#E9A23B'; c.fillRect(-4, -100, 8, 30 + down * 20); c.save(); c.translate(0, -118); c.rotate(api.calm ? 0 : down * 1.4); c.fillStyle = '#A3203F'; rr(-30, -4, 60, 8, 4); c.fill(); c.beginPath(); c.arc(-30, 0, 7, 0, 7); c.arc(30, 0, 7, 0, 7); c.fill(); c.restore();
      c.fillStyle = '#A3203F'; rr(-24, -72 + down * 24, 48, 15, 4); c.fill();
      c.fillStyle = '#C49A78'; rr(-30, -32, 60, 16, 3); c.fill(); c.fillStyle = '#FFFDF8'; c.fillRect(-24, -36, 48, 5);
      c.restore();
      if (t < 1 && t > .3) { c.save(); c.globalAlpha = 1 - gone; sheet(x - (70 + 20 * out) * s * out, y - (44 + 78 * out) * s, 130 * Math.min(1, s), 62 * Math.min(1, s * 1.1), -.06, press.word); c.restore(); }
    }
    function owlet(big) {
      const p = P[owl.pose]; if (!p.width) return;
      const h = big ? 190 : H < 640 ? 76 : 88, w = h * p.width / p.height, x = big ? W / 2 - 430 : 54, y = floor() + (big ? 6 : 14), b = api.calm ? 0 : Math.sin(time * 2.2) * .012, jump = api.calm ? 0 : Math.abs(Math.sin((1 - owl.hop) * Math.PI * 2)) * owl.hop * 22;
      c.fillStyle = 'rgba(67,19,34,.13)'; c.beginPath(); c.ellipse(x, y, w * .42, 5, 0, 0, 7); c.fill();
      c.save(); c.translate(x, y - jump); c.scale(1 - b, 1 + b); c.drawImage(p, -w / 2, -h, w, h); c.restore();
    }
    return { begin, ask, stop, key, resize, auto };
  }
};
})();
