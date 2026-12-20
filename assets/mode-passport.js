/* Режим «Паспортный контроль»: предложение — пассажир, в паспорте его характеристики, на каждую нужен штамп */
(() => {
'use strict';
/* «+текст» верная характеристика, «-текст|как на самом деле» неверная */
const read = s => { const [text, fix] = s.slice(1).split('|'); return { ok: s[0] === '+', text, fix: fix || '' }; };
const mark = ok => `<svg class="pp-mark ${ok ? 'yes' : 'no'}" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" stroke-width="3.5"/><circle cx="24" cy="24" r="15.500" fill="none" stroke="currentColor" stroke-width="1.200" stroke-dasharray="3 2"/><path d="${ok ? 'M16 25l6 6 11-13' : 'M17 17l14 14M31 17L17 31'}" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const TOOL = '<svg class="pp-tool" viewBox="0 0 70 80" aria-hidden="true"><path d="M27 34c0-8-9-12-9-21C18 5 26 2 35 2s17 3 17 11c0 9-9 13-9 21v12H27z" fill="#A3203F"/><path d="M26 10c2-4 6-5 10-5" fill="none" stroke="#F3B7B4" stroke-width="4" stroke-linecap="round"/><path d="M11 46h48c4 0 6 3 6 7v9H5v-9c0-4 2-7 6-7z" fill="#E9A23B"/><path d="M5 60h60v8H5z" fill="#431322"/></svg>';
const CAP = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90" width="320" height="180"><path d="M18 40C22 14 52 6 80 6s58 8 62 34c-6 10-14 14-24 17H42C32 54 24 50 18 40z" fill="#4F7040"/><path d="M18 40c30-10 94-10 124 0" fill="none" stroke="#3A5530" stroke-width="3"/><path d="M38 52h84v16H38z" fill="#7C1631"/><path d="M32 70c14-9 82-9 96 0 2 8-8 14-48 14s-50-6-48-14z" fill="#431322"/><path d="M44 72c16-5 56-5 72 0" fill="none" stroke="#8A5B6B" stroke-width="3" stroke-linecap="round"/><path d="M80 22l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z" fill="#E9A23B"/></svg>';
const HATS = { think: [39, 15, 66, -15], joy: [54, 12, 48, 2], read: [53, 12, 64, -2], wave: [53, 12, 58, 6] };

window.MODE = {
  help: 'Проверь запись и поставь штамп',
  mapHint: 'Выбери рейс и открывай паспорта',
  dom: true,
  icon(done) {
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="111" rx="40" ry="5" fill="#F3DCD2"/><path d="M26 14h62c5 0 8 3 8 8v74c0 5-3 8-8 8H26z" fill="#7C1631"/><path d="M20 10h60c5 0 8 3 8 8v76c0 5-3 8-8 8H20z" fill="#A3203F"/><path d="M20 10h7v92h-7z" fill="#7C1631"/><circle cx="58" cy="38" r="16" fill="none" stroke="#F3CF8E" stroke-width="3"/><path d="M49 32l5 3h8l5-3v10c0 6-4 9-9 9s-9-3-9-9z" fill="#F3CF8E"/><path d="M40 63h36" stroke="#F3CF8E" stroke-width="4" stroke-linecap="round"/>${[0, 1, 2].map(i => `<circle cx="${38 + i * 20}" cy="83" r="8" fill="${done[i] ? '#FFFDF6' : '#8E1B37'}" stroke="${done[i] ? '#86A570' : '#C55B70'}" stroke-width="3"/>${done[i] ? `<path d="M${34 + i * 20} 83l3 3 5-6" fill="none" stroke="#4F7040" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>` : ''}`).join('')}</svg>`;
  },
  prompt: d => `<span class="pp-t">${d.t}</span>`,
  solution: d => `${d.t}${d.c.map(read).map(x => ` <span class="pp-r">${x.ok ? x.text : `<em>${x.fix}</em>`}</span>`).join('')}`,
  check(d) {
    if (!/[.!?…]$/.test(d.t)) return 'нет точки';
    if (!d.c || !d.c.length || d.c.length > 4) return 'число характеристик';
    for (const s of d.c) {
      const x = read(s);
      if (!/^[+-]/.test(s) || !/^[А-ЯЁ«]/.test(x.text) || !/[.!?]$/.test(x.text)) return 'запись: ' + s;
      if (x.ok === !!x.fix) return 'исправление: ' + s;
      if (x.fix && (!/^[А-ЯЁ«]/.test(x.fix) || !/[.!?]$/.test(x.fix))) return 'вид исправления: ' + s;
    }
    return new Set(d.c).size < d.c.length ? 'повтор записи' : null;
  },
  css: `
@media(max-width:480px){.map-head{gap:12px}.map-head h1{font-size:7.3vw}.head-owl{width:88px}}
.pp-r{display:block;position:relative;font-size:16px;line-height:1.3;font-weight:700;padding-left:16px;margin-top:5px;text-align:left}
.pp-r::before{content:"";position:absolute;left:2px;top:.5em;width:7px;height:7px;border-radius:50%;background:#E9A23B}
.right .pp-r em,.errs .pp-r em{text-decoration:none;font-weight:800}
.pp{position:relative;min-height:100%;display:flex;flex-direction:column;align-items:center;gap:8px;padding:0 0 calc(6px + env(safe-area-inset-bottom));transition:padding .25s}
.pp-scene{flex:1 1 112px;min-height:92px;max-height:300px;width:100%}
.pp-doc{position:relative;width:min(720px,calc(100% - 16px));flex:none;margin-top:12px;padding:9px 8px 8px 16px;border-radius:8px 18px 18px 8px;background:#FFFBEF radial-gradient(circle at 78% 55%,transparent 0 46px,rgba(233,162,59,.13) 47px 50px,transparent 51px 62px,rgba(163,32,63,.08) 63px 65px,transparent 66px);box-shadow:inset 8px 0 0 #A3203F,inset 0 0 0 2px #E7C9A5,0 8px 18px rgba(67,19,34,.3)}
.pp-head{display:flex;justify-content:space-between;font-size:16px;line-height:1.2;font-weight:800;color:#A3203F;padding:0 6px 5px 2px}
.pp-row{position:relative;display:flex;align-items:center;gap:8px;min-height:46px;padding:5px 2px 5px 8px;border-radius:12px;border-top:2px dotted #E7C9A5;font-size:16px;line-height:1.22;font-weight:700;color:#7A4A57;transition:background .2s,color .2s}
.pp-row>span{flex:1;min-width:0}
.pp-row>i{flex:none;width:44px;height:44px;display:block;border-radius:50%;box-shadow:inset 0 0 0 2px #EBD3BE}
.pp-row.now{background:#FBE6DF;color:#431322;border-color:transparent}
.pp-row.now>i{box-shadow:inset 0 0 0 3px #A3203F}
.pp-row.set{color:#431322}
.pp-row.set>i{box-shadow:none}
.pp-row b{display:block;font-weight:800;color:#3F5E31}
.pp-row small{display:block;font-size:14px;line-height:1.1;color:#7A4A57}
.pp-row.bad{background:#F8DAD3}
.pp-mark{width:46px;height:46px;margin:-1px;display:block;transform:rotate(-9deg)}
.pp-mark.yes{color:#4F7040}.pp-mark.no{color:#A3203F}
.pp-mark.smear{transform:rotate(-9deg) skewX(-24deg) scaleX(1.250);filter:blur(1.600px);opacity:.6}
.pp-acts{position:sticky;bottom:0;display:flex;gap:10px;width:min(560px,calc(100% - 16px));flex:none;margin:4px 0 3px}
.pp-btn{flex:1;min-height:54px;display:flex;align-items:center;justify-content:center;gap:8px;padding:5px 12px;border-radius:17px;background:#FFFDF6;font-size:18px;font-weight:900;transition:transform .12s}
.pp-btn .pp-mark{width:36px;height:36px;margin:0}
.pp-btn:first-child{color:#3F5E31;box-shadow:inset 0 0 0 3px #4F7040,0 4px 0 #3A5530}
.pp-btn:last-child{color:#7C1631;box-shadow:inset 0 0 0 3px #A3203F,0 4px 0 #7C1631}
.pp-btn:active{transform:translateY(3px)}
.pp-tool{position:absolute;left:0;top:0;width:58px;height:66px;z-index:6;pointer-events:none;opacity:0;filter:drop-shadow(0 8px 6px rgba(67,19,34,.35))}
@media(max-height:700px){.pp-head{display:none}.pp{gap:5px}.pp-doc{margin-top:8px;padding-top:6px}.pp-scene{min-height:86px}}
@media(max-height:620px){.pp-scene{flex-basis:62px;min-height:62px}.pp-row{min-height:44px;padding-top:4px;padding-bottom:4px}}
@media(min-width:800px){.pp-t{font-size:.94em}.pp-scene{flex-basis:190px}.pp-doc{padding:14px 16px 14px 28px}.pp-head{font-size:18px;padding-bottom:8px}.pp-row{font-size:19px;min-height:56px;padding:6px 6px 6px 14px}.pp-btn{min-height:60px;font-size:21px}.pp-r{font-size:17px}}
@media(min-width:800px) and (max-height:760px){.pp-head{display:none}.pp-row{min-height:52px;font-size:18px}.pp-scene{flex-basis:150px;min-height:130px}}
@media(prefers-reduced-motion:reduce){.pp *{animation:none!important}}
`,

  create(canvas, api) {
    const c = canvas.getContext('2d'), layer = api.layer, rnd = (a, b) => a + Math.random() * (b - a);
    const pic = n => { const i = new Image(); i.src = api.img(n); return i; };
    const owl = { think: pic('think'), joy: pic('joy'), read: pic('read'), wave: pic('wave') };
    const cap = new Image(); cap.src = 'data:image/svg+xml,' + encodeURIComponent(CAP);
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, q = null, rows = [], at = 0, lock = true, root = null, timers = [];
    let folk = [], cur = null, pose = 'think', hop = 0, lamp = '', glow = 0, gate = 0, gateTo = 0, plane = false, ride = 0, rideTo = 0, rideV = 0, bits = [], floor = 0, sc = 1, seed = 0, high = -1;
    const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
    const later = (f, ms) => { const r = root; timers.push(setTimeout(() => { if (root && root === r) f(); }, api.calm ? Math.min(ms, 900) : ms)); };
    const box = el => { const r = el.getBoundingClientRect(), o = root.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }; };

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      if (root) { fit(); measure(); folk.forEach(p => { if (p.slot !== undefined) p.x = p.goal = slot(p.slot); }); }
    }
    function begin() {
      resize(); folk = []; cur = null; bits = []; lamp = ''; glow = 0; gate = gateTo = 0; pose = 'think'; time = 0; prev = 0; rideV = 0; plane = null; high = -1;
      ride = api.calm ? 0 : 1; rideTo = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    }
    function stop() { cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = []; layer.innerHTML = ''; root = null; q = null; lock = true; }

    /* ---------- размеры сцены ---------- */
    function measure() {
      const r = $('.pp-scene').getBoundingClientRect(), o = canvas.getBoundingClientRect();
      floor = r.bottom - o.top; sc = Math.max(.6, Math.min(1.9, r.height / 112, W / 316));
    }
    const X = u => W / 2 + u * sc, slot = i => X(-66 - i * 52), DOOR = 128;

    /* ---------- следующий пассажир ---------- */
    function ask(n) {
      timers.forEach(clearTimeout); timers = []; q = n; at = 0; lock = true; rows = n.data.c.map(read);
      if (plane === null) plane = TOPIC.stops.indexOf(n.stop) % 2 === 1;
      layer.innerHTML = `<div class="pp"><div class="pp-scene"></div><div class="pp-doc"><div class="pp-head"><span>Паспорт предложения</span><span>№ ${n.index + 1}</span></div>${rows.map(x => `<div class="pp-row"><span>${x.text}</span><i></i></div>`).join('')}</div><div class="pp-acts"><button type="button" class="pp-btn">${mark(true)}Верно</button><button type="button" class="pp-btn">${mark(false)}Неверно</button></div>${TOOL}</div>`;
      root = layer.firstElementChild; layer.scrollTop = 0; root.style.paddingTop = '0px'; measure();
      const [a, b] = $$('.pp-btn'); a.onclick = () => stampIt(true); b.onclick = () => stampIt(false);
      // прошлый пассажир с ошибкой уходит в конец очереди
      if (cur) { cur.slot = undefined; cur.goal = -60 * sc; cur.back = true; }
      let line = folk.filter(p => p.slot !== undefined).sort((p, r) => p.slot - r.slot);
      const want = W < 600 ? 3 : 3 + n.level;
      while (line.length < want) { const p = body(); p.x = api.calm ? slot(line.length) : Math.min(slot(line.length), -30 * sc) - line.length * 12; folk.push(p); line.push(p); }
      line.forEach((p, i) => { p.slot = i; p.goal = slot(i); });
      cur = line[0]; pose = 'think'; lamp = ''; gateTo = 0;
      now(); lock = false;
      if (!api.calm) { $('.pp-doc').animate([{ transform: 'translateY(-30px) rotate(-3deg) scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 340, easing: 'cubic-bezier(.2,1.200,.4,1)' }); }
    }
    function now() { $$('.pp-row').forEach((r, i) => r.classList.toggle('now', i === at)); const r = $$('.pp-row')[at]; if (r && layer.scrollHeight > layer.clientHeight + 4) { const b = r.getBoundingClientRect(), l = $('.pp-acts').getBoundingClientRect(); if (b.bottom > l.top - 4) layer.scrollBy({ top: b.bottom - l.top + 10, behavior: api.calm ? 'auto' : 'smooth' }); } }

    /* ---------- штамп ---------- */
    function press(i, yes, end) {
      const cell = $$('.pp-row')[i].querySelector('i'), t = $('.pp-tool');
      if (api.calm) { end(cell); return; }
      const a = box($$('.pp-btn')[yes ? 0 : 1]), z = box(cell), x = z.x + z.w / 2 - 29, y = z.y - 34;
      t.animate([{ transform: `translate(${a.x + a.w / 2 - 29}px,${a.y - 30}px) rotate(-12deg)`, opacity: 1 }, { transform: `translate(${x}px,${y - 34}px) rotate(8deg)`, opacity: 1, offset: .5 }, { transform: `translate(${x}px,${y}px)`, opacity: 1, offset: .68 }, { transform: `translate(${x}px,${y}px)`, opacity: 1, offset: .8 }, { transform: `translate(${x + 16}px,${y - 46}px) rotate(12deg)`, opacity: 0 }], { duration: 430, easing: 'ease-in-out' });
      later(() => end(cell), 300);
    }
    function settle(i) {                                          // запись проверена: показываем, как верно
      const r = $$('.pp-row')[i], x = rows[i]; r.classList.remove('now'); r.classList.add('set');
      r.querySelector('i').innerHTML = mark(x.ok);
      if (!x.ok) r.querySelector('span').innerHTML = `<small>Верно так:</small><b>${x.fix}</b>`;
    }
    function stampIt(yes) {
      if (lock || !root || api.isBusy() || at >= rows.length) return; lock = true;
      const i = at, ok = yes === rows[i].ok;
      press(i, yes, cell => {
        api.mark(ok);
        if (ok) {
          settle(i); at++;
          if (at === rows.length) return pass();
          now(); later(() => { api.free(); lock = false; }, rows[i].ok ? 90 : 420);
        } else {
          cell.innerHTML = mark(yes); cell.firstChild.classList.add('smear'); $$('.pp-row')[i].classList.add('bad');
          lamp = 'no'; glow = 1; pose = 'read'; if (cur) cur.shake = 1;
          later(() => { for (let k = i; k < rows.length; k++) later(() => settle(k), (k - i) * 220); }, 700);
          later(() => { if (cur) { cur.sad = true; } api.done(); }, 1750 + (rows.length - i - 1) * 220);
        }
      });
    }
    function pass() {
      lamp = 'ok'; glow = 1; pose = 'joy'; hop = api.calm ? 0 : 1.4; gateTo = 1;
      const p = api.progress(), total = p ? Math.round(q.index / p) : TOPIC.round, last = q.index + 1 >= total;
      $('.pp-acts').style.visibility = 'hidden';
      if (cur) { const me = cur; cur = null; me.slot = undefined; me.goal = X(DOOR); me.board = true; me.happy = true; if (api.calm) folk = folk.filter(x => x !== me); }
      confetti(X(8), floor - 86 * sc, 22);
      if (last) later(() => { rideTo = 2; pose = 'wave'; }, 2500);
      api.done(Math.max(last ? 4100 : 0, Math.min(3400, 1600 + (q.data.h || '').length * 17)));
      fit();
    }
    /* подсказка в несколько строк: сцена уступает ей место */
    function fit() { root.style.paddingTop = Math.max(0, Math.round(api.top() - layer.getBoundingClientRect().top)) + 'px'; }
    function confetti(x, y, n) {
      if (api.calm) return; const cols = ['#E9A23B', '#A3203F', '#86A570', '#F3B7B4'];
      for (let i = 0; i < n; i++) bits.push({ x, y, vx: rnd(-130, 130) * sc, vy: rnd(-190, -50) * sc, a: rnd(0, 6), t: 0, col: cols[i % 4] });
    }
    function key(k) {
      if (lock || !root) return false;
      if (k === '1' || k === 'arrowleft') { stampIt(true); return true; }
      if (k === '2' || k === 'arrowright') { stampIt(false); return true; }
      return false;
    }
    function auto(ok) {
      if (!ok) return stampIt(!rows[at].ok);
      const go = () => { if (at >= rows.length) return; if (!lock) stampIt(rows[at].ok); later(go, 70); };
      go();
    }

    /* ---------- вокзал на холсте ---------- */
    const KINDS = [
      { ear: 'long', col: '#D9C3B4', in: '#F6D9CC' }, { ear: 'round', col: '#A9785A', in: '#D9AE8C' }, { ear: 'fox', col: '#E58A4F', in: '#FFF3E4' },
      { ear: 'cat', col: '#9C8B8F', in: '#E9DDDD' }, { ear: 'mouse', col: '#B9A6A0', in: '#F3B7B4' }, { ear: 'spike', col: '#C99A6E', in: '#F6E3C9' }
    ];
    const COATS = ['#A3203F', '#5F7F4C', '#6B2A55', '#E9A23B', '#C46A4A', '#7C1631'], BAGS = ['#8A5B3F', '#86A570', '#E9A23B', '#F0A070', '#6B2A55'];
    function body() { seed++; return { ...KINDS[(seed * 5 + (Math.random() * 2 | 0)) % 6], coat: COATS[(seed * 7 + 1) % 6], bag: BAGS[(seed * 3) % 5], x: 0, goal: 0, slot: 9, ph: Math.random() * 6, a: 1, size: rnd(.92, 1.08) }; }

    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
      if (root) { const r = $('.pp-scene').getBoundingClientRect(), o = canvas.getBoundingClientRect(); floor += (r.bottom - o.top - floor) * Math.min(1, dt * 14); }
      gate += (gateTo - gate) * Math.min(1, dt * 7); glow = Math.max(0, glow - dt * .5); hop = Math.max(0, hop - dt);
      // поезд подходит к платформе и уходит с неё
      if (rideTo === 0) ride += (0 - ride) * Math.min(1, dt * 3); else { rideV += dt * .55; ride += rideV * dt * 1.6; }
      folk.forEach(p => {
        const d = p.goal - p.x, v = (p.board || p.back ? 125 : 105) * sc * dt; p.walk = Math.abs(d) > 1;
        p.x += Math.abs(d) < v ? d : Math.sign(d) * v; if (p.walk) p.ph += dt * 13; p.dir = p.walk && d < 0 ? -1 : 1;
        if (p.shake) p.shake = Math.max(0, p.shake - dt * 1.4);
        if (p.board && !p.walk) p.a -= dt * 3.5;
        if (p.back && !p.walk) p.a = 0;
      });
      folk = folk.filter(p => p.a > 0);
      bits.forEach(b => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 380 * dt; b.a += dt * 6; }); bits = bits.filter(b => b.t < 1.2);
      paint(); raf = requestAnimationFrame(tick);
    }
    const rr = (x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
    function paint() {
      if (!floor) return;
      const top = api.top(), s = sc, y = floor - 8 * s;
      const g = c.createLinearGradient(0, 0, 0, floor); g.addColorStop(0, '#FDF8EF'); g.addColorStop(Math.min(.95, top / floor), '#FDF4E8'); g.addColorStop(1, '#F8DFD3');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      hall(top, y, s); board(top, y, s);
      c.fillStyle = '#E3BFAE'; c.fillRect(0, y - 12 * s, W, 40 * s); c.fillStyle = '#F0D3C4'; c.fillRect(0, y - 12 * s, W, 3 * s);
      ship(y - 10 * s, s);
      booth(y - 8 * s, s);
      folk.filter(p => p !== cur).sort((a, b) => a.x - b.x).forEach(p => beast(p, y, s)); if (cur) beast(cur, y, s);
      turn(y, s);
      bits.forEach(b => { c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.globalAlpha = 1 - b.t / 1.2; c.fillStyle = b.col; c.fillRect(-4, -2.5, 8, 5); c.restore(); });
      // стол, на котором лежит паспорт
      c.fillStyle = '#B97F58'; c.fillRect(0, floor, W, H - floor); c.fillStyle = '#D19A72'; c.fillRect(0, floor, W, 7); c.fillStyle = 'rgba(67,19,34,.16)'; c.fillRect(0, floor + 7, W, 4);
      c.strokeStyle = 'rgba(94,56,36,.16)'; c.lineWidth = 3; c.lineCap = 'round';
      for (let i = 0; i < W / 80; i++) { const x = i * 97 % W, yy = floor + 26 + i * 53 % Math.max(20, H - floor - 30); c.beginPath(); c.moveTo(x, yy); c.quadraticCurveTo(x + 34, yy + 5, x + 66, yy); c.stroke(); }
      // красный отсвет при ошибке
      if (lamp === 'no' && glow > 0) { c.fillStyle = `rgba(163,32,63,${.16 * glow * (.6 + .4 * Math.sin(time * 14))})`; c.fillRect(0, top, W, floor - top); }
    }
    function hall(top, y, s) {                                    // окна зала и часы
      const h = Math.min(74 * s, y - 14 * s - top - 4); if (h < 24) return;
      const w = 46 * s, yb = y - 22 * s;
      for (let x = W / 2 - Math.ceil(W / 2 / (70 * s)) * 70 * s + 12 * s; x < W; x += 70 * s) {
        c.fillStyle = '#FBEFE2'; c.beginPath(); c.moveTo(x, yb); c.lineTo(x, yb - h + w / 2); c.arc(x + w / 2, yb - h + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, yb); c.fill();
        c.fillStyle = '#DCE6D2'; c.beginPath(); c.ellipse(x + w / 2, yb, w * .46, h * .24, 0, Math.PI, 0); c.fill();
        c.strokeStyle = '#EBC9B8'; c.lineWidth = 3 * s; c.beginPath(); c.moveTo(x, yb); c.lineTo(x, yb - h + w / 2); c.arc(x + w / 2, yb - h + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, yb); c.moveTo(x + w / 2, yb); c.lineTo(x + w / 2, yb - h); c.stroke();
      }
    }
    function board(top, y, s) {                                   // табло отправления, если над будкой есть место
      const free = y - 118 * s - top, w = Math.min(W * .74, 330), to = Math.min(92, free - 26) < 44 ? 0 : Math.min(92, free - 26);
      high = high < 0 ? to : high + (to - high) * .12; if (high < 34) return;
      const h = high, x = (W - w) / 2, by = top + 14 + Math.max(0, free - 26 - h) * .55;
      c.strokeStyle = '#8A5B3F'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + w * .16, top + 2); c.lineTo(x + w * .16, by); c.moveTo(x + w * .84, top + 2); c.lineTo(x + w * .84, by); c.stroke();
      c.fillStyle = '#431322'; rr(x, by, w, h, 12); c.fill(); c.fillStyle = '#E9A23B'; c.font = '800 14px Nunito, sans-serif'; c.textAlign = 'left'; c.fillText('Отправление', x + 14, by + 22);
      const t = time * 6 % 360 / 57.3, cx = x + w - 22, cy = by + 18; c.fillStyle = '#FDF8EF'; c.beginPath(); c.arc(cx, cy, 11, 0, 7); c.fill(); c.strokeStyle = '#A3203F'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx + Math.sin(t) * 8, cy - Math.cos(t) * 8); c.lineTo(cx, cy); c.lineTo(cx + 5, cy - 1); c.stroke();
      const n = Math.floor((h - 34) / 15), on = Math.floor(time * 1.2) % 4;
      for (let i = 0; i < n; i++) { const yy = by + 36 + i * 15; [[14, .13], [w * .24, .34], [w * .64, .18]].forEach(([dx, k], j) => { c.fillStyle = j === 2 ? (i === on % Math.max(1, n) ? '#9CC07E' : '#6B4552') : '#B98995'; rr(x + dx, yy, w * k, 6, 3); c.fill(); }); }
    }
    function ship(y, s) {                                         // вагон или самолёт у платформы
      const x = X(92) + ride * (W * .5 + 180 * s), w = Math.max(W - X(92) + 60 * s, 250 * s), h = 78 * s, d = X(DOOR) - X(92);
      if (x > W + 20) return;
      if (plane) {
        c.fillStyle = '#FFFDF8'; c.beginPath(); c.moveTo(x - 24 * s, y - h * .34); c.quadraticCurveTo(x - 22 * s, y - h, x + 34 * s, y - h); c.lineTo(x + w, y - h); c.lineTo(x + w, y); c.lineTo(x + 18 * s, y); c.quadraticCurveTo(x - 20 * s, y, x - 24 * s, y - h * .34); c.fill();
        c.fillStyle = '#A3203F'; c.beginPath(); c.moveTo(x - 23 * s, y - h * .3); c.lineTo(x + w, y - h * .3); c.lineTo(x + w, y - h * .16); c.lineTo(x - 15 * s, y - h * .16); c.fill();
        c.fillStyle = '#9DB7C4'; c.beginPath(); c.moveTo(x - 11 * s, y - h * .62); c.quadraticCurveTo(x - 4 * s, y - h * .84, x + 8 * s, y - h * .86); c.lineTo(x + 8 * s, y - h * .62); c.fill();
        for (let i = 0; i < w / (21 * s); i++) { const wx = x + d + 34 * s + i * 21 * s; c.fillStyle = '#9DB7C4'; c.beginPath(); c.arc(wx, y - h * .58, 5.5 * s, 0, 7); c.fill(); }
      } else {
        c.fillStyle = '#5F7F4C'; rr(x, y - h, w, h - 8 * s, 12 * s); c.fill();
        c.fillStyle = '#F6E3C0'; c.fillRect(x, y - h * .36, w, 5 * s); c.fillStyle = '#4B673B'; rr(x + 4 * s, y - h, w, 7 * s, 4 * s); c.fill();
        for (let i = 0; i < w / (34 * s); i++) { const wx = x + d + 24 * s + i * 34 * s; c.fillStyle = '#FBEBC4'; rr(wx, y - h * .78, 22 * s, 22 * s, 4 * s); c.fill(); c.fillStyle = 'rgba(163,32,63,.55)'; c.fillRect(wx, y - h * .78, 5 * s, 22 * s); }
        c.fillStyle = '#431322'; for (let i = 0; i < w / (40 * s); i++) { c.beginPath(); c.arc(x + 18 * s + i * 40 * s, y - 4 * s, 7 * s, 0, 7); c.fill(); }
      }
      c.fillStyle = plane ? '#E9CDBF' : '#4B673B'; rr(x + d - 16 * s, y - h * .86, 32 * s, h * .82, 7 * s); c.fill();
      c.fillStyle = '#431322'; const o = 12 * s * (rideTo ? Math.max(0, 1 - rideV * 4) : 1); rr(x + d - o, y - h * .8, o * 2, h * .76, 5 * s); c.fill();
    }
    function booth(y, s) {
      const x = X(8), w = 74 * s, h = 96 * s, name = pose, im = owl[name];
      c.fillStyle = '#8E1B37'; rr(x - w / 2, y - h, w, h, 8 * s); c.fill();
      c.fillStyle = '#FDF1DF'; rr(x - w / 2 + 6 * s, y - h + 13 * s, w - 12 * s, h * .55, 5 * s); c.fill();
      if (im.naturalWidth) {
        const ih = 72 * s, iw = ih * im.naturalWidth / im.naturalHeight, up = hop ? Math.abs(Math.sin(hop * 7)) * 6 * s : api.calm ? 0 : Math.sin(time * 2) * .8 * s;
        const ix = x - iw / 2, iy = y - h + 22 * s - up, t = HATS[name];
        c.save(); c.beginPath(); c.rect(x - w / 2 + 2 * s, y - h - 30 * s, w - 4 * s, h * .55 + 43 * s); c.clip(); c.drawImage(im, ix, iy, iw, ih);
        if (cap.naturalWidth) { const cw = iw * t[2] / 100, ch = cw * 90 / 160; c.translate(ix + iw * t[0] / 100, iy + ih * t[1] / 100); c.rotate(t[3] * Math.PI / 180); c.drawImage(cap, -cw / 2, -ch * .66, cw, ch); }
        c.restore();
      }
      c.fillStyle = '#A3203F'; rr(x - w / 2 - 4 * s, y - h * .4, w + 8 * s, h * .4, 5 * s); c.fill(); c.fillStyle = '#E9A23B'; rr(x - w / 2 - 7 * s, y - h * .43, w + 14 * s, 6 * s, 3 * s); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 2 * s; rr(x - w / 2 + 4 * s, y - h * .3, w - 8 * s, h * .22, 4 * s); c.stroke();
      // лампа
      const lx = x - w / 2 + 5 * s, ly = y - h - 3 * s, on = lamp === 'ok' ? '#86A570' : lamp === 'no' ? '#D3213F' : '#F0DCC4';
      if (lamp) { const gl = c.createRadialGradient(lx, ly, 1, lx, ly, 30 * s); gl.addColorStop(0, lamp === 'ok' ? 'rgba(134,165,112,.75)' : 'rgba(211,33,63,.75)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.fillRect(lx - 30 * s, ly - 30 * s, 60 * s, 60 * s); }
      c.fillStyle = on; c.beginPath(); c.arc(lx, ly, 7 * s, Math.PI, 0); c.fill(); c.fillStyle = '#431322'; rr(lx - 9 * s, ly, 18 * s, 4 * s, 2 * s); c.fill();
    }
    function turn(y, s) {                                         // турникет
      const x = X(66); c.fillStyle = '#8A5B3F'; rr(x - 5 * s, y - 34 * s, 10 * s, 36 * s, 4 * s); c.fill(); c.fillStyle = '#E9A23B'; c.beginPath(); c.arc(x, y - 34 * s, 7 * s, 0, 7); c.fill();
      c.save(); c.translate(x, y - 26 * s); c.rotate(-gate * 1.35); c.strokeStyle = gate > .5 ? '#86A570' : '#A3203F'; c.lineWidth = 6 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(28 * s, 0); c.stroke(); c.strokeStyle = '#FFFDF6'; c.lineWidth = 2.5 * s; c.setLineDash([5 * s, 7 * s]); c.beginPath(); c.moveTo(4 * s, 0); c.lineTo(26 * s, 0); c.stroke(); c.restore();
    }
    function beast(p, y, s0) {
      const s = s0 * p.size, st = p.walk ? Math.sin(p.ph) : 0, up = p.walk ? Math.abs(Math.cos(p.ph)) * 3 * s : p.happy ? 0 : api.calm ? 0 : Math.sin(time * 2 + p.ph) * .7 * s;
      c.save(); c.globalAlpha = Math.max(0, Math.min(1, p.a)); c.translate(p.x + (p.shake ? Math.sin(time * 34) * 4 * p.shake * s : 0), y + 3 * s); c.scale(p.dir || 1, 1);
      const el = (x, yy, a, b, col, r = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x * s, yy * s, a * s, b * s, r, 0, 7); c.fill(); };
      el(0, 0, 19, 4, 'rgba(67,19,34,.14)');
      el(-6 + st * 5, -3, 6, 4, '#5E3824'); el(7 - st * 5, -3, 6, 4, '#5E3824');
      c.translate(0, -up);
      if (p.ear === 'fox') { el(-19, -16, 13, 6, p.col, -.7); el(-26, -23, 5, 4, '#FFF3E4', -.7); }
      // чемодан
      c.save(); c.translate(-19 * s, -13 * s); c.rotate(st * .1); c.strokeStyle = '#431322'; c.lineWidth = 2.5 * s; c.beginPath(); c.arc(0, -10 * s, 5 * s, Math.PI, 0); c.stroke(); c.fillStyle = p.bag; rr(-10 * s, -10 * s, 20 * s, 18 * s, 4 * s); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-6 * s, -10 * s, 2.5 * s, 18 * s); c.fillRect(3.5 * s, -10 * s, 2.5 * s, 18 * s); c.restore();
      el(0, -19, 14, 17, p.coat); el(0, -31, 9, 5, '#FDF1DF');
      c.fillStyle = 'rgba(255,255,255,.75)'; [-20, -12].forEach(v => { c.beginPath(); c.arc(0, v * s, 1.5 * s, 0, 7); c.fill(); });
      el(-12, -21 + st, 4, 8, p.coat, .5); el(12, -21 - st, 4, 8, p.coat, -.5);
      // уши и голова
      const tri = (x, d) => { c.fillStyle = p.col; c.beginPath(); c.moveTo((x - 7) * s, -50 * s); c.lineTo((x + d * 4) * s, -66 * s); c.lineTo((x + 7) * s, -50 * s); c.fill(); };
      if (p.ear === 'long') { el(-6, -67, 4.5, 14, p.col, -.12); el(7, -67, 4.5, 14, p.col, .16); el(-6, -66, 2, 9, '#F3B7B4', -.12); el(7, -66, 2, 9, '#F3B7B4', .16); }
      if (p.ear === 'round') { el(-11, -57, 6, 6, p.col); el(11, -57, 6, 6, p.col); }
      if (p.ear === 'mouse') { el(-13, -57, 9, 9, p.col); el(13, -57, 9, 9, p.col); el(-13, -57, 5, 5, p.in); el(13, -57, 5, 5, p.in); }
      if (p.ear === 'cat' || p.ear === 'fox') { tri(-8, -1); tri(8, 1); }
      if (p.ear === 'spike') { c.fillStyle = '#6B432D'; c.beginPath(); for (let i = 0; i <= 16; i++) { const a = Math.PI * (.92 + i / 16 * 1.16), r = (i % 2 ? 21 : 15) * s; c.lineTo(Math.cos(a) * r, -44 * s + Math.sin(a) * r); } c.fill(); }
      el(0, -44, 15, 13, p.col); el(0, -39, 9, 7, p.in);
      const bl = !api.calm && (time + p.ph) % 3.7 < .13;
      if (p.happy || bl) { c.strokeStyle = '#431322'; c.lineWidth = 2 * s; c.lineCap = 'round'; [-6, 6].forEach(v => { c.beginPath(); c.arc(v * s, -45 * s, 2.6 * s, Math.PI, 0); c.stroke(); }); }
      else { el(-6, -46, 2.2, 2.7, '#431322'); el(6, -46, 2.2, 2.7, '#431322'); el(-5.3, -47, .8, .8, '#fff'); el(6.7, -47, .8, .8, '#fff'); }
      el(0, -41, 2.6, 1.9, '#431322');
      c.strokeStyle = '#431322'; c.lineWidth = 1.5 * s; c.beginPath(); if (p.sad || p.shake) c.arc(0, -33.5 * s, 3 * s, Math.PI * 1.15, Math.PI * 1.85); else c.arc(0, -39 * s, 3.4 * s, .35, Math.PI - .35); c.stroke();
      el(-10, -40, 2.6, 1.7, 'rgba(230,110,110,.35)'); el(10, -40, 2.6, 1.7, 'rgba(230,110,110,.35)');
      c.restore();
    }
    return { begin, ask, stop, key, resize, auto };
  }
};
})();
