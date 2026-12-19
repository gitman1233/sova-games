/* Режим «Забор»: предложение выложено камнями на садовой дорожке, ученик огораживает оборот секциями забора.
   В тексте задания:  ^  сразу после слова: здесь секция забора (запятая),  {…}  сам оборот,
   […]  слово, к которому он относится (на лёгком уровне подчёркнуто). */
(() => {
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
/* слова: текст, есть ли секция после слова, внутри ли оборота, главное ли слово */
function read(d) {
  const out = []; let ob = false, main = false;
  d.s.split(' ').forEach(t => {
    if (t === '—') { out.at(-1).text += ' —'; return; }
    if (t.includes('{')) ob = true;
    if (t.includes('[')) main = true;
    out.push({ text: t.replace(/[{}[\]^]/g, ''), fence: t.includes('^'), ob, main });
    if (t.includes('}')) ob = false;
    if (t.includes(']')) main = false;
  });
  out.forEach((w, i) => { w.gap = i < out.length - 1 && !/[,;:—]$/.test(w.text); });
  return out;
}
const MAX = 5;

window.MODE = {
  help: 'Нажми между словами, чтобы поставить секцию забора, или перетащи её',
  mapHint: 'Выбери дорожку и расставь забор',
  dom: true,
  icon(done) {
    const bed = [[35, 50], [59, 44], [83, 50]];
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="109" rx="46" ry="6" fill="#F3DCD2"/><path d="M14 76c0-28 20-46 45-46s45 18 45 46v22H14z" fill="#CFDDB6"/>${bed.map(([x, y], i) => done[i]
      ? `<path d="M${x} 80V${y}" stroke="#5F7F4C" stroke-width="4" stroke-linecap="round"/><path d="M${x - 11} ${y - 12}c4 0 7 3 8 5 0-5 1-8 3-10 2 2 3 5 3 10 1-2 4-5 8-5 1 10-3 17-11 17s-12-7-11-17z" fill="${['#A3203F', '#E9A23B', '#F0A070'][i]}"/>`
      : `<circle cx="${x}" cy="${y + 20}" r="11" fill="#A9C393"/>`).join('')}<path d="M10 78h98M10 94h98" stroke="#C49A78" stroke-width="6"/>${[14, 31, 48, 65, 82, 99].map(x => `<path d="M${x - 1} 70l6-8 6 8v34h-12z" fill="#FFFBF3" stroke="#A9785A" stroke-width="2.500" stroke-linejoin="round"/>`).join('')}</svg>`;
  },
  prompt: () => '',
  solution(d) {
    let h = '', open = false;
    read(d).forEach((w, i) => {
      if (open && !w.ob) { h = h.replace(/ $/, '') + '</span> '; open = false; }
      if (w.ob && !open) { h += '<span class="fc-ob">'; open = true; }
      h += esc(w.text) + (w.fence ? '<em>,</em>' : '') + ' ';
    });
    return h.trim() + (open ? '</span>' : '');
  },
  check(d) {
    if (!d.s || !d.h) return 'нет текста или подсказки';
    const w = read(d), n = w.filter(x => x.fence).length;
    if ((d.s.match(/\{/g) || []).length !== (d.s.match(/\}/g) || []).length || (d.s.match(/\[/g) || []).length !== (d.s.match(/\]/g) || []).length) return 'скобки: ' + d.s;
    if (w.some(x => x.fence && !x.gap)) return 'секция стоит не там: ' + d.s;
    if (n > 4) return 'много секций: ' + d.s;
    if (n && !w.some(x => x.ob)) return 'не отмечен оборот: ' + d.s;
    if (!/[.!?]\}?$/.test(d.s) || / {2}|,[}^]/.test(d.s)) return 'знаки: ' + d.s;
    if (w.length > 20) return 'длинное: ' + d.s;
    return null;
  },
  css: `
  .fc-ob{background:#E6EFD9;border-radius:6px;padding:1px 4px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
  .fc{min-height:100%;display:flex;flex-direction:column;max-width:900px;margin:auto;padding:4px 10px calc(10px + env(safe-area-inset-bottom))}
  .fc-mid{margin:auto 0;width:100%}
  .fc-path{position:relative;display:flex;flex-wrap:wrap;justify-content:flex-start;row-gap:7px;padding:12px 6px 14px 12px;border-radius:26px;background:#F1DBBB;box-shadow:inset 0 0 0 5px #E6C99F,0 10px 22px rgba(94,56,36,.14);touch-action:pan-y;cursor:pointer;user-select:none;-webkit-user-select:none;animation:fcIn .4s var(--ease)}
  @keyframes fcIn{from{transform:translateY(24px);opacity:0}}
  .fc-w{display:flex;white-space:nowrap}
  .fc-st{position:relative;height:46px;line-height:42px;padding:0 7px;border-radius:16px 13px 15px 12px;background:#FFFBF3;box-shadow:inset 0 -4px 0 #E9DCC8;font-weight:800;font-size:var(--fs,19px);transition:background .4s,box-shadow .4s}
  .fc-w:nth-child(3n) .fc-st{border-radius:12px 16px 12px 17px}.fc-w:nth-child(4n+2) .fc-st{border-radius:15px 12px 18px 14px}
  .fc-st.main::after{content:"";position:absolute;left:50%;bottom:-3px;width:60%;height:5px;margin-left:-30%;border-radius:4px;background:#E9A23B}
  .fc-gap{position:relative;width:19px;height:46px}
  .fc-gap.edge{width:8px}
  .fc-gap::before{content:"";position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px;border-radius:50%;background:#C9A77C}
  .fc-gap.hot::before{width:14px;height:40px;margin:-20px -7px;border-radius:6px;background:rgba(163,32,63,.28)}
  .fc-gap svg{position:absolute;left:50%;bottom:-5px;width:24px;height:60px;margin-left:-12px;display:none;transform-origin:50% 100%;pointer-events:none;z-index:2;overflow:visible}
  .fc-gap.on::before{display:none}
  .fc-gap.on svg{display:block;animation:fcDrop .3s var(--ease)}
  @keyframes fcDrop{from{transform:translateY(-46px) rotate(8deg);opacity:0}}
  .fc-gap.bad svg{animation:fcFall .8s cubic-bezier(.5,0,.9,.6) forwards}
  @keyframes fcFall{25%{transform:rotate(-10deg)}70%{transform:rotate(84deg)}80%{transform:rotate(76deg);opacity:1}to{transform:rotate(86deg);opacity:.5}}
  .fc-gap.lost::before{display:none}
  .fc-gap.lost svg{display:block;animation:fcLost .5s .5s var(--ease) backwards;filter:sepia(1) saturate(4) hue-rotate(-12deg)}
  @keyframes fcLost{from{transform:scaleY(0)}}
  .fc-gap.good svg{animation:fcShut .45s var(--ease)}
  @keyframes fcShut{30%{transform:rotate(-14deg)}65%{transform:rotate(7deg)}}
  .fc-bed .fc-st{background:#DDE9CB;box-shadow:inset 0 -4px 0 #A9C393}
  .fc-fl{position:absolute;bottom:-9px;width:22px;height:24px;z-index:1;pointer-events:none;transform-origin:50% 100%;animation:fcGrow .55s var(--ease) backwards}
  @keyframes fcGrow{from{transform:scale(0)}}
  .fc-hop .fc-st{animation:fcHop .5s var(--ease) backwards}
  @keyframes fcHop{40%{transform:translateY(-9px)}}
  .fc-tip{min-height:54px;max-width:640px;margin:8px auto 0;text-align:center;font-size:16px;line-height:1.3;display:flex;align-items:center;justify-content:center}
  .fc-tip span{background:rgba(255,251,243,.93);border-radius:14px;padding:5px 14px}
  .fc-tip span:empty{display:none}
  .fc-tip.ok span{background:#EAF2DF;animation:fcIn .3s var(--ease)}
  .fc-foot{flex:none;height:98px;display:flex;align-items:center;justify-content:flex-end;gap:10px;padding-left:92px}
  .fc-pile{flex:none;position:relative;width:84px;height:78px;touch-action:none;cursor:grab;border-radius:18px;background:rgba(255,251,243,.75);box-shadow:inset 0 0 0 2px #C49A78}
  .fc-pile svg{position:absolute;bottom:7px;width:24px;height:60px;pointer-events:none}
  .fc-foot .btn{flex:1;max-width:230px;min-height:60px;padding:6px 12px;line-height:1.15;font-size:17px}
  .fc-drag{position:fixed;left:0;top:0;width:34px;height:84px;margin:-74px 0 0 -17px;z-index:8;pointer-events:none}
  @media(min-width:700px){.fc-path{padding:16px 12px 18px 18px;row-gap:12px}.fc-st,.fc-gap{height:56px}.fc-st{line-height:52px;padding:0 11px}.fc-gap{width:20px}.fc-gap svg{height:72px;width:29px;margin-left:-14px}.fc-foot{justify-content:center;padding-left:0}}
  @media(max-height:620px){.fc-path{row-gap:5px;padding:9px 4px 11px 9px}.fc-st,.fc-gap{height:44px}.fc-st{line-height:40px}.fc-tip{margin-top:4px;min-height:48px}.fc-foot{height:88px}}`,

  create(canvas, api) {
    const c = canvas.getContext('2d'), L = api.layer;
    const pic = n => { const i = new Image(); i.src = api.img(n); return i; };
    const P = { think: pic('think'), joy: pic('joy'), wave: pic('wave') };
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, q = null, words = [], gaps = [], on = new Set(), hot = -1, drag = null, state = '', timers = [], limit = 0, left = 0, rain = 0, drops = [], bits = [];
    const owl = { pose: 'think', hop: 0 }, hare = { x: -60, t: 0, fast: 0 };
    const rnd = i => { const s = Math.sin(i * 91.3 + 4.1) * 43758.5; return s - Math.floor(s); };
    const later = (f, ms) => timers.push(setTimeout(f, ms));
    const picket = `<path d="M1 22h22M1 46h22" stroke="#A9785A" stroke-width="5"/><path d="M2 14l4.500-8L11 14v44H2zM13 14l4.500-8 4.500 8v44h-9z" fill="#FFFBF3" stroke="#8A5B3F" stroke-width="2" stroke-linejoin="round"/>`;
    const fence = `<svg viewBox="0 0 24 60" aria-hidden="true">${picket}</svg>`;
    const tulip = (col, x, d) => `<svg class="fc-fl" style="left:${x}%;animation-delay:${d}ms" viewBox="0 0 22 24" aria-hidden="true"><path d="M11 24V10M11 20c-5 0-7-3-7-6 4 0 7 2 7 6z" stroke="#5F7F4C" stroke-width="2" fill="#86A570"/><path d="M5 2c2 0 3.500 1.500 4 2.500C9 2.500 10 1 11 0c1 1 2 2.500 2 4.500.5-1 2-2.500 4-2.500.500 6-1.500 10-6 10S4.500 8 5 2z" fill="${col}"/></svg>`;

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      size();
    }
    function size() {
      const p = L.querySelector('.fc-path'); if (!p) return;
      const n = words.map(w => w.text).join(' ').length;
      p.style.setProperty('--fs', innerWidth > 800 ? '23px' : n > 95 ? '17px' : n > 60 ? '18px' : '20px');
    }
    const ox = () => W < 700 ? 54 : W / 2 - Math.min(W * .36, 300), ground = () => H - 30, owlH = () => W < 700 ? 92 : 126;

    function begin() { clear(); resize(); bits = []; drops = []; rain = 0; hare.x = -80; owl.pose = 'think'; prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
    function clear() { timers.forEach(clearTimeout); timers = []; endDrag(); L.innerHTML = ''; q = null; gaps = []; state = ''; }
    function stop() { cancelAnimationFrame(raf); clear(); }

    function ask(n) {
      timers.forEach(clearTimeout); timers = []; endDrag();
      q = n; words = read(n.data); on = new Set(); hot = -1; state = 'play'; owl.pose = 'think';
      L.innerHTML = `<div class="fc"><div class="fc-mid"><div class="fc-path" role="group" aria-label="Предложение">${words.map((w, i) =>
        `<div class="fc-w" data-w="${i}"><span class="fc-st${w.main && n.level === 0 ? ' main' : ''}">${esc(w.text)}</span>${i < words.length - 1 ? `<span class="fc-gap${w.gap ? '' : ' edge'}" ${w.gap ? `data-i="${i}"` : 'style="visibility:hidden"'}>${fence}</span>` : ''}</div>`).join('')}</div><p class="fc-tip" aria-live="polite"><span></span></p></div>
        <div class="fc-foot"><div class="fc-pile" aria-hidden="true"></div><button type="button" class="btn fc-go"></button></div></div>`;
      L.scrollTop = 0; size();
      gaps = [...L.querySelectorAll('.fc-gap[data-i]')];
      const path = L.querySelector('.fc-path'), pile = L.querySelector('.fc-pile');
      path.onpointerdown = e => { if (state !== 'play' || (e.button && e.pointerType === 'mouse')) return; const k = near(e.clientX, e.clientY); drag = { kind: 'path', id: e.pointerId, from: on.has(k) ? k : -1, x0: e.clientX, y0: e.clientY }; setHot(k); };
      pile.onpointerdown = e => {
        if (state !== 'play') return;
        if (on.size >= MAX) { tip('Секции закончились. Нажми на забор, чтобы убрать лишнюю'); return; }
        e.preventDefault(); const el = document.createElement('div'); el.className = 'fc-drag'; el.innerHTML = fence; document.body.append(el);
        drag = { kind: 'pile', id: e.pointerId, el, x0: e.clientX, y0: e.clientY }; move(e);
      };
      L.querySelector('.fc-go').onclick = submit;
      limit = n.level === 2 && !api.calm ? 30 + n.data.s.length / 5 : 0; left = limit;
      const marked = n.level === 0 && words.some(w => w.main);
      tip(n.index === 0 ? MODE.help : marked ? 'Чертой отмечено слово, к которому относится оборот' : '');
      panel();
    }
    function tip(t, cls) { const p = L.querySelector('.fc-tip'); if (!p) return; p.className = 'fc-tip ' + (cls || ''); p.firstChild.textContent = t; }
    function panel() {
      const b = L.querySelector('.fc-go'), p = L.querySelector('.fc-pile'); if (!b) return;
      b.textContent = on.size ? 'Закрыть калитку' : 'Забор не нужен';
      p.innerHTML = Array.from({ length: MAX - on.size }, (_, i) => fence.replace('<svg', `<svg style="left:${4 + i * 13}px"`)).join('');
    }
    /* ближайший промежуток: строка важнее расстояния по горизонтали */
    function near(x, y, far) {
      let best = -1, dist = far || 1e9;
      gaps.forEach((g, k) => { const r = g.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - x) + Math.max(0, Math.abs(r.top + r.height / 2 - y) - r.height * .55) * 6; if (d < dist) { dist = d; best = k; } });
      return best;
    }
    function setHot(k) { if (hot === k) return; if (gaps[hot]) gaps[hot].classList.remove('hot'); hot = k; if (gaps[k] && !on.has(k)) gaps[k].classList.add('hot'); }
    function move(e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (drag.kind === 'path') { setHot(near(e.clientX, e.clientY)); return; }
      drag.el.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
      const k = near(e.clientX, e.clientY - 22, 90); setHot(k >= 0 && on.has(k) ? -1 : k);
    }
    function up(e) {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag, k = hot; endDrag();
      if (state !== 'play') return;
      if (d.kind === 'path') {                                     // нажали между словами или повели по дорожке
        const r = L.querySelector('.fc-path').getBoundingClientRect();
        if (k < 0 || e.clientY < r.top - 30 || e.clientY > r.bottom + 30) return;
        if (d.from >= 0 && k !== d.from && !on.has(k)) toggle(d.from);   // стоявшую секцию перенесли
        toggle(k);
      } else {
        if (k >= 0 && !on.has(k)) toggle(k);
        else if (Math.abs(e.clientX - d.x0) + Math.abs(e.clientY - d.y0) < 10) tip('Перетащи секцию или нажми на место между словами');
      }
    }
    function endDrag() { if (drag && drag.el) drag.el.remove(); drag = null; setHot(-1); }
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', endDrag);

    function toggle(k) {
      if (state !== 'play' || api.isBusy()) return;
      if (on.has(k)) { on.delete(k); gaps[k].classList.remove('on'); }
      else if (on.size >= MAX) { tip('Секции закончились. Нажми на забор, чтобы убрать лишнюю'); return; }
      else { on.add(k); gaps[k].classList.remove('hot'); gaps[k].classList.add('on'); dust(gaps[k]); }
      panel();
    }
    const right = () => gaps.map(g => words[+g.dataset.i].fence);
    function submit() {
      if (state !== 'play' || api.isBusy()) return;
      state = 'shown'; endDrag();
      const want = right(), ok = want.every((x, k) => x === on.has(k));
      api.mark(ok);
      gaps.forEach((g, k) => { if (on.has(k)) g.classList.add(want[k] ? 'good' : 'bad'); else if (want[k]) g.classList.add('lost'); });
      const foot = L.querySelector('.fc-foot'); foot.style.visibility = 'hidden';
      const tiles = [...L.querySelectorAll('.fc-w')];
      if (ok) {
        owl.pose = 'joy'; owl.hop = 1; tip(q.data.h, 'ok');
        let n = 0;
        if (want.some(Boolean)) tiles.forEach((t, i) => {
          if (!words[i].ob) return; const at = n++;
          later(() => { t.classList.add('fc-bed'); const s = t.querySelector('.fc-st'), two = s.offsetWidth > 60; s.insertAdjacentHTML('beforeend', tulip(['#A3203F', '#E9A23B', '#F0A070', '#6B2A55'][at % 4], two ? 12 : 30, 60) + (two ? tulip(['#F0A070', '#A3203F', '#E9A23B'][at % 3], 64, 160) : '')); petals(t); }, 200 + at * 90);
        });
        else tiles.forEach((t, i) => later(() => { t.classList.add('fc-hop'); if (i % 3 === 0) petals(t); }, i * 55));
        later(() => api.done(Math.max(1500, q.data.h.length * 26)), 900);
      } else { owl.pose = 'wave'; hare.fast = 1; later(() => api.done(), 1700); }
    }
    function timeout() {                                           // дошла туча: дорожку размыло, начинаем то же задание без штрафа
      on.forEach(k => gaps[k].classList.remove('on')); on = new Set(); left = limit; panel();
      tip('Дождь размыл дорожку. Попробуй ещё раз');
      for (let i = 0; i < 70; i++) drops.push({ x: Math.random() * W, y: -Math.random() * H * .7, v: 520 + Math.random() * 260 });
    }
    function at(el) { const r = el.getBoundingClientRect(), z = canvas.getBoundingClientRect(); return [r.left - z.left + r.width / 2, r.top - z.top, r.height]; }
    function dust(el) { if (api.calm) return; const [x, y, h] = at(el); for (let i = 0; i < 8; i++) bits.push({ x, y: y + h, vx: (Math.random() - .5) * 120, vy: -30 - Math.random() * 60, t: 0, a: 0, col: '#C9A77C' }); }
    function petals(el) { if (api.calm) return; const [x, y] = at(el); for (let i = 0; i < 7; i++) bits.push({ x, y, vx: (Math.random() - .5) * 170, vy: -60 - Math.random() * 120, t: 0, a: Math.random() * 6, col: ['#F3B7B4', '#E9A23B', '#A3203F', '#86A570'][i % 4] }); }

    function key(k) {
      if (state !== 'play') return false;
      if (k === 'arrowright') setHot(Math.min(gaps.length - 1, hot + 1));
      else if (k === 'arrowleft') setHot(Math.max(0, hot - 1));
      else if (k === ' ' || k === ',') { if (hot < 0) return false; toggle(hot); }
      else if (k === 'enter') submit();
      else return false;
      return true;
    }
    function auto(ok) {
      const want = right(); if (!ok) { const i = Math.max(0, want.indexOf(true)); want[i] = !want[i]; }
      want.forEach((x, k) => { if (x !== on.has(k)) toggle(k); });
      later(() => L.querySelector('.fc-go').click(), 420);
    }

    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
      if (limit && state === 'play' && !document.hidden) { left -= dt; if (left <= 0) timeout(); }
      rain += ((limit && state ? 1 - left / limit : 0) - rain) * Math.min(1, dt * 2.5);
      owl.hop = Math.max(0, owl.hop - dt * 1.1);
      hare.fast = Math.max(0, hare.fast - dt * .7);
      if (q && q.level && !api.calm || hare.fast) { hare.t += dt * (1 + hare.fast * 1.5); const jump = hare.t % 1.1; if (jump < .5) hare.x += dt * (95 + hare.fast * 260); if (hare.x > W + 90) hare.x = -90 - Math.random() * 200; }
      bits.forEach(b => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 300 * dt; b.a += dt * 4; }); bits = bits.filter(b => b.t < 1);
      drops.forEach(d => { d.y += d.v * dt; }); drops = drops.filter(d => d.y < H);
      draw(); raf = requestAnimationFrame(tick);
    }

    /* ---------- рисование ---------- */
    function draw() {
      const top = api.top(), hy = top + Math.max(34, (H - top) * .1), g = c.createLinearGradient(0, 0, 0, hy + 60);
      g.addColorStop(0, '#FDF8EF'); g.addColorStop(1, '#FCE9E1');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = '#DCE7C9'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, hy + 12); c.quadraticCurveTo(W * .3, hy - 18, W * .62, hy + 8); c.quadraticCurveTo(W * .85, hy + 22, W, hy + 2); c.lineTo(W, H); c.fill();
      for (let i = 0; i < Math.ceil(W / 92) + 1; i++) tree(i * 92 + rnd(i) * 40 - 20, hy + 10 + rnd(i + 9) * 8, .62 + rnd(i + 5) * .34, i);
      back(hy + 26);
      const p = api.progress();                                    // клумбы по бокам газона прибавляются по ходу раунда
      const all = Math.round(Math.min(40, W / 16)), n = Math.round(all * p);
      for (let i = 0; i < n; i++) flower(rnd(i + 7) * W, hy + 62 + rnd(i + 31) * (H - hy - 110), i);
      if (q && q.level || hare.fast) rabbit(hare.x, ground() - 64);
      c.fillStyle = '#B5CB9B'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, ground() - 14); c.quadraticCurveTo(W / 2, ground() - 34, W, ground() - 12); c.lineTo(W, H); c.fill();
      if (limit && state) cloud(-70 + (W * .5 + 70) * rain, top + 18, .9 + rain * .5, rain);
      owlet();
      c.strokeStyle = 'rgba(122,74,87,.45)'; c.lineWidth = 2; c.lineCap = 'round';
      drops.forEach(d => { c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(d.x - 3, d.y + 14); c.stroke(); });
      bits.forEach(b => { c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.globalAlpha = 1 - b.t; c.fillStyle = b.col; c.beginPath(); c.ellipse(0, 0, 6, 4, 0, 0, 7); c.fill(); c.restore(); });
    }
    function tree(x, y, s, i) {
      const sw = api.calm ? 0 : Math.sin(time * .9 + i) * 1.5;
      c.fillStyle = '#B98A66'; c.fillRect(x - 4 * s, y - 34 * s, 8 * s, 40 * s);
      c.fillStyle = ['#A9C393', '#B8CDA3', '#9DBB86'][i % 3]; [[0, 56, 27], [-20, 42, 19], [20, 42, 19]].forEach(([a, b, r]) => { c.beginPath(); c.arc(x + a * s + sw, y - b * s, r * s, 0, 7); c.fill(); });
      c.fillStyle = i % 2 ? '#A3203F' : '#F0A070'; [[-10, -50], [9, -62], [16, -42]].forEach(([a, b]) => { c.beginPath(); c.arc(x + a * s + sw, y + b * s, 3.4 * s, 0, 7); c.fill(); });
    }
    function back(y) {                                             // дальний забор сада
      c.strokeStyle = '#D9BFA0'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, y - 15); c.lineTo(W, y - 15); c.moveTo(0, y - 6); c.lineTo(W, y - 6); c.stroke();
      c.fillStyle = '#FBF3E6'; c.lineWidth = 1.5;
      for (let x = 6; x < W; x += 17) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 20); c.lineTo(x + 4, y - 26); c.lineTo(x + 8, y - 20); c.lineTo(x + 8, y); c.closePath(); c.fill(); c.stroke(); }
    }
    function flower(x, y, i) {
      c.strokeStyle = '#86A570'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 11); c.stroke();
      c.fillStyle = ['#A3203F', '#E9A23B', '#F0A070', '#FFFBF3'][i % 4]; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.257) * 4, y + Math.sin(k * 1.257) * 4, 3, 0, 7); c.fill(); }
      c.fillStyle = '#7C1631'; c.beginPath(); c.arc(x, y, 2, 0, 7); c.fill();
    }
    function rabbit(x, y) {
      const j = hare.t % 1.1, up = j < .5 ? Math.sin(j / .5 * Math.PI) * 18 : 0, lean = j < .5 ? (j - .25) * .7 : 0;
      c.save(); c.translate(x, y - up); c.rotate(lean); c.fillStyle = '#C9A78C';
      c.beginPath(); c.ellipse(0, 0, 19, 13, 0, 0, 7); c.fill(); c.beginPath(); c.arc(18, -11, 9, 0, 7); c.fill();
      c.beginPath(); c.ellipse(13, -27, 3.600, 12, -.3, 0, 7); c.ellipse(20, -27, 3.600, 12, .06, 0, 7); c.fill();
      c.beginPath(); c.ellipse(-9, 10, 10, 5, 0, 0, 7); c.ellipse(13, 11, 6, 4, 0, 0, 7); c.fill();
      c.fillStyle = '#FFFBF3'; c.beginPath(); c.arc(-19, -2, 6, 0, 7); c.fill();
      c.fillStyle = '#431322'; c.beginPath(); c.arc(21, -13, 1.700, 0, 7); c.fill(); c.restore();
    }
    function cloud(x, y, s, k) {
      c.fillStyle = `rgba(${200 - k * 60 | 0},${176 - k * 70 | 0},${184 - k * 62 | 0},.9)`; c.beginPath(); c.arc(x, y, 18 * s, 0, 7); c.arc(x + 26 * s, y - 9 * s, 24 * s, 0, 7); c.arc(x + 54 * s, y, 18 * s, 0, 7); c.rect(x, y, 54 * s, 18 * s); c.fill();
    }
    function owlet() {
      const p = P[owl.pose]; if (!p.width) return;
      const h = owlH(), w = h * p.width / p.height, b = api.calm ? 0 : Math.sin(time * 2.4) * .012, jump = api.calm ? 0 : Math.abs(Math.sin((1 - owl.hop) * Math.PI * 2)) * owl.hop * 30;
      c.fillStyle = 'rgba(67,19,34,.12)'; c.beginPath(); c.ellipse(ox(), ground() + 2, w * .4, 6, 0, 0, 7); c.fill();
      c.save(); c.translate(ox(), ground() + 4 - jump); c.scale(1 - b, 1 + b); c.drawImage(p, -w / 2, -h, w, h); c.restore();
    }
    return { begin, ask, stop, key, resize, auto };
  }
};
})();
