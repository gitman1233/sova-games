/* Режим «Детектив»: найти в предложении место ошибки, потом назвать её вид */
(() => {
'use strict';
const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* строка → фрагменты */
const cut = t => t.split(' / ').map(s => {
  const m = s.match(/^\[([^\]=]+)(?:=([^\]]+))?\](.*)$/);
  return m ? { text: m[1] + m[3], fix: m[2] ? m[2] + m[3] : '', hit: true } : { text: s, fix: '', hit: false };
});
const em = s => s.replace(/\{([^}]+)\}/g, '<em>$1</em>');
/* исправленное предложение */
const right = d => d.y ? em(d.y) : cut(d.t).map(f => f.fix ? `<em>${f.fix}</em>` : f.text).join(' ');

/* шляпа сыщика: где она сидит на каждом спрайте (в процентах от картинки) */
const HATS = { think: [39, 15.500, 64, -15], joy: [54, 12.500, 46, 2], read: [53, 12.500, 62, -2], wave: [53, 12.500, 56, 6] };
const HAT = '<svg class="dt-hat" viewBox="0 0 160 84" aria-hidden="true"><path d="M30 58C30 22 52 8 80 8s50 14 50 50z" fill="#8A5B3F"/><path d="M56 13c-6 12-9 28-9 45M104 13c6 12 9 28 9 45M80 8v50M36 36c26-8 62-8 88 0" fill="none" stroke="#C99A6E" stroke-width="3"/><path d="M2 66c8-12 24-14 40-12 24-6 52-6 76 0 16-2 32 0 40 12-12 8-30 6-42 2-24-6-48-6-72 0-12 4-30 6-42-2z" fill="#6B432D"/><path d="M80 9c-12-10-20-6-18 1 2 5 12 4 18 0 6 4 16 5 18 0 2-7-6-11-18-1z" fill="#A3203F"/></svg>';
const LOUPE = '<svg class="dt-loupe" viewBox="0 0 120 120" aria-hidden="true"><path d="M76 76l32 32" stroke="#6B432D" stroke-width="15" stroke-linecap="round"/><path d="M79 79l27 27" stroke="#A97A58" stroke-width="5" stroke-linecap="round"/><circle cx="48" cy="48" r="38" fill="rgba(255,255,255,.2)" stroke="#E9A23B" stroke-width="9"/><circle cx="48" cy="48" r="43" fill="none" stroke="#C07F22" stroke-width="2"/><path d="M24 44c2-12 10-19 20-21" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".9"/></svg>';

window.MODE = {
  help: '',
  mapHint: 'Выбери дело и начни расследование',
  dom: true,
  icon(done) {
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="111" rx="40" ry="5" fill="#F3DCD2"/><path d="M14 24h34l8 10h48v66H14z" fill="#C98B5E"/><path d="M22 18h66v60H22z" fill="#FFFDF6" transform="rotate(-4 55 48)"/><path d="M10 42h98l-6 62H16z" fill="#E6B98C"/>${[0, 1, 2].map(i => `<circle cx="${36 + i * 23}" cy="73" r="9" fill="${done[i] ? '#A3203F' : '#F5DDBF'}" stroke="${done[i] ? '#7C1631' : '#B98355'}" stroke-width="3"/>${done[i] ? `<path d="M${31.5 + i * 23} 73l3.500 3.500 6-7" fill="none" stroke="#fff" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>` : ''}`).join('')}<g transform="translate(66 4) scale(.4)"><path d="M76 76l32 32" stroke="#6B432D" stroke-width="16" stroke-linecap="round"/><circle cx="48" cy="48" r="38" fill="#FDF3E4" stroke="#E9A23B" stroke-width="11"/></g></svg>`;
  },
  prompt: () => '<span class="dt-task">Где в предложении ошибка?</span>',
  solution: d => `${right(d)} <span class="dt-type${d.ok ? ' fine' : ''}">${d.ok ? 'Ошибки нет' : TYPES[d.k]}</span>`,
  check(d) {
    const f = cut(d.t), hit = f.filter(x => x.hit);
    if (f.length < 3) return 'мало фрагментов';
    if (/[[\]=]/.test(f.map(x => x.text + x.fix).join(''))) return 'скобки';
    if (d.ok) return hit.length || d.y || d.k ? 'в верном предложении отмечена ошибка' : null;
    if (!TYPES[d.k]) return 'вид ошибки';
    if (!hit.length || hit.length > 2 || f.length - hit.length < 2) return 'отметки';
    if (!d.y && !hit.some(x => x.fix)) return 'нет исправления';
    if (d.y && !/\{.+\}/.test(d.y)) return 'в исправлении ничего не выделено';
    return null;
  },
  css: `
.dt-task{display:inline-block;font-size:clamp(19px,5.500vw,30px)}
.dt-type{display:inline-block;background:#A3203F;color:#fff;font-size:14px;line-height:1.3;font-weight:800;border-radius:9px;padding:2px 9px;vertical-align:middle;white-space:nowrap}
.dt-type.fine{background:#4F7040}
.dt-room{position:relative;min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:8px;padding:6px 0 calc(8px + env(safe-area-inset-bottom));overflow:hidden;transition:transform .3s}
.dt-board{position:relative;width:min(860px,calc(100% - 14px));margin:auto 0;padding:15px 7px 12px;border-radius:20px;background:#E5BE95 radial-gradient(rgba(138,91,63,.2) 1.500px,transparent 2px) 0 0/13px 13px;border:6px solid #8A5B3F;box-shadow:0 10px 22px rgba(67,19,34,.16);display:flex;flex-wrap:wrap;justify-content:center;align-content:center;gap:11px 6px;flex:none}
.dt-bit{position:relative;min-height:45px;max-width:100%;padding:9px 11px 7px;border-radius:5px;background:#FFFDF6;box-shadow:0 2px 5px rgba(67,19,34,.25);font-size:17px;line-height:1.2;font-weight:700;color:var(--ink);transform:rotate(var(--r));transition:transform .2s,background .2s,opacity .3s;text-align:center}
.dt-bit::before{content:"";position:absolute;left:50%;top:-6px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#F0A070,#A3203F 60%);box-shadow:0 2px 2px rgba(67,19,34,.3)}
.dt-bit:active{transform:scale(.97)}
.dt-bit.found{background:#FBD9D0;box-shadow:0 0 0 3px #A3203F,0 3px 8px rgba(67,19,34,.3)}
.dt-bit.bad{animation:dt-no .42s;opacity:.6}
.dt-bit.new{background:#E7F0DB;box-shadow:0 0 0 3px #5F7F4C,0 3px 8px rgba(67,19,34,.25)}
.dt-bit.new em,.dt-page em{font-style:normal;font-weight:900;color:#3F5E31}
.dt-page{width:100%;background:#FFFDF6;border-radius:6px;box-shadow:0 0 0 3px #5F7F4C,0 4px 10px rgba(67,19,34,.25);padding:14px 14px 12px;font-size:19px;line-height:1.35;font-weight:700;text-align:center}
@keyframes dt-no{20%,60%{transform:translateX(-7px)}40%,80%{transform:translateX(7px)}}
.dt-thread{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:2}
.dt-desk{position:relative;display:flex;align-items:flex-end;justify-content:center;gap:4px;width:min(860px,calc(100% - 12px));flex:none}
.dt-owl{position:relative;flex:none;height:104px;margin-right:4px;transform-origin:50% 100%}
.dt-owl img{height:100%;width:auto}
.dt-hat{position:absolute;transform:translate(-50%,-62%) rotate(var(--a))}
.dt-owl.hop{animation:dt-hop .48s 3}
@keyframes dt-hop{40%{transform:translateY(-15px) scale(.97,1.030)}}
.dt-book{position:relative;flex:1;min-width:0;max-width:640px;min-height:112px;border-radius:6px 16px 16px 6px;background:#FFFDF6 repeating-linear-gradient(transparent 0 27px,#F3DED6 27px 28px);box-shadow:0 4px 0 #D9B49E,0 8px 18px rgba(67,19,34,.18);padding:8px 9px 10px 17px;border-left:9px solid #A3203F;display:flex;flex-direction:column;gap:7px;justify-content:center}
.dt-book.two{min-height:204px}
.dt-clue{min-height:40px;display:flex;flex-direction:column;justify-content:center;font-size:16px;line-height:1.2;font-weight:700;color:#5E2C3B;overflow-wrap:anywhere}
.dt-clue b{font-weight:800;color:#A3203F}
.dt-pick{min-height:45px;border-radius:13px;background:#FBE6DF;box-shadow:inset 0 0 0 2px #E9BDB4;font-size:16px;line-height:1.15;font-weight:800;color:#5B1428;padding:6px 10px;text-align:center}
.dt-pick:active{transform:scale(.98)}
.dt-pick.yes{background:#4F7040;color:#fff;box-shadow:none}
.dt-pick.bad{background:#F6D3CB;box-shadow:inset 0 0 0 3px #A3203F;animation:dt-no .42s}
.dt-pick.off{opacity:.45}
.dt-acts{display:flex;flex-direction:column;gap:6px}
.dt-stamp{position:absolute;right:26px;top:9px;z-index:3;padding:3px 10px;border:3px solid #A3203F;border-radius:9px;color:#A3203F;background:rgba(255,253,246,.93);font-weight:900;font-size:17px;line-height:1.2;transform:rotate(-6deg);pointer-events:none}
.dt-bar{position:absolute;left:14px;right:12px;bottom:3px;height:4px;border-radius:3px;background:#F3DED6;overflow:hidden}
.dt-bar i{display:block;height:100%;background:#E9A23B;transform-origin:left}
.dt-loupe{position:absolute;left:0;top:0;width:88px;height:88px;z-index:4;pointer-events:none;transition:transform .5s cubic-bezier(.4,0,.2,1);filter:drop-shadow(0 5px 5px rgba(67,19,34,.25))}
@media(max-height:660px){.dt-board{padding:12px 5px 9px;gap:9px 5px;border-width:4px}.dt-bit{font-size:16px;padding:8px 9px 6px;min-height:44px}.dt-owl{height:88px}.dt-book{min-height:92px;padding:5px 8px 8px 12px;gap:5px}.dt-book.two{min-height:190px}.dt-clue{min-height:34px}.dt-acts{gap:5px}.dt-pick{min-height:44px}}
@media(min-width:800px){.dt-board{padding:30px 22px 24px;gap:18px 12px;border-width:9px}.dt-bit{font-size:23px;padding:14px 18px 12px;min-height:58px}.dt-page{font-size:26px;padding:24px 30px}.dt-owl{height:176px;margin-right:22px}.dt-book{min-height:150px;padding:14px 22px 16px 28px;gap:10px}.dt-book.two{min-height:176px}.dt-clue{font-size:20px;min-height:48px}.dt-acts{flex-direction:row;flex-wrap:wrap;gap:10px}.dt-pick{flex:1 1 170px;font-size:18px;min-height:58px;padding:8px 12px}.dt-loupe{width:128px;height:128px}.dt-type{font-size:17px}.dt-stamp{font-size:24px;padding:5px 16px;right:22px;top:12px}}
@media(prefers-reduced-motion:reduce){.dt-room *{animation:none!important}}
`,

  create(canvas, api) {
    const c = canvas.getContext('2d'), layer = api.layer, rnd = (a, b) => a + Math.random() * (b - a);
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, frame = 0, q = null, list = [], phase = '', lock = true, room = null, timers = [], bits = [], opts = [], left = 0, limit = 0, desk = 0, deskTo = 0, dark = 0, rest = true;
    const $ = s => room.querySelector(s), $$ = s => [...room.querySelectorAll(s)];
    const later = (f, ms) => timers.push(setTimeout(() => { if (room) f(); }, api.calm ? Math.min(ms, 900) : ms));

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      if (room) { const t = $('.dt-thread path'); if (t) thread(true); if (rest) home(); }
    }
    function begin() { resize(); bits = []; time = 0; dark = 0; desk = deskTo = H * .78; prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
    function stop() { cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = []; layer.innerHTML = ''; room = null; q = null; lock = true; }

    /* ---------- новое дело ---------- */
    function ask(next) {
      timers.forEach(clearTimeout); timers = []; q = next; lock = true; phase = 'find'; opts = [];
      list = cut(q.data.t);
      const two = q.level > 0;
      layer.innerHTML = `<div class="dt-room"><div class="dt-board">${list.map(f => `<button type="button" class="dt-bit" style="--r:${rnd(-1.1, 1.1).toFixed(2)}deg">${f.text}</button>`).join('')}<svg class="dt-thread" aria-hidden="true"></svg></div>
        <div class="dt-desk"><div class="dt-owl"><img alt="">${HAT}</div><div class="dt-book${two ? ' two' : ''}"><div class="dt-clue"><span>${two ? 'Нажми на фрагмент с ошибкой. Если всё верно, нажми кнопку' : 'Нажми на фрагмент с ошибкой'}</span></div><div class="dt-acts">${two ? '<button type="button" class="dt-pick">Ошибки нет</button>' : ''}</div>${q.level === 2 && !api.calm ? '<div class="dt-bar"><i></i></div>' : ''}</div></div>${LOUPE}</div>`;
      room = layer.firstElementChild; layer.scrollTop = 0;
      owl('think');
      $$('.dt-bit').forEach((b, i) => { b.onclick = () => tap(i); });
      if (two) $('.dt-pick').onclick = none;
      limit = q.level === 2 && !api.calm ? 36 + q.data.t.length / 8 : 0; left = limit;
      rest = true; const l = $('.dt-loupe'); l.style.transition = 'none'; home(); l.getBoundingClientRect(); l.style.transition = '';
      lock = false;
      if (api.calm) return;
      $$('.dt-bit').forEach((b, i) => b.animate([{ transform: `translateY(-26px) rotate(${rnd(-9, 9)}deg)`, opacity: 0 }, { transform: `rotate(var(--r))`, opacity: 1 }], { duration: 300, delay: i * 65, easing: 'cubic-bezier(.2,1.300,.4,1)', fill: 'backwards' }));
      $('.dt-book').animate([{ transform: 'translateY(34px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 340, easing: 'ease-out' });
    }
    function owl(name, hop) {
      const o = $('.dt-owl'), h = HATS[name]; o.querySelector('img').src = api.img(name);
      const s = o.querySelector('.dt-hat').style; s.left = h[0] + '%'; s.top = h[1] + '%'; s.width = h[2] + '%'; s.setProperty('--a', h[3] + 'deg');
      o.classList.toggle('hop', !!hop);
    }
    /* лупа: дома у совёнка или над фрагментом */
    const box = el => { const r = el.getBoundingClientRect(), o = room.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }; };
    function move(x, y, s) { $('.dt-loupe').style.transform = `translate(${x}px,${y}px) scale(${s})`; }
    function home() { const r = box($('.dt-owl')), w = $('.dt-loupe').clientWidth; rest = true; move(r.x + r.w * .62 - w / 2, r.y + r.h * .74 - w / 2, .56); }
    function look(el) { const r = box(el), w = $('.dt-loupe').clientWidth; rest = false; move(Math.min(r.x + r.w + 4, room.clientWidth - w * .3) - w * .43, r.y + r.h + 4 - w * .43, .68); }   // стекло у нижнего угла, текст открыт
    /* красная нить между двумя уликами */
    function thread(still) {
      const a = $$('.dt-bit.found').map(box), o = box($('.dt-board')), t = $('.dt-thread'); t.innerHTML = '';
      if (a.length < 2) return;
      const bw = parseFloat(getComputedStyle($('.dt-board')).borderLeftWidth), p = a.map(r => [r.x + r.w / 2 - o.x - bw, r.y - o.y - bw]);
      // строки разные: нить идёт от нижнего края верхней улики, чтобы не закрывать слова
      if (p[1][1] - p[0][1] > 20) p[0] = [Math.max(a[0].x + 14, Math.min(a[0].x + a[0].w - 14, a[1].x + a[1].w / 2 + 26)) - o.x - bw, p[0][1] + a[0].h];
      t.innerHTML = `<path d="M${p[0]}Q${(p[0][0] + p[1][0]) / 2} ${Math.max(p[0][1], p[1][1]) + (p[1][1] - p[0][1] > 20 ? -2 : 12)} ${p[1]}" fill="none" stroke="#A3203F" stroke-width="3.500" stroke-linecap="round"/>`;
      const l = t.firstChild.getTotalLength();
      if (!still && !api.calm) t.firstChild.animate([{ strokeDasharray: l, strokeDashoffset: l }, { strokeDasharray: l, strokeDashoffset: 0 }], { duration: 420, easing: 'ease-out' });
    }

    /* ---------- шаг 1: место ---------- */
    function tap(i) {
      if (lock || phase !== 'find' || api.isBusy()) return;
      lock = true; const b = $$('.dt-bit')[i]; look(b);
      if (!list[i].hit) return miss(b);
      api.mark(true); found(i);
      if (q.level === 0) { later(solve, 620); return; }
      phase = 'type'; api.note('Улика найдена. Какая это ошибка?');
      later(() => { types(); api.free(); lock = false; }, 300);
    }
    function none() {
      if (lock || phase !== 'find' || api.isBusy()) return;
      lock = true; const b = $('.dt-pick');
      if (q.data.ok) { api.mark(true); b.classList.add('yes'); solve(); }
      else { b.classList.add('bad'); miss(null); }
    }
    function found(i) {
      const all = $$('.dt-bit');
      list.forEach((f, k) => { if (f.hit) all[k].classList.add('found'); });
      thread();
      const text = list.filter(f => f.hit).map(f => f.text.replace(/[,.–\s]+$/, '')).join(' … ');
      $('.dt-clue').innerHTML = `<span>Улика: <b>${text}</b></span>`;
      if (!api.calm) $('.dt-clue').animate([{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' });
    }
    function miss(b) {
      api.mark(false); if (b) b.classList.add('bad'); owl('read');
      later(() => {
        if (q.data.ok) { const n = $('.dt-pick'); n.classList.add('yes'); $('.dt-clue').innerHTML = '<span>Всё верно, ошибки здесь нет</span>'; home(); return; }
        const k = list.findIndex(f => f.hit); found(k); look($$('.dt-bit')[k]);
      }, 700);
      later(() => api.done(), 1750);
    }
    /* ---------- шаг 2: вид ---------- */
    function types() {
      const d = q.data, near = mix((q.stop.types || []).filter(t => t !== d.k)), far = mix(Object.keys(TYPES).filter(t => t !== d.k && !near.includes(t)));
      // виды, которые можно понять двояко, рядом не предлагаем
      const ban = new Set([d.no, d.k === 'od' ? 'up' : '']);
      opts = mix([d.k, ...[...near, ...far].filter(t => !ban.has(t)).slice(0, 2)]);
      const a = $('.dt-acts'); a.innerHTML = '';
      opts.forEach((t, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'dt-pick'; b.textContent = TYPES[t]; b.onclick = () => name(i); a.append(b);
        if (!api.calm) b.animate([{ opacity: 0, transform: 'translateX(30px)' }, { opacity: 1, transform: 'none' }], { duration: 240, delay: i * 60, easing: 'ease-out', fill: 'backwards' });
      });
      if (layer.scrollHeight > layer.clientHeight + 2) layer.scrollTo({ top: layer.scrollHeight, behavior: api.calm ? 'auto' : 'smooth' });
    }
    function name(i) {
      if (lock || phase !== 'type' || api.isBusy() || !opts[i]) return;
      lock = true; const all = $$('.dt-pick'), k = opts.indexOf(q.data.k);
      all.forEach((b, j) => { if (j !== i && j !== k) b.classList.add('off'); });
      if (i === k) { api.mark(true); all[i].classList.add('yes'); solve(); }
      else { api.mark(false); all[i].classList.add('bad'); owl('read'); later(() => all[k].classList.add('yes'), 520); later(() => api.done(), 1500); }
    }
    /* ---------- дело раскрыто: показываем исправление ---------- */
    function solve() {
      phase = 'end'; const board = $('.dt-board'), d = q.data, all = $$('.dt-bit');
      board.style.minHeight = board.offsetHeight + 'px';
      owl('joy', true); home(); layer.scrollTo({ top: 0, behavior: api.calm ? 'auto' : 'smooth' });
      if (d.y) {
        const p = document.createElement('div'); p.className = 'dt-page'; p.innerHTML = em(d.y);
        board.innerHTML = ''; board.append(p);
        if (!api.calm) p.animate([{ transform: 'scale(.9) rotate(-2deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,1.300,.4,1)' });
      } else {
        $('.dt-thread').innerHTML = '';
        list.forEach((f, i) => { const b = all[i]; b.classList.remove('found'); if (!f.hit && !d.ok) return; b.classList.add('new'); if (f.fix) b.innerHTML = `<em>${f.fix}</em>`; if (!api.calm) b.animate([{ transform: 'rotateX(85deg)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); });
      }
      const s = document.createElement('div'); s.className = 'dt-stamp'; s.textContent = d.ok ? 'Всё верно' : 'Дело раскрыто'; $('.dt-clue').style.opacity = 0; $('.dt-book').append(s);
      if (!api.calm) s.animate([{ transform: 'rotate(-6deg) scale(2.400)', opacity: 0 }, { transform: 'rotate(-6deg) scale(.94)', opacity: 1, offset: .7 }, { transform: 'rotate(-6deg)' }], { duration: 380, easing: 'ease-in' });
      burst(board, 30);
      api.done(d.y ? 4000 : 3200);
      // подсказка бывает в две-три строки: доска уступает ей место
      const over = api.top() + 2 - board.getBoundingClientRect().top, gap = $('.dt-desk').getBoundingClientRect().top - board.getBoundingClientRect().bottom;
      if (over > 0) { board.style.transition = 'transform .3s'; board.style.transform = `translateY(${Math.min(over, gap + 6)}px)`; }
      later(() => { if (!api.calm) $('.dt-board').animate([{ opacity: 1 }, { transform: 'translateY(-30px)', opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' }); }, d.y ? 3720 : 2920);
    }
    function timeout() { left = limit; api.note('Лампа почти погасла, но дело ещё открыто. Перечитай предложение'); }

    function burst(el, n) {
      if (api.calm) return; const r = el.getBoundingClientRect(), o = canvas.getBoundingClientRect(), cols = ['#E9A23B', '#A3203F', '#86A570', '#F3B7B4'];
      for (let i = 0; i < n; i++) { const a = rnd(0, 6.3); bits.push({ x: r.left - o.left + r.width / 2 + Math.cos(a) * r.width * .47, y: r.top - o.top + r.height / 2 + Math.sin(a) * r.height * .46, vx: Math.cos(a) * rnd(50, 190), vy: Math.sin(a) * rnd(60, 200) - 110, r: rnd(3, 6), t: 0, life: rnd(.8, 1.4), col: cols[i % 4] }); }
    }
    function key(k) {
      if (lock || !room) return false;
      if (/^[1-9]$/.test(k)) { if (phase === 'type') { if (!opts[k - 1]) return false; name(k - 1); } else { if (!list[k - 1]) return false; tap(k - 1); } return true; }
      if (k === '0' && phase === 'find' && q.level) { none(); return true; }
      const d = { arrowright: 1, arrowdown: 1, arrowleft: -1, arrowup: -1 }[k]; if (!d) return false;
      const a = phase === 'type' ? $$('.dt-pick') : $$('.dt-bit, .dt-pick'), at = a.indexOf(document.activeElement);
      a[at < 0 ? 0 : (at + d + a.length) % a.length].focus(); return true;
    }
    /* ответ за ученика: весь путь до конца дела */
    function auto(ok) {
      const hit = list.findIndex(f => f.hit), bad = list.findIndex(f => !f.hit);
      if (phase === 'type') return name(opts.findIndex(t => (t === q.data.k) === ok));
      if (q.data.ok) return ok ? none() : tap(0);
      if (q.level === 0) return tap(ok ? hit : bad);
      if (!ok && Math.random() < .5) return Math.random() < .5 ? none() : tap(bad);
      tap(hit); later(() => name(opts.findIndex(t => (t === q.data.k) === ok)), 750);
    }

    /* ---------- кабинет на холсте ---------- */
    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt; frame++;
      if (room && frame % 8 === 1) { const r = $('.dt-desk').getBoundingClientRect(), o = canvas.getBoundingClientRect(); deskTo = r.bottom - o.top - Math.min(54, r.height * .4); }
      desk += (deskTo - desk) * Math.min(1, dt * 7);
      if (limit && room && phase !== 'end' && !lock) { left -= dt; const i = $('.dt-bar i'); if (i && frame % 4 === 0) i.style.transform = `scaleX(${Math.max(0, left / limit)})`; if (left <= 0) timeout(); }
      const to = limit && phase !== 'end' ? Math.max(0, 1 - left / limit) : 0; dark += (to - dark) * Math.min(1, dt * 1.6);
      bits.forEach(b => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 340 * dt; }); bits = bits.filter(b => b.t < b.life);
      paint(); raf = requestAnimationFrame(tick);
    }
    function paint() {
      const top = api.top(), wide = W >= 800, m = W / 2;
      const g = c.createLinearGradient(0, 0, 0, desk); g.addColorStop(0, '#FDF8EF'); g.addColorStop(Math.min(.9, top / desk), '#FCF0E7'); g.addColorStop(1, '#F3D5CB');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(163,32,63,.045)'; for (let x = (m % 46) - 46; x < W; x += 46) c.fillRect(x, top, 20, desk - top);
      if (wide && W > 1150) { windowPane(m - 620, top + 10, 130, 190); shelf(m + 470, top + 120); }
      // лампа и её свет
      const sway = api.calm ? 0 : Math.sin(time * .8) * (wide ? 12 : 6), lx = m + sway, ly = top - 4, on = 1 - dark * .8;
      const cone = c.createLinearGradient(0, ly, 0, desk); cone.addColorStop(0, `rgba(255,226,150,${.5 * on})`); cone.addColorStop(1, `rgba(255,226,150,${.1 * on})`);
      c.fillStyle = cone; c.beginPath(); c.moveTo(lx - 26, ly); c.lineTo(lx + 26, ly); c.lineTo(m + Math.min(W * .62, 560) + sway * 3, desk); c.lineTo(m - Math.min(W * .62, 560) + sway * 3, desk); c.fill();
      if (dark > .02) { c.fillStyle = `rgba(67,19,34,${dark * .2})`; c.fillRect(0, top, W, H - top); }
      // стол
      c.fillStyle = '#B97F58'; c.fillRect(0, desk, W, H - desk); c.fillStyle = '#CB9670'; c.fillRect(0, desk, W, 10); c.fillStyle = '#9A6443'; c.fillRect(0, desk + 10, W, 4);
      c.strokeStyle = 'rgba(94,56,36,.18)'; c.lineWidth = 3; c.lineCap = 'round';
      for (let i = 0; i < W / 90; i++) { const x = i * 97 % W, y = desk + 26 + i * 41 % Math.max(20, H - desk - 20); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 34, y + 5, x + 66, y); c.stroke(); }
      bits.forEach(b => { c.globalAlpha = Math.max(0, 1 - b.t / b.life); c.fillStyle = b.col; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fill(); }); c.globalAlpha = 1;
    }
    function windowPane(x, y, w, h) {
      c.fillStyle = '#8A5B3F'; c.fillRect(x - 9, y - 9, w + 18, h + 18); c.fillStyle = '#F7D7C9'; c.fillRect(x, y, w, h);
      c.fillStyle = '#FFF3DC'; c.beginPath(); c.arc(x + w * .68, y + h * .3, 22, 0, 7); c.fill();
      c.fillStyle = '#C9A3A0'; [[0, .62, .3], [.3, .5, .28], [.58, .68, .42]].forEach(([a, b, k]) => c.fillRect(x + w * a, y + h * b, w * k, h * (1 - b)));
      c.fillStyle = '#8A5B3F'; c.fillRect(x + w / 2 - 4, y, 8, h); c.fillRect(x, y + h / 2 - 4, w, 8); c.fillRect(x - 18, y + h + 6, w + 36, 12);
    }
    function shelf(x, y) {
      c.fillStyle = '#8A5B3F'; c.fillRect(x, y, 170, 12);
      [['#A3203F', 24, 78], ['#86A570', 20, 66], ['#E9A23B', 26, 84], ['#6B2A55', 18, 70], ['#F0A070', 24, 60]].reduce((p, [col, w, h]) => { c.fillStyle = col; c.fillRect(p, y - h, w, h); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(p + 4, y - h + 12, w - 8, 5); return p + w + 4; }, x + 14);
    }
    return { begin, ask, stop, key, resize, auto };
  }
};
})();
