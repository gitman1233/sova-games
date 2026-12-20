/* Режим «Фотоохота»: совёнок с фотоаппаратом на лугу, на цветах сидят бабочки с предложениями.
   Ученик наводит рамку на бабочку (нажатием или пальцем) и щёлкает затвором те, где есть нужное средство.
   На лёгком уровне число снимков названо, дальше альбом закрывает сам ученик.
   Данные: q что снимаем, ask то же в винительном падеже, y: [[предложение с *выделением*, почему]], n: [[предложение, почему нет]] */
(() => {
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const bare = s => esc(s).replace(/\*/g, '');
const lit = s => esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>');
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const WINGS = ['#F0A070', '#E9A23B', '#D98A86', '#A9C393', '#C38BAE'];
const fly = col => `<svg class="ph-fly" viewBox="0 0 44 40" aria-hidden="true"><g class="wl"><path d="M21 20C14 2 2 2 3 13c1 7 9 10 18 8zM21 21C11 20 5 27 9 33c4 5 11-2 12-11z" fill="${col}"/><circle cx="9" cy="11" r="2.600" fill="#FFF6E4"/><circle cx="12" cy="30" r="2" fill="#FFF6E4"/></g><g class="wr"><path d="M23 20C30 2 42 2 41 13c-1 7-9 10-18 8zM23 21c10-1 16 6 12 12-4 5-11-2-12-11z" fill="${col}"/><circle cx="35" cy="11" r="2.600" fill="#FFF6E4"/><circle cx="32" cy="30" r="2" fill="#FFF6E4"/></g><path d="M22 12v18M22 13q-2-6-6-8M22 13q2-6 6-8" fill="none" stroke="#431322" stroke-width="2.400" stroke-linecap="round"/></svg>`;

window.MODE = {
  help: 'Наведи рамку на бабочку и нажми на затвор',
  mapHint: 'Выбери луг и отправляйся на фотоохоту',
  dom: true,
  icon(done) {
    const pic = (x, y, r, on, i) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-20" y="-23" width="40" height="46" rx="4" fill="#fff" stroke="#E9C6BD" stroke-width="2"/><rect x="-15" y="-18" width="30" height="28" rx="2" fill="${on ? ['#CFE0BF', '#FBE0CF', '#F9DDE0'][i] : '#F6EBE4'}"/>${on ? `<g transform="translate(0 -4)"><path d="M-1 0C-6-11-13-9-12-3c1 4 6 5 11 3zM1 0C6-11 13-9 12-3c-1 4-6 5-11 3zM-1 1c-6 0-9 4-6 7s6-2 6-7zM1 1c6 0 9 4 6 7s-6-2-6-7z" fill="${['#A3203F', '#E9A23B', '#6B2A55'][i]}"/></g>` : '<path d="M-6-4h12M0-10v12" stroke="#E3C4B4" stroke-width="3" stroke-linecap="round"/>'}</g>`;
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="111" rx="40" ry="5" fill="#F3DCD2"/>${pic(28, 34, -12, done[0], 0)}${pic(90, 34, 12, done[2], 2)}${pic(59, 28, 0, done[1], 1)}<path d="M44 60l5-8h20l5 8z" fill="#7C1631"/><rect x="19" y="59" width="80" height="48" rx="11" fill="#A3203F"/><path d="M19 76h80v10H19z" fill="#7C1631"/><circle cx="59" cy="83" r="19" fill="#FFF6E4"/><circle cx="59" cy="83" r="14" fill="#6B2A55"/><circle cx="54" cy="78" r="4.500" fill="#F3B7B4"/><rect x="80" y="64" width="12" height="7" rx="3" fill="#E9A23B"/></svg>`;
  },
  prompt: d => `<span class="ph-ask">Сними ${esc(d.ask)}</span>`,
  solution: d => `<span style="display:block;font-weight:600;font-size:.88em">${esc(d.q[0].toUpperCase() + d.q.slice(1))}:</span>${d.y.map(p => `<span style="display:block;margin-top:3px">${lit(p[0])}</span>`).join('')}`,
  check(d) {
    const all = [...d.y, ...d.n].map(p => bare(p[0]));
    if (!d.q || !d.ask) return 'не сказано, что снимать';
    if (!d.y.length || d.n.length < 1 || all.length < 3 || all.length > 5) return 'бабочек должно быть от трёх до пяти: ' + all.length;
    if (new Set(all).size !== all.length) return 'предложения повторяются';
    const long = all.find(s => s.length > 84); if (long) return 'слишком длинно: ' + long;
    const raw = d.y.find(p => !/\*.+\*/.test(p[0]) || !p[1]); if (raw) return 'не выделено средство: ' + raw[0];
    const dot = all.find(s => !/[.!?…]$/.test(s)); if (dot) return 'нет точки: ' + dot;
    return null;
  },
  css: `
  @media(max-width:480px){#mapTitle{font-size:6.9vw}#map .head-owl{width:76px}.map-head{gap:12px}}
  .ph-ask{display:block;font-size:min(1em,7vw)}
  .ph{position:absolute;inset:0;overflow:hidden}
  .ph-field{position:absolute;left:0;right:0;top:0;bottom:88px;overflow:hidden auto;overscroll-behavior:contain}
  .ph-in{position:relative;min-height:100%}
  .ph-card{position:absolute;left:0;top:0;display:flex;align-items:center;gap:8px;padding:8px 13px 8px 7px;min-height:56px;border-radius:20px;background:#FFFDF8;box-shadow:inset 0 0 0 2px #F1D9C9,0 5px 14px rgba(94,56,36,.16);text-align:left;font-weight:700;font-size:17px;line-height:1.27;will-change:transform;touch-action:inherit}
  .ph-card em{font-style:normal;color:var(--wine);background:linear-gradient(transparent 62%,#FBD9B0 62%)}
  .ph-fly{flex:none;width:42px;height:38px;overflow:visible}
  .ph-fly .wl,.ph-fly .wr{transform-origin:22px 20px;animation:phFlap 1.7s infinite alternate ease-in-out}
  .air .ph-fly .wl,.air .ph-fly .wr{animation-duration:.34s}
  @keyframes phFlap{to{transform:scaleX(.55)}}
  .ph-card.got{background:#EFF5E6;box-shadow:inset 0 0 0 3px #86A570}
  .ph-card.need{background:#FFF6E0;box-shadow:inset 0 0 0 3px #E9A23B}
  .ph-card.miss{background:#F1E6E1;color:#8B6A72}
  .ph-frame{position:absolute;left:0;top:0;z-index:8;pointer-events:none;opacity:0;transition:opacity .2s}
  .ph-frame.on{opacity:1}
  .ph-frame i{position:absolute;width:24px;height:24px;border:4px solid var(--wine)}
  .ph-frame i:nth-child(1){left:0;top:0;border-right:0;border-bottom:0;border-radius:9px 0 0}.ph-frame i:nth-child(2){right:0;top:0;border-left:0;border-bottom:0;border-radius:0 9px 0 0}
  .ph-frame i:nth-child(3){left:0;bottom:0;border-right:0;border-top:0;border-radius:0 0 0 9px}.ph-frame i:nth-child(4){right:0;bottom:0;border-left:0;border-top:0;border-radius:0 0 9px}
  .ph-foot{position:absolute;left:0;right:0;bottom:0;height:88px;z-index:9;display:flex;align-items:center;justify-content:flex-end;gap:14px;max-width:860px;margin:auto;padding:0 14px calc(4px + env(safe-area-inset-bottom)) 108px;pointer-events:none}
  .ph-foot>*{pointer-events:auto}
  .ph-shut{width:70px;height:70px;border-radius:50%;background:radial-gradient(circle,#A3203F 0 25px,#FFF 26px 30px,#A3203F 31px);box-shadow:0 4px 12px rgba(124,22,49,.3);transition:transform .12s,filter .2s;margin:auto}
  .ph-shut:active{transform:scale(.92)}
  .ph-shut[aria-disabled=true]{filter:saturate(.35) opacity(.75)}
  .ph-album{position:relative;min-width:112px;height:60px;border-radius:17px;padding:4px 12px 4px 42px;background:var(--blush);color:var(--deep);font-weight:800;font-size:16px;line-height:1.15;box-shadow:0 3px 0 #EBC4BB;text-align:left;transition:background .2s,color .2s}
  .ph-album::before{content:"";position:absolute;left:10px;top:13px;width:25px;height:33px;border-radius:4px 7px 7px 4px;background:linear-gradient(90deg,#7C1631 0 6px,#A3203F 6px)}
  .ph-album::after{content:"";position:absolute;left:19px;top:20px;width:12px;height:9px;border-radius:2px;background:#FFF6E4}
  .ph-album.ready{background:var(--leaf-dark);color:#fff;box-shadow:0 3px 0 #48633A}
  .ph-album.info{cursor:default}
  .ph-flash{position:absolute;inset:0;z-index:10;background:#fff;pointer-events:none}
  .ph-shot{position:absolute;left:0;top:0;z-index:11;width:190px;padding:9px 9px 20px;background:#fff;border-radius:6px;box-shadow:0 10px 26px rgba(67,19,34,.28);pointer-events:none}
  .ph-shot div{min-height:92px;display:flex;align-items:center;justify-content:center;text-align:center;padding:8px;background:linear-gradient(#FBE6DF,#DCE8CE);border-radius:3px;font-weight:700;font-size:14px;line-height:1.25}
  .ph-shot.blur div{filter:blur(3.500px)}
  .ph-shot b{position:absolute;left:0;right:0;bottom:1px;text-align:center;font-size:13px;color:var(--soft)}
  @media(max-height:640px){.ph-card{font-size:16px;padding-top:6px;padding-bottom:6px}.ph-foot{height:80px}.ph-field{bottom:80px}.ph-shut{width:64px;height:64px}}
  @media(min-width:700px){.ph-card{font-size:18px;padding:12px 18px 12px 12px}.ph-foot{justify-content:center;gap:28px;padding-left:14px}.ph-shut{margin:0}}`,

  create(canvas, api) {
    const c = canvas.getContext('2d'), L = api.layer;
    const pic = n => { const i = new Image(); i.src = api.img(n); return i; };
    const P = { think: pic('think'), joy: pic('joy'), wave: pic('wave') };
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, q = null, cards = [], aim = null, state = '', limit = 0, left = 0, timers = [], dusk = 0, swapAt = 0, sparks = [];
    const frame = { x: 0, y: 0, w: 0, h: 0 }, owl = { pose: 'think', hop: 0, flash: 0 };
    const rnd = i => { const s = Math.sin(i * 91.7 + 4.3) * 43758.5; return s - Math.floor(s); };
    const later = (f, ms) => timers.push(setTimeout(f, ms));
    const $ = s => L.querySelector(s);

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      if (cards.length) place(true);
    }
    function begin() { clear(); resize(); owl.pose = 'think'; dusk = 0; sparks = []; prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
    function clear() { timers.forEach(clearTimeout); timers = []; L.innerHTML = ''; cards = []; q = null; aim = null; state = ''; }
    function stop() { cancelAnimationFrame(raf); clear(); }

    /* подсказка в две-три строки увеличивает зону слова: сдвигаем луг под неё, карточки остаются на местах */
    function say(t) { if (t !== undefined) api.note(t); const y = Math.round(api.top() - canvas.getBoundingClientRect().top), was = parseFloat(L.style.top) || y; if (Math.abs(y - was) < 1) return; L.style.top = y + 'px'; cards.forEach(k => { k.y -= y - was; }); place(false); }
    const known = () => q.level === 0;
    const found = () => cards.filter(k => k.got).length;
    function ask(n) {
      timers.forEach(clearTimeout); timers = []; q = n; aim = null; state = 'play'; owl.pose = 'think'; swapAt = 7;
      const d = n.data; if (d.h0 === undefined) d.h0 = d.h; d.h = d.h0;
      const list = shuffle([...d.y.map(p => ({ p, ok: true })), ...d.n.map(p => ({ p, ok: false }))]), tint = Math.random() * 5 | 0;
      L.innerHTML = `<div class="ph${n.level ? ' air' : ''}"><div class="ph-field"><div class="ph-in">${list.map((x, i) => `<button type="button" class="ph-card">${fly(WINGS[(i + tint) % 5])}<span>${bare(x.p[0])}</span></button>`).join('')}<div class="ph-frame"><i></i><i></i><i></i><i></i></div></div></div>
        <div class="ph-foot"><button type="button" class="ph-shut" aria-label="Затвор" aria-disabled="true"></button><button type="button" class="ph-album"></button></div></div>`;
      L.scrollTop = 0;
      const els = [...L.querySelectorAll('.ph-card')];
      cards = list.map((x, i) => ({ ...x, el: els[i], i, slot: i, x: 0, y: 0, w: 0, h: 0, seed: Math.random() * 6, lift: 0 }));
      els.forEach((el, i) => { el.onclick = e => { if (e.detail === 0) pickCard(cards[i], true); }; });   // клавиатура: Enter и пробел
      /* затвор ловим по касанию: сразу после ведения пальцем браузер иногда не присылает click */
      $('.ph-shut').onpointerdown = e => { e.preventDefault(); shoot(); };
      $('.ph-shut').onclick = e => { if (e.detail === 0) shoot(); };
      $('.ph-album').onclick = closeAlbum;
      const f = $('.ph-field'); f.addEventListener('pointerdown', down); f.addEventListener('pointermove', move);
      place(true);
      const len = list.reduce((s, x) => s + x.p[0].length, 0);
      limit = n.level === 2 && !api.calm ? 26 + len / 7 : 0; left = limit;
      album();
      if (known()) say((n.index ? '' : 'Нажми на бабочку, потом на затвор. ') + (d.y.length > 1 ? 'Нужны два снимка' : 'Нужен один снимок'));
      else say(n.index ? 'Один снимок или два, решай сам' : 'Сними всё подходящее и закрой альбом');
    }
    /* места: на телефоне столбиком, на компьютере в два-три ряда */
    let slots = [], cw = 0;
    function place(jump) {
      const f = $('.ph-field'); if (!f) return;
      const box = Math.min(W, 1120), cols = box < 640 ? 1 : box < 980 ? 2 : 3, n = cards.length;
      cw = cols === 1 ? Math.min(W - 24, 400) : Math.min(350, (box - 60) / cols - 30);
      cards.forEach(k => { k.el.style.width = cw + 'px'; k.w = cw; k.h = k.el.offsetHeight; });
      const tall = Math.max(...cards.map(k => k.h)), rows = Math.ceil(n / cols), sum = cards.reduce((s, k) => s + k.h, 0), need = cols === 1 ? sum + n * 7 + 6 : rows * (tall + 7) + 10, room = f.clientHeight;
      $('.ph-in').style.height = Math.max(room, need) + 'px';
      f.style.touchAction = need > room + 2 ? 'pan-y' : 'none';
      const fh = Math.max(room, need), step = Math.min((fh - 8) / rows, cols === 1 ? 128 : 190), y0 = (fh - step * rows) / 2;
      slots = Array.from({ length: n }, (_, i) => {
        const r = i / cols | 0, inRow = Math.min(cols, n - r * cols), k = i % cols;
        const x = cols === 1 ? W / 2 + (i % 2 ? 1 : -1) * Math.min(30, (W - cw) / 2 - 6) : W / 2 + (k - (inRow - 1) / 2) * (box / cols);
        return { x, y: y0 + step * (r + .5) + (cols > 1 ? (k % 2 ? 16 : -16) : 0) };
      });
      if (cols === 1) {                                            // столбик: высота у карточек разная, раскладываем по порядку
        const gap = Math.min(54, (fh - sum) / (n + .4)); let y = (fh - sum - gap * (n - 1)) / 2;
        cards.slice().sort((a, b) => a.slot - b.slot).forEach(k => { slots[k.slot].y = y + k.h / 2; y += k.h + gap; });
      }
      if (jump) cards.forEach(k => { const s = slots[k.slot]; k.x = s.x; k.y = s.y; });
      sit();
    }
    function sit() {                                               // ставим карточки туда, где они сейчас летят
      const amp = !q || !q.level || api.calm ? 0 : q.level, sx = Math.min(amp * 9, Math.max(2, (W - cw) / 2 - 2));
      cards.forEach(k => {
        k.px = k.x - k.w / 2 + (amp ? Math.sin(time * .8 + k.seed) * Math.min(sx, 18) : 0);
        k.px = Math.max(4, Math.min(W - k.w - 4, k.px));
        k.py = k.y - k.h / 2 + (amp ? Math.sin(time * 1.5 + k.seed * 2) * 3 : 0) - k.lift * 8;
        k.el.style.transform = `translate(${k.px.toFixed(1)}px,${k.py.toFixed(1)}px)${k.lift > .02 ? ` scale(${1 - k.lift * .05})` : ''}`;
      });
    }

    const busy = () => state !== 'play' || api.isBusy();
    function near(e) {
      const r = $('.ph-in').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      let best = null, d = 34;
      cards.forEach(k => { if (k.got) return; const dx = Math.max(k.px - x, 0, x - k.px - k.w), dy = Math.max(k.py - y, 0, y - k.py - k.h), m = Math.hypot(dx, dy); if (m < d) { d = m; best = k; } });
      return best;
    }
    function down(e) { if (busy()) return; const k = near(e); if (k) pickCard(k, true); }
    function move(e) { if (busy() || !(e.buttons & 1) && e.pointerType === 'mouse') return; const k = near(e); if (k && k !== aim) pickCard(k, false); }
    function pickCard(k, tap) {                                    // первое нажатие наводит рамку, второе снимает
      if (busy() || k.got) return;
      if (k === aim) { if (tap) shoot(); return; }
      if (!aim) Object.assign(frame, { x: k.px - 40, y: k.py - 30, w: k.w + 80, h: k.h + 60 });
      aim = k; cards.forEach(x => { x.el.style.zIndex = x === k ? 3 : ''; }); if (!tap) k.el.scrollIntoView({ block: 'nearest' });
      $('.ph-frame').classList.add('on'); $('.ph-shut').setAttribute('aria-disabled', 'false');
    }
    function unaim() { aim = null; const f = $('.ph-frame'); if (f) { f.classList.remove('on'); $('.ph-shut').setAttribute('aria-disabled', 'true'); } }

    function album() {
      const b = $('.ph-album'), k = found(); if (!b) return;
      b.classList.toggle('info', known());
      b.innerHTML = known() ? `${k} из ${q.data.y.length}` : k ? 'Готово' : 'Альбом пуст';
      b.classList.toggle('ready', !known() && k > 0);
    }
    function shoot() {
      if (busy()) return;
      if (!aim) { say('Сначала наведи рамку на бабочку'); return; }
      const k = aim; unaim(); owl.flash = 1;
      if (!api.calm) { const f = document.createElement('div'); f.className = 'ph-flash'; $('.ph').append(f); f.animate([{ opacity: 0 }, { opacity: .55, offset: .2 }, { opacity: 0 }], { duration: 380 }).onfinish = () => f.remove(); }
      api.mark(k.ok); print(k);
      if (!k.ok) {
        state = 'shown'; k.el.classList.add('miss'); owl.pose = 'wave';
        q.data.h = q.data.h0 + (k.p[1] ? ` А этот снимок лишний: ${k.p[1].replace(/^[А-ЯЁ](?=[а-яё ])/, x => x.toLowerCase())}` : '');
        reveal(); later(() => api.done(), 1900); return;
      }
      k.got = true; k.el.classList.add('got'); k.el.lastChild.innerHTML = lit(k.p[0]); k.el.tabIndex = -1; owl.hop = 1;
      album(); glitter(k);
      if (known() && found() === q.data.y.length) win();
      else { state = 'wait'; later(() => { state = 'play'; api.free(); say(known() ? 'Есть! Нужен ещё один снимок' : 'Есть! Ищи ещё или закрывай альбом'); }, 520); }
    }
    function closeAlbum() {
      if (busy() || known()) return;
      if (!found()) { say('Альбом пуст. Сделай хотя бы один снимок'); return; }
      unaim();
      const all = found() === q.data.y.length; api.mark(all);
      if (all) win();
      else { state = 'shown'; owl.pose = 'wave'; reveal(); say('Одна бабочка осталась без снимка'); later(() => api.done(), 1900); }
    }
    function reveal() { cards.forEach(k => { if (k.ok && !k.got) { k.el.classList.add('need'); k.el.lastChild.innerHTML = lit(k.p[0]); } }); }
    function win() { state = 'shown'; owl.pose = 'joy'; owl.hop = 1; const t = Math.max(1600, q.data.h.length * 27); api.done(t); say(); }
    function print(k) {                                            // карточка снимка летит в альбом, лишняя выходит размытой
      const e = document.createElement('div'), a = $('.ph').getBoundingClientRect(), b = $('.ph-album').getBoundingClientRect();
      e.className = 'ph-shot' + (k.ok ? '' : ' blur'); e.innerHTML = `<div>${bare(k.p[0])}</div>${k.ok ? '' : '<b>Размыто</b>'}`; $('.ph').append(e);
      const x = Math.max(8, Math.min(W - 198, k.px + k.w / 2 - 95)), y = Math.max(6, k.py - $('.ph-field').scrollTop - 50), tx = b.left - a.left - 60, ty = b.top - a.top - 60, at = (px, py, r, s) => `translate(${px}px,${py}px) rotate(${r}deg) scale(${s})`;
      if (api.calm) { later(() => e.remove(), k.ok ? 500 : 1300); e.style.transform = at(x, y, 0, 1); return; }
      const path = k.ok ? [{ transform: at(x, y + 20, 0, .7), opacity: 0 }, { transform: at(x, y, -4, 1), opacity: 1, offset: .25 }, { transform: at(x, y, -4, 1), opacity: 1, offset: .5 }, { transform: at(tx, ty, 14, .2), opacity: .6 }]
        : [{ transform: at(x, y + 20, 0, .7), opacity: 0 }, { transform: at(x, y, 5, 1), opacity: 1, offset: .15 }, { transform: at(x + 4, y + 4, 8, 1), opacity: 1, offset: .75 }, { transform: at(x + 30, y + 130, 34, .9), opacity: 0 }];
      e.animate(path, { duration: k.ok ? 950 : 1500, easing: 'ease-in-out' }).onfinish = () => e.remove();
    }
    function glitter(k) {
      if (api.calm) return;
      const t = api.top() - canvas.getBoundingClientRect().top;
      for (let i = 0; i < 16; i++) sparks.push({ x: k.px + Math.random() * k.w, y: t + k.py - $('.ph-field').scrollTop + (Math.random() > .5 ? 0 : k.h), vx: (Math.random() - .5) * 120, vy: -40 - Math.random() * 110, t: 0, a: Math.random() * 6, col: ['#E9A23B', '#F3B7B4', '#A3203F', '#86A570'][i % 4] });
    }
    function night() {                                             // солнце село: то же задание, без штрафа
      cards.forEach(k => { k.got = false; k.el.classList.remove('got'); k.el.lastChild.innerHTML = bare(k.p[0]); k.el.tabIndex = 0; });
      left = limit; unaim(); album(); say('Солнце село. Утром бабочки вернулись, задание то же');
    }

    function key(k) {
      if (state !== 'play') return false;
      const free = cards.filter(x => !x.got).sort((a, b) => a.y - b.y || a.x - b.x), at = free.indexOf(aim);
      if (k === 'arrowdown' || k === 'arrowright') pickCard(free[(at + 1) % free.length], false);
      else if (k === 'arrowup' || k === 'arrowleft') pickCard(free[(at < 1 ? free.length : at) - 1], false);
      else if (/^[1-5]$/.test(k) && free[k - 1]) pickCard(free[k - 1], false);
      else if ((k === ' ' || k === 'enter') && aim) shoot();
      else return false;
      return true;
    }
    function auto(ok) {
      const d = q.data, k = cards.find(x => !x.got && x.ok === !!ok);
      if (!k) { $('.ph-album').click(); return; }
      pickCard(k, false);
      later(() => $('.ph-shut').click(), 260);
      if (ok && (!known() || d.y.length > found() + 1)) { const go = () => { if (!q || q.data !== d || state === 'shown') return; if (state === 'play' && !api.isBusy() && k.got) auto(true); else setTimeout(go, 120); }; setTimeout(go, 700); }
    }

    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
      if (limit && state === 'play' && !document.hidden) { left -= dt; if (left <= 0) night(); }
      const late = limit && state ? 1 - left / limit : 0; dusk += (late - dusk) * Math.min(1, dt * 2.5);
      if (q && q.level === 2 && !api.calm && state === 'play') {   // раз в несколько секунд две бабочки меняются местами
        swapAt -= dt;
        if (swapAt <= 0) { swapAt = 6; const can = cards.filter(k => !k.got && k !== aim); if (can.length > 1) { const a = can[Math.random() * can.length | 0], b = can.filter(x => x !== a).sort((x, y) => Math.hypot(x.x - a.x, x.y - a.y) - Math.hypot(y.x - a.x, y.y - a.y))[0]; [a.slot, b.slot] = [b.slot, a.slot]; a.el.style.zIndex = 2; place(false); } }
      }
      cards.forEach(k => { const s = slots[k.slot]; if (!s) return; const dx = s.x - k.x, dy = s.y - k.y, v = Math.min(1, dt * 1.9); k.x += dx * v; k.y += dy * v; k.lift += (Math.min(1, Math.hypot(dx, dy) / 40) - k.lift) * Math.min(1, dt * 5); });
      sit();
      if (aim) {
        const v = api.calm ? 1 : Math.min(1, dt * 12), g = 7, f = $('.ph-frame');
        frame.x += (aim.px - g - frame.x) * v; frame.y += (aim.py - g - frame.y) * v; frame.w += (aim.w + g * 2 - frame.w) * v; frame.h += (aim.h + g * 2 - frame.h) * v;
        f.style.transform = `translate(${frame.x}px,${frame.y}px)`; f.style.width = frame.w + 'px'; f.style.height = frame.h + 'px';
      }
      owl.hop = Math.max(0, owl.hop - dt * 1.1); owl.flash = Math.max(0, owl.flash - dt * 3);
      sparks.forEach(b => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 260 * dt; b.a += dt * 5; }); sparks = sparks.filter(b => b.t < 1.1);
      draw(); raf = requestAnimationFrame(tick);
    }

    /* ---------- рисование ---------- */
    const mix = (a, b, t) => `rgb(${a.map((v, i) => v + (b[i] - v) * t | 0)})`;
    function draw() {
      const top = api.top() - canvas.getBoundingClientRect().top, hy = top + (H - top) * .42, g = c.createLinearGradient(0, 0, 0, hy + 60);
      g.addColorStop(0, '#FDF8EF'); g.addColorStop(.55, mix([253, 240, 230], [252, 222, 205], dusk)); g.addColorStop(1, mix([251, 226, 214], [246, 196, 176], dusk));
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      const sx = limit ? W * (.24 + .56 * dusk) : W * .8, sy = limit ? top + 26 + (hy - top) * dusk * dusk : top + 34;
      c.fillStyle = 'rgba(233,162,59,.15)'; c.beginPath(); c.arc(sx, sy, 56, 0, 7); c.fill(); c.fillStyle = mix([240, 184, 94], [232, 138, 88], dusk); c.beginPath(); c.arc(sx, sy, 34, 0, 7); c.fill();
      peaks(hy + 12, 74, 210, '#F3D2C8', 1); peaks(hy + 26, 48, 150, '#EBC0B8', 5);
      c.fillStyle = '#CFE0D6'; c.fillRect(0, hy + 20, W, 60);      // озеро
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.lineCap = 'round';
      for (let i = 0; i < 9; i++) { const x = (rnd(i) * W + (api.calm ? 0 : time * 6)) % (W + 60) - 30, y = hy + 30 + i % 3 * 11; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 26, y); c.stroke(); }
      meadow(hy + 62, 14, 190, '#CBDCB2', .5); meadow(hy + 100, 12, 260, '#B9D09C', 2.2);
      stalks(top);
      const gy = H - 40; meadow(gy - 24, 8, 170, '#9DBB86', 1);
      c.fillStyle = '#86A570'; c.fillRect(0, gy - 4, W, 60);
      blooms(gy);
      owlet();
      sparks.forEach(b => { c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.globalAlpha = 1 - b.t / 1.1; c.fillStyle = b.col; c.beginPath(); c.ellipse(0, 0, 6, 3.500, 0, 0, 7); c.fill(); c.restore(); });
    }
    function peaks(y, amp, len, col, ph) { c.fillStyle = col; c.beginPath(); c.moveTo(0, y + 40); for (let x = 0; x <= W + 30; x += 30) c.lineTo(x, y - amp * Math.abs(Math.sin(x / len + ph)) * (.6 + .4 * rnd(Math.floor(x / 120) + ph))); c.lineTo(W, y + 40); c.fill(); }
    function meadow(y, amp, len, col, ph) { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 16; x += 16) c.lineTo(x, y - Math.sin(x / len + ph) * amp); c.lineTo(W, H); c.fill(); }
    function flower(x, y, r, col, a) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; for (let i = 0; i < 7; i++) { c.rotate(Math.PI * 2 / 7); c.beginPath(); c.ellipse(0, -r * .66, r * .3, r * .44, 0, 0, 7); c.fill(); } c.fillStyle = '#FFE3AE'; c.beginPath(); c.arc(0, 0, r * .34, 0, 7); c.fill(); c.restore(); }
    function stalks(top) {                                         // на лёгком уровне бабочки сидят на больших цветах
      if (!q || q.level) return;
      cards.forEach(k => {
        const x = k.px + 27, y = top + k.py + k.h / 2 - $('.ph-field').scrollTop, sway = api.calm ? 0 : Math.sin(time * 1.1 + k.seed) * 3;
        c.strokeStyle = '#7F9E69'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 4, y); c.quadraticCurveTo(x - 22 + sway, (y + H) / 2, x - 8 + k.i * 7, H); c.stroke();
        flower(x, y, Math.min(54, k.h * .5 + 18), ['#F3B7B4', '#F6CFA6', '#EDB7C8', '#F7D9A0', '#E8B3A6'][k.i % 5], k.seed + sway * .01);
      });
    }
    function blooms(gy) {
      const all = Math.round(Math.min(40, W / 18)), n = Math.max(3, Math.round(all * api.progress()));
      for (let i = 0; i < n; i++) {
        const x = (rnd(i + 7) * .97 + .015) * W, y = gy + 6 + rnd(i + 50) * 28, h = 12 + rnd(i + 80) * 14, sw = api.calm ? 0 : Math.sin(time * 1.6 + i) * 2;
        c.strokeStyle = '#5F7F4C'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + sw, y - h); c.stroke();
        flower(x + sw, y - h, 8, ['#A3203F', '#E9A23B', '#F0A070', '#FDF8EF', '#6B2A55'][i % 5], i);
      }
    }
    function owlet() {
      const p = P[owl.pose]; if (!p.width) return;
      const h = H < 620 ? 88 : W < 700 ? 102 : 138, w = h * p.width / p.height, x = W < 700 ? 56 : W / 2 - Math.min(W * .36, 330), y = H - 12, b = api.calm ? 0 : Math.sin(time * 2.4) * .012, jump = api.calm ? 0 : Math.abs(Math.sin((1 - owl.hop) * Math.PI * 2)) * owl.hop * 24;
      c.fillStyle = 'rgba(67,19,34,.13)'; c.beginPath(); c.ellipse(x, y, w * .4, 5, 0, 0, 7); c.fill();
      c.save(); c.translate(x, y - jump); c.scale(1 - b, 1 + b); c.drawImage(p, -w / 2, -h, w, h);
      const s = h / 130, cx = w * ({ think: -.02, joy: -.02, wave: .1 }[owl.pose]), cy = -h * .33;      // фотоаппарат на ремешке
      c.strokeStyle = '#6B2A55'; c.lineWidth = 3.500 * s; c.beginPath(); c.moveTo(cx - 22 * s, cy - 8 * s); c.quadraticCurveTo(cx - 26 * s, cy - 24 * s, cx - 17 * s, cy - 31 * s); c.moveTo(cx + 22 * s, cy - 8 * s); c.quadraticCurveTo(cx + 27 * s, cy - 24 * s, cx + 19 * s, cy - 31 * s); c.stroke();
      c.translate(cx, cy); c.scale(s, s);
      c.fillStyle = '#431322'; rr(-11, -18, 22, 10, 4); c.fill(); c.fillStyle = '#5B2338'; rr(-24, -12, 48, 31, 7); c.fill(); c.fillStyle = '#F3B7B4'; c.fillRect(-24, -2, 48, 4);
      c.fillStyle = '#FFF6E4'; c.beginPath(); c.arc(0, 4, 12, 0, 7); c.fill(); c.fillStyle = '#6B2A55'; c.beginPath(); c.arc(0, 4, 8.500, 0, 7); c.fill(); c.fillStyle = '#F3B7B4'; c.beginPath(); c.arc(-3, 1, 2.600, 0, 7); c.fill();
      c.fillStyle = '#E9A23B'; rr(12, -9, 8, 5, 2); c.fill();
      if (owl.flash > 0 && !api.calm) { c.globalAlpha = owl.flash; c.fillStyle = '#FFF3D6'; c.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 10 : 34, a = i * Math.PI / 8; c.lineTo(16 + Math.cos(a) * r, -8 + Math.sin(a) * r); } c.fill(); }
      c.restore();
    }
    function rr(x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    return { begin, ask, stop, key, resize, auto };
  }
};
})();
