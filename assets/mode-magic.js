/* Режим «Фокусник»: словосочетание ныряет в волшебную шляпу, заклинание ученика решает, что из неё появится */
(() => {
'use strict';
const LINK = { с: 'согласование', у: 'управление', п: 'примыкание' };
/* виды заданий: {p,f,t,a,x} замена, {p,k} узнать связь, {w,m} найти главное слово */
const kind = d => d.w ? 'main' : d.k ? 'link' : 'swap';
const phrase = d => d.w ? d.w.join(' ') : d.p;
const answer = d => d.w ? d.w[d.m] : d.k ? LINK[d.k] : d.a;
const crown = d => d.w.map((w, i) => i === d.m ? `<em>${w}</em>` : w).join(' ');
const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* цилиндр совёнка и его место на каждом спрайте (проценты от картинки) */
const HATS = { think: [40, 14, 56, -15], joy: [54, 11, 42, 3], read: [53, 11, 54, -2], wave: [53, 11, 50, 6] };
const TOP = '<svg class="mg-top" viewBox="0 0 120 90" aria-hidden="true"><path d="M28 10c10-6 54-6 64 0l-6 56H34z" fill="#431322"/><path d="M33 52h54l-2 16H35z" fill="#A3203F"/><path d="M38 14l3 34" stroke="#7A4A57" stroke-width="5" stroke-linecap="round"/><path d="M6 70c10-8 98-8 108 0 4 8-20 14-54 14S2 78 6 70z" fill="#431322"/><path d="M18 73c16-4 68-4 84 0" fill="none" stroke="#7A4A57" stroke-width="3" stroke-linecap="round"/></svg>';
const WAND = '<svg class="mg-wand" viewBox="0 0 100 100" aria-hidden="true"><path d="M14 86L72 28" stroke="#431322" stroke-width="9" stroke-linecap="round"/><path d="M14 86l10-10" stroke="#E9A23B" stroke-width="9" stroke-linecap="round"/><path d="M78 4l5 13 13 1-10 9 4 13-12-7-12 7 4-13-10-9 13-1z" fill="#E9A23B"/></svg>';
/* большая шляпа: задняя стенка отдельно, чтобы карточка пряталась внутрь */
const BACK = '<svg class="mg-hat back" viewBox="0 0 240 190" aria-hidden="true"><ellipse cx="120" cy="34" rx="112" ry="26" fill="#2C0B16"/><ellipse cx="120" cy="36" rx="82" ry="15" fill="#A3203F"/></svg>';
const FRONT = '<svg class="mg-hat front" viewBox="0 0 240 190" aria-hidden="true"><path d="M30 158h180l-12 30H42z" fill="#F3CF8E"/><path d="M62 158h30l-4 30H56zM120 158h30l2 30h-32zM180 158h30l-12 30h-14z" fill="#A3203F"/><path d="M26 150h188v10H26z" fill="#E9A23B"/><path d="M40 40c22 14 138 14 160 0l-14 112c-20 8-112 8-132 0z" fill="#431322"/><path d="M44 74c30 14 122 14 152 0l-3 24c-34 14-112 14-146 0z" fill="#A3203F"/><path d="M58 62l10 80" stroke="#7A4A57" stroke-width="7" stroke-linecap="round" opacity=".7"/><path d="M120 76l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#E9A23B"/><path d="M8 34c0 16 50 28 112 28s112-12 112-28c0 24-50 38-112 38S8 58 8 34z" fill="#5E2233"/><path d="M8 34c0 16 50 28 112 28s112-12 112-28" fill="none" stroke="#8A5B6B" stroke-width="3"/></svg>';
/* то, что выскакивает вместо нужного */
const ODD = [
  '<svg viewBox="0 0 80 80"><path d="M24 8h26v34c10 4 22 6 22 18v8H20z" fill="#8A5B3F"/><path d="M18 66h56v8H18z" fill="#431322"/><path d="M24 8h26v9H24z" fill="#C99A6E"/><path d="M38 26h12M38 35h12" stroke="#F3CF8E" stroke-width="3" stroke-linecap="round"/></svg>',
  '<svg viewBox="0 0 80 80"><path d="M10 48c0 18 16 24 32 24s28-8 28-24c-8 4-14 4-18 0-14-6-34-6-42 0z" fill="#F6C65B"/><circle cx="32" cy="28" r="18" fill="#F6C65B"/><path d="M14 28c-10-2-12 8-2 10l8-2z" fill="#E58A4F"/><circle cx="28" cy="24" r="3.500" fill="#431322"/><path d="M40 54c8 6 16 4 20-2" fill="none" stroke="#D99A2B" stroke-width="4" stroke-linecap="round"/></svg>',
  '<svg viewBox="0 0 80 80"><path d="M32 70V22c0-12 18-12 18 0v48z" fill="#7F9E69"/><path d="M34 48H22c-8 0-10-6-10-18 0-6 8-6 8 0v8h14zM48 56h12c8 0 10-6 10-18 0-6-8-6-8 0v8H48z" fill="#86A570"/><path d="M20 66h42l-5 12H25z" fill="#DD8259"/><path d="M38 24v36M45 28v30" stroke="#5F7F4C" stroke-width="2.500" stroke-dasharray="3 6" stroke-linecap="round"/></svg>',
  '<svg viewBox="0 0 80 80"><path d="M8 40c14-22 40-22 52-2l14-12v28L60 42C48 62 22 60 8 40z" fill="#F0A070"/><circle cx="24" cy="36" r="4" fill="#431322"/><path d="M38 28c5 8 5 16 0 24M48 30c4 6 4 12 0 18" fill="none" stroke="#C46A4A" stroke-width="3" stroke-linecap="round"/></svg>'
];

window.MODE = {
  help: 'Выбери заклинание для шляпы',
  mapHint: 'Выбери афишу и начинай представление',
  dom: true,
  icon(done) {
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="111" rx="42" ry="5" fill="#F3DCD2"/><path d="M18 54c20 10 62 10 82 0l-8 52c-16 6-50 6-66 0z" fill="#431322"/><path d="M21 70c20 9 56 9 76 0l-2 14c-20 8-52 8-72 0z" fill="#A3203F"/><ellipse cx="59" cy="52" rx="52" ry="12" fill="#5E2233"/><ellipse cx="59" cy="53" rx="37" ry="7" fill="#2C0B16"/>${[[30, 36, -14], [59, 26, 0], [88, 36, 14]].map(([x, y, a], i) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(1.050)"><path d="M0-17l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="${done[i] ? '#E9A23B' : '#FBE6DF'}" stroke="${done[i] ? '#C07F22' : '#E0B4AC'}" stroke-width="2.500" stroke-linejoin="round"/></g>`).join('')}</svg>`;
  },
  prompt: d => ({
    swap: () => `<span class="mg-q">Замени словосочетание. Нужна связь</span> <span class="mg-way">${LINK[d.t]}</span>`,
    link: () => '<span class="mg-ask">Какая здесь связь?</span>',
    main: () => '<span class="mg-ask">Найди главное слово</span>'
  })[kind(d)](),
  solution: d => ({
    swap: () => `${d.p} <span class="mg-tag">${LINK[d.f]}</span> → <em>${d.a}</em> <span class="mg-tag on">${LINK[d.t]}</span>`,
    link: () => `${d.p} <span class="mg-tag on">${LINK[d.k]}</span>`,
    main: () => `${crown(d)} <span class="mg-tag on">главное — ${d.w[d.m]}</span>`
  })[kind(d)](),
  check(d) {
    if (d.w) return d.w.length < 2 || d.w[d.m] === undefined ? 'главное слово' : null;
    if (d.k) return LINK[d.k] ? null : 'вид связи';
    if (!LINK[d.f] || !LINK[d.t] || d.f === d.t) return 'виды связи';
    const all = [d.a, ...d.x];
    if (d.x.length < 2 || d.x.length > 3) return 'число обманок';
    if (new Set([...all, d.p]).size < all.length + 1) return 'повтор среди вариантов';
    return null;
  },
  css: `
@media(max-width:480px){.map-head{gap:12px}.map-head h1{font-size:7.3vw}.head-owl{width:88px}}
.mg-q{display:block;font-size:17px;line-height:1.3;font-weight:800}
.mg-way{display:inline-block;margin-top:5px;padding:2px 18px 4px;border-radius:15px;background:#A3203F;color:#fff;font-size:24px;line-height:1.35;font-weight:900}
.mg-ask{font-size:clamp(22px,6.400vw,32px)}
.mg-tag{display:inline-block;font-size:14px;line-height:1.35;font-weight:800;border-radius:9px;padding:1px 9px;background:#FBE6DF;color:#7C1631;vertical-align:middle;white-space:nowrap}
.mg-tag.on{background:#4F7040;color:#fff}
.mg{position:relative;min-height:100%;display:flex;flex-direction:column;align-items:center;gap:6px;padding:0 0 calc(8px + env(safe-area-inset-bottom));transition:padding .25s}
.mg-stage{position:relative;flex:1 1 230px;min-height:222px;max-height:470px;width:min(900px,100%)}
.mg-hat{position:absolute;bottom:0;left:58%;width:var(--hw);transform:translateX(-50%);--hw:min(60%,250px);transform-origin:50% 100%}
.mg-hat.front{z-index:3}
.mg-card{position:absolute;z-index:2;left:58%;bottom:calc(min(47vw,196px) + 14px);transform:translateX(-50%);min-width:150px;max-width:min(78vw,430px);width:max-content;padding:11px 18px 12px;border-radius:15px;background:#FFFDF6;box-shadow:0 0 0 3px #E9A23B,0 8px 16px rgba(67,19,34,.3);text-align:center;font-size:21px;line-height:1.2;font-weight:900;color:#431322}
.mg-card small{display:block;margin-top:3px;font-size:15px;font-weight:800;color:#7A4A57}
.mg-card.good{z-index:4;box-shadow:0 0 0 4px #5F7F4C,0 8px 16px rgba(67,19,34,.3)}
.mg-card.good small{color:#3F5E31}
.mg-card.poor{z-index:4;background:#EADFD8;color:#6E4B54;box-shadow:0 0 0 3px #B48E90}
.mg-card em{font-style:normal;color:#A3203F;text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:4px}
.mg-card.float{animation:mg-float 2.600s ease-in-out infinite}
@keyframes mg-float{50%{transform:translate(-50%,-6px)}}
.mg-odd{position:absolute;z-index:4;left:58%;bottom:calc(min(47vw,196px) - 8px);width:70px;margin-left:-35px;opacity:0}
.mg-owl{position:absolute;left:max(4px,calc(50% - 370px));bottom:0;height:min(45%,160px);z-index:3;transform-origin:50% 100%}
.mg-owl img{height:100%;width:auto}
.mg-owl.hop{animation:mg-hop .46s 3}
@keyframes mg-hop{40%{transform:translateY(-15px) scale(.97,1.030)}}
.mg-top{position:absolute;transform:translate(-50%,-84%) rotate(var(--a))}
.mg-wand{position:absolute;left:74%;top:34%;width:56%;transform-origin:14% 86%}
.mg-acts{display:flex;flex-wrap:wrap;justify-content:center;gap:9px;width:min(900px,calc(100% - 16px));flex:none;padding-top:9px}
.mg-btn{flex:0 1 calc(50% - 5px);min-height:56px;padding:7px 9px 8px;border-radius:16px;background:#FFF9EA;box-shadow:inset 0 0 0 3px #E9A23B,0 4px 0 #B97A22;font-size:18px;line-height:1.15;font-weight:800;color:#431322;transition:transform .12s,opacity .25s}
.mg-btn:active{transform:translateY(3px)}
.mg-btn.off{opacity:.4}
.mg-btn.yes{background:#4F7040;color:#fff;box-shadow:0 4px 0 #3A5530}
.mg-btn.bad{background:#F6D3CB;box-shadow:inset 0 0 0 3px #A3203F,0 4px 0 #7C1631}
.mg-fx{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:7}
@media(max-height:660px){.mg-stage{min-height:206px}.mg-hat{--hw:min(52%,220px)}.mg-card{bottom:calc(min(41vw,172px) + 6px);font-size:20px;padding:9px 15px 10px}.mg-odd{bottom:calc(min(41vw,172px) - 10px)}.mg-btn{min-height:52px;font-size:17px}}
@media(max-width:400px){.mg-btn{font-size:16px;padding:6px 5px 7px}}
@media(min-width:800px){.mg-owl{height:min(52%,200px)}.mg-q{font-size:21px}.mg-way{font-size:30px}.mg-hat{left:50%;--hw:270px}.mg-card{left:50%;bottom:222px;font-size:30px;padding:14px 28px 16px}.mg-card small{font-size:18px}.mg-odd{left:50%;bottom:196px;width:96px;margin-left:-48px}.mg-btn{flex:0 1 210px;min-height:66px;font-size:20px}.mg-tag{font-size:16px}}
@media(min-width:800px) and (max-height:760px){.mg-hat{--hw:210px}.mg-card{bottom:172px;font-size:28px;padding:10px 26px 12px}.mg-odd{bottom:150px;width:80px;margin-left:-40px}}
@media(prefers-reduced-motion:reduce){.mg *{animation:none!important}}
`,

  create(canvas, api) {
    const c = canvas.getContext('2d'), layer = api.layer, rnd = (a, b) => a + Math.random() * (b - a), COLS = ['#E9A23B', '#A3203F', '#86A570', '#F3B7B4', '#F0A070'];
    const fx = document.createElement('canvas'), f = fx.getContext('2d'); fx.className = 'mg-fx';
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, q = null, opts = [], lock = true, root = null, timers = [], list = [], floor = 0, cheer = 0, total = 10, dirty = false;
    const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
    const later = (fn, ms) => { const r = root; timers.push(setTimeout(() => { if (root && root === r) fn(); }, api.calm ? Math.min(ms, 900) : ms)); };
    const box = el => { const r = el.getBoundingClientRect(), o = root.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }; };

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      if (root) { fit(); sizeFx(); }
    }
    function sizeFx() { const d = Math.min(devicePixelRatio || 1, 2), w = root.clientWidth, h = root.clientHeight; if (fx.width !== Math.round(w * d) || fx.height !== Math.round(h * d)) { fx.width = Math.round(w * d); fx.height = Math.round(h * d); } f.setTransform(d, 0, 0, d, 0, 0); }
    function begin() { resize(); list = []; time = 0; cheer = 0; prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
    function stop() { cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = []; layer.innerHTML = ''; root = null; q = null; lock = true; list = []; }

    /* ---------- новый номер ---------- */
    function ask(n) {
      timers.forEach(clearTimeout); timers = []; q = n; lock = true;
      const d = n.data, k = kind(d), p = api.progress(); total = p ? Math.round(n.index / p) : TOPIC.round;
      opts = k === 'swap' ? mix([d.a, ...d.x]) : k === 'link' ? mix(Object.values(LINK)) : d.w.slice();
      list = list.filter(b => b.kind !== 'dove');
      layer.innerHTML = `<div class="mg"><div class="mg-stage">${BACK}<div class="mg-card float">${phrase(d)}${k === 'swap' ? `<small>${LINK[d.f]}</small>` : ''}</div>${FRONT}<div class="mg-odd">${ODD[Math.random() * ODD.length | 0]}</div><div class="mg-owl"><img alt="">${TOP}${WAND}</div></div><div class="mg-acts">${opts.map(o => `<button type="button" class="mg-btn">${o}</button>`).join('')}</div></div>`;
      root = layer.firstElementChild; root.append(fx); layer.scrollTop = 0; sizeFx(); owl('think');
      if (!n.index && k !== 'swap') api.note(k === 'link' ? 'Задай вопрос от главного слова' : 'От него задаём вопрос к другому слову');
      $$('.mg-btn').forEach((b, i) => { b.onclick = () => choose(i); });
      lock = false;
      if (api.calm) return;
      $('.mg-card').animate([{ transform: 'translate(-50%,-130px) rotate(-12deg)', opacity: 0 }, { transform: 'translate(-50%,0)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,1.300,.4,1)' });
      $$('.mg-btn').forEach((b, i) => b.animate([{ transform: 'translateY(26px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, delay: 120 + i * 60, easing: 'ease-out', fill: 'backwards' }));
    }
    function owl(name, hop) {
      const o = $('.mg-owl'), h = HATS[name]; o.querySelector('img').src = api.img(name);
      const s = o.querySelector('.mg-top').style; s.left = h[0] + '%'; s.top = h[1] + 6 + '%'; s.width = h[2] + '%'; s.setProperty('--a', h[3] + 'deg');
      o.classList.toggle('hop', !!hop);
    }
    const mouth = () => { const h = box($('.mg-hat.back')); return [h.x + h.w / 2, h.y + h.h * .18, h.w]; };

    /* ---------- фокус ---------- */
    function choose(i) {
      if (lock || !root || api.isBusy() || opts[i] === undefined) return; lock = true;
      const d = q.data, ok = opts[i] === answer(d), all = $$('.mg-btn'), card = $('.mg-card'), [mx, my, mw] = mouth();
      all.forEach((b, j) => { if (j !== i) b.classList.add('off'); });
      card.classList.remove('float');
      const r = box(card), dive = my - r.y + 10;
      if (api.calm) { card.style.visibility = 'hidden'; show(); return; }
      // взмах палочкой, карточка ныряет в шляпу
      $('.mg-wand').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-38deg)', offset: .3 }, { transform: 'rotate(44deg)', offset: .62 }, { transform: 'rotate(0)' }], { duration: 620, easing: 'ease-in-out' });
      card.animate([{ transform: 'translate(-50%,0)' }, { transform: 'translate(-50%,-16px) scale(1.030)', offset: .3 }, { transform: `translate(-50%,${dive}px) scale(.42,.5)`, opacity: 1 }], { duration: 430, easing: 'ease-in', fill: 'forwards' });
      const w = box($('.mg-wand')); later(() => trail(w.x + w.w * .9, w.y + w.h * .2, mx, my), 230);
      later(() => { card.style.visibility = 'hidden'; $$('.mg-hat').forEach(h => h.animate([{ transform: 'translateX(-50%)' }, { transform: 'translateX(-50%) rotate(-4deg) scale(1.040,.95)' }, { transform: 'translateX(-50%) rotate(4deg) scale(.97,1.040)' }, { transform: 'translateX(-50%)' }], { duration: 300 })); }, 430);
      later(show, 720);

      function show() {
        api.mark(ok); smoke(mx, my, mw, ok ? 16 : 22, ok);
        if (ok) { all[i].classList.add('yes'); rise(); party(mx, my); win(); }
        else {
          all[i].classList.add('bad'); owl('read'); oddity(opts[i]);
          later(() => { smoke(mx, my + 6, mw, 9, true); all[opts.indexOf(answer(d))].classList.remove('off'); all[opts.indexOf(answer(d))].classList.add('yes'); rise(); }, 1050);
          later(() => api.done(), 2150);
        }
      }
    }
    /* верный ответ поднимается из шляпы */
    function rise() {
      const d = q.data, k = kind(d), e = document.createElement('div'); e.className = 'mg-card good';
      e.innerHTML = k === 'swap' ? `${d.a}<small>${LINK[d.t]}</small>` : k === 'link' ? `${d.p}<small>${LINK[d.k]}</small>` : `${crown(d)}<small>главное слово</small>`;
      $('.mg-stage').append(e);
      if (!api.calm) e.animate([{ transform: 'translate(-50%,70px) scale(.4)', opacity: 0 }, { transform: 'translate(-50%,-14px) scale(1.060)', opacity: 1, offset: .65 }, { transform: 'translate(-50%,0)' }], { duration: 520, easing: 'ease-out' });
    }
    /* из шляпы выскочило не то */
    function oddity(text) {
      const e = document.createElement('div'); e.className = 'mg-card poor'; e.textContent = text; $('.mg-stage').append(e);
      const o = $('.mg-odd');
      if (api.calm) { later(() => e.remove(), 800); return; }
      e.animate([{ transform: 'translate(-50%,70px) scale(.4)', opacity: 0 }, { transform: 'translate(-50%,-6px) rotate(-5deg)', opacity: 1, offset: .22 }, { transform: 'translate(-50%,0) rotate(4deg)', opacity: 1, offset: .5 }, { transform: 'translate(-50%,0) rotate(-3deg)', opacity: 1, offset: .8 }, { transform: 'translate(-50%,4px) scale(.7)', opacity: 0 }], { duration: 1080, easing: 'ease-out', fill: 'forwards' }).onfinish = () => e.remove();
      const s = Math.random() < .5 ? -1 : 1;
      o.animate([{ transform: 'translate(0,40px) scale(.3)', opacity: 0 }, { transform: `translate(${50 * s}px,-64px) rotate(${130 * s}deg)`, opacity: 1, offset: .35 }, { transform: `translate(${118 * s}px,90px) rotate(${330 * s}deg)`, opacity: 1, offset: .85 }, { transform: `translate(${124 * s}px,96px) rotate(${340 * s}deg)`, opacity: 0 }], { duration: 1250, easing: 'ease-in-out' });
    }
    function win() {
      owl('joy', true); cheer = 1;
      const last = q.index + 1 >= total;
      if (last) { later(() => { owl('wave'); ribbons(W * .16, box($('.mg-stage')).h * .3, 4); ribbons(W * .84, box($('.mg-stage')).h * .3, 4); }, 900); later(() => { cheer = 1; }, 1500); }
      api.done(Math.max(last ? 3200 : 0, Math.min(3300, 1500 + (q.data.h || '').length * 17)));
      fit();
    }
    /* подсказка в несколько строк: сцена уступает ей место */
    function fit() { root.style.paddingTop = Math.max(0, Math.round(api.top() - layer.getBoundingClientRect().top)) + 'px'; sizeFx(); }

    /* ---------- дым, звёзды, ленты, голубь ---------- */
    function trail(x0, y0, x1, y1) { for (let i = 0; i < 16; i++) { const t = i / 15; list.push({ kind: 'star', x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 50, vx: rnd(-12, 12), vy: rnd(10, 40), g: 20, r: rnd(4, 8), a: rnd(0, 6), t: -t * .28, life: .6, col: i % 3 ? '#E9A23B' : '#FFFDF6' }); } }
    function smoke(x, y, w, n, ok) { if (api.calm) return; for (let i = 0; i < n; i++) list.push({ kind: 'smoke', x: x + rnd(-w * .3, w * .3), y: y + rnd(-8, 8), vx: rnd(-46, 46), vy: rnd(-95, -25), r: rnd(12, 24), t: -rnd(0, .12), life: rnd(.7, 1.15), col: ok ? '255,250,240' : '168,140,142' }); }
    function ribbons(x, y, n) { if (api.calm) return; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - (n - 1) / 2) * .42; list.push({ kind: 'ribbon', x, y, vx: Math.cos(a) * rnd(150, 230), vy: Math.sin(a) * rnd(230, 310), g: 330, ph: rnd(0, 6), t: 0, life: 1.7, col: COLS[i % 5], tail: [] }); } }
    function party(x, y) {
      if (api.calm) return; ribbons(x, y, 5);
      for (let i = 0; i < 18; i++) { const a = rnd(-2.7, -.4), v = rnd(110, 260); list.push({ kind: 'star', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 280, r: rnd(4, 8), a: rnd(0, 6), t: 0, life: rnd(.8, 1.4), col: COLS[i % 5] }); }
      const [sx, sy] = perch(q.index); list.push({ kind: 'dove', x0: x, y0: y, x1: sx, y1: sy, x, y, t: -.1, life: 1e9 });
    }
    /* место голубя на верёвке под куполом (в координатах слоя) */
    const span = () => Math.min(W - 24, 860);
    const perch = i => { const t = (i + .5) / total; return [W / 2 - span() / 2 + span() * t, 13 + Math.sin(t * Math.PI) * 7 + parseFloat(root ? root.style.paddingTop || 0 : 0)]; };
    function dove(g, x, y, s, flap, dir) {
      g.save(); g.translate(x, y); g.scale(dir * s, s);
      g.fillStyle = '#FFFFFF'; g.strokeStyle = '#D9B9B4'; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(-14, -2); g.quadraticCurveTo(-6, -2, -3, -7); g.quadraticCurveTo(2, -13, 7, -11); g.quadraticCurveTo(12, -10, 11, -5); g.quadraticCurveTo(9, 3, 0, 3); g.quadraticCurveTo(-6, 3, -14, -2); g.fill(); g.stroke();
      g.beginPath(); if (flap === null) { g.moveTo(-8, -2); g.quadraticCurveTo(-2, -8, 4, -5); g.quadraticCurveTo(2, 1, -8, -2); } else { g.moveTo(-4, -4); g.quadraticCurveTo(-12, -8 - 14 * flap, -5, -10 - 14 * flap); g.quadraticCurveTo(3, -8 - 6 * flap, 4, -4); } g.fill(); g.stroke();
      g.fillStyle = '#E58A4F'; g.beginPath(); g.moveTo(11, -8); g.lineTo(16, -6.5); g.lineTo(11, -5.5); g.fill(); g.fillStyle = '#431322'; g.beginPath(); g.arc(8, -8, 1.2, 0, 7); g.fill(); g.restore();
    }
    const star = (g, x, y, r, a) => { g.beginPath(); for (let i = 0; i < 10; i++) { const k = a + i * Math.PI / 5, m = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(k) * m, y + Math.sin(k) * m); } g.fill(); };
    function effects(dt) {
      if (!list.length && !dirty) return;
      f.clearRect(0, 0, root.clientWidth, root.clientHeight); dirty = list.length > 0;
      list.forEach(b => {
        b.t += dt; if (b.t < 0) return; const k = b.t / b.life;
        if (b.kind === 'dove') {
          const t = Math.min(1, b.t / 1.15), e = t * t * (3 - 2 * t), p = perch(q.index);
          b.x = b.x0 + (p[0] - b.x0) * e + Math.sin(t * Math.PI) * 40 * (p[0] > b.x0 ? 1 : -1); b.y = b.y0 + (p[1] - b.y0) * e - Math.sin(t * Math.PI) * 26;
          dove(f, b.x, b.y, 1.5 - .5 * t, t < 1 ? Math.sin(b.t * 26) * .5 + .5 : null, p[0] > b.x0 ? 1 : -1); return;
        }
        b.x += b.vx * dt; b.y += b.vy * dt; if (b.g) b.vy += b.g * dt; if (b.a !== undefined) b.a += dt * 4;
        if (b.kind === 'smoke') { f.fillStyle = `rgba(${b.col},${.75 * (1 - k)})`; f.beginPath(); f.arc(b.x, b.y, b.r * (1 + k * 1.5), 0, 7); f.fill(); }
        else if (b.kind === 'star') { f.globalAlpha = Math.max(0, 1 - k); f.fillStyle = b.col; star(f, b.x, b.y, b.r, b.a); f.globalAlpha = 1; }
        else {
          b.tail.unshift([b.x + Math.sin(b.t * 15 + b.ph) * 8, b.y]); if (b.tail.length > 24) b.tail.pop();
          f.strokeStyle = b.col; f.lineWidth = 6; f.lineCap = f.lineJoin = 'round'; f.globalAlpha = Math.max(0, Math.min(1, (1 - k) * 2)); f.beginPath(); b.tail.forEach(([x, y], i) => i ? f.lineTo(x, y) : f.moveTo(x, y)); f.stroke(); f.globalAlpha = 1;
        }
      });
      list = list.filter(b => b.t < b.life);
    }

    function key(k) {
      if (lock || !root) return false;
      if (/^[1-4]$/.test(k)) { if (opts[k - 1] === undefined) return false; choose(k - 1); return true; }
      const d = { arrowright: 1, arrowdown: 1, arrowleft: -1, arrowup: -1 }[k]; if (!d) return false;
      const a = $$('.mg-btn'), at = a.indexOf(document.activeElement); a[at < 0 ? 0 : (at + d + a.length) % a.length].focus(); return true;
    }
    function auto(ok) { const a = answer(q.data); choose(opts.findIndex(o => (o === a) === ok)); }

    /* ---------- цирк на холсте ---------- */
    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt; cheer = Math.max(0, cheer - dt * .5);
      if (root) { const r = $('.mg-stage').getBoundingClientRect().bottom - canvas.getBoundingClientRect().top; floor = floor ? floor + (r - floor) * Math.min(1, dt * 12) : r; effects(dt); }
      paint(); raf = requestAnimationFrame(tick);
    }
    function paint() {
      if (!floor) return;
      const top = root ? layer.getBoundingClientRect().top - canvas.getBoundingClientRect().top + parseFloat(root.style.paddingTop || 0) : api.top(), m = W / 2, wide = W >= 800, fl = floor - 34;
      c.fillStyle = '#FDF8EF'; c.fillRect(0, 0, W, H);
      // полотно шатра
      const n = wide ? 26 : 14, step = W * 1.5 / n, g = c.createLinearGradient(0, top - 10, 0, fl);
      c.save(); c.beginPath(); c.rect(0, top - 14, W, fl - top + 20); c.clip();
      for (let i = 0; i < n; i++) { const x = m + (i - n / 2) * step; c.fillStyle = i % 2 ? '#FBE3DA' : '#F6CFC6'; c.beginPath(); c.moveTo(m + (x - m) * .3, top - 60); c.lineTo(m + (x + step - m) * .3, top - 60); c.lineTo(x + step, fl + 8); c.lineTo(x, fl + 8); c.fill(); }
      g.addColorStop(0, '#FDF8EF'); g.addColorStop(.22, 'rgba(253,248,239,0)'); c.fillStyle = g; c.fillRect(0, top - 14, W, fl - top); c.restore();
      crowd(fl, wide);
      // лучи прожекторов
      const sw = api.calm ? 0 : Math.sin(time * .7) * .05, cx = wide ? m : W * .58;
      [[-.1, .13 + sw], [1.1, -.13 + sw]].forEach(([k, a]) => { const x = W * k, far = cx + a * 60; c.fillStyle = 'rgba(255,240,190,.36)'; c.beginPath(); c.moveTo(x, top - 30); c.lineTo(far - 120, floor + 10); c.lineTo(far + 120, floor + 10); c.fill(); });
      // арена
      c.fillStyle = '#A3203F'; c.beginPath(); c.ellipse(m, fl + 22, W * .62, 34, 0, Math.PI, 0); c.lineTo(W, fl + 40); c.lineTo(0, fl + 40); c.fill();
      c.fillStyle = '#E9A23B'; const z = wide ? 64 : 40; for (let x = m % z - z; x < W; x += z) { c.beginPath(); c.arc(x + z / 2, fl + 12 + Math.pow((x + z / 2 - m) / (W * .62), 2) * 20, 4.5, 0, 7); c.fill(); }
      c.fillStyle = '#EBCB9C'; c.fillRect(0, fl + 24, W, H - fl); c.fillStyle = '#F5DDB4'; c.beginPath(); c.ellipse(cx, floor + 4, wide ? 270 : W * .42, 22, 0, 0, 7); c.fill();
      c.fillStyle = 'rgba(176,118,70,.25)'; for (let i = 0; i < W / 22; i++) { const x = i * 61 % W, y = floor + 12 + (i * i * 23 + i * 71) % Math.max(20, H - floor - 12); c.beginPath(); c.ellipse(x, y, 4, 1.8, 0, 0, 7); c.fill(); }
      // занавес по краям
      const cw = wide ? Math.max(60, (W - 1000) / 2) : 16;
      [[0, 1], [W, -1]].forEach(([x0, s]) => { c.fillStyle = '#8E1B37'; c.beginPath(); c.moveTo(x0, top - 14); c.lineTo(x0 + s * cw, top - 14); c.quadraticCurveTo(x0 + s * cw * 1.05, (top + fl) / 2, x0 + s * cw * .62, fl + 24); c.lineTo(x0, fl + 24); c.fill(); c.strokeStyle = 'rgba(67,19,34,.25)'; c.lineWidth = 3; for (let i = 1; i < cw / 18; i++) { c.beginPath(); c.moveTo(x0 + s * i * 18, top - 14); c.lineTo(x0 + s * i * 12, fl + 24); c.stroke(); } });
      const fade = c.createLinearGradient(0, top - 16, 0, top + 4); fade.addColorStop(0, '#FDF8EF'); fade.addColorStop(1, 'rgba(253,248,239,0)'); c.fillStyle = fade; c.fillRect(0, top - 16, W, 20);
      // верёвка с голубями: столько, сколько удачных фокусов
      if (!root || !q) return;
      const o = layer.getBoundingClientRect().top - canvas.getBoundingClientRect().top;
      c.strokeStyle = '#B98355'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 20; i++) { const t = i / 20, x = m - span() / 2 + span() * t, y = o + 16 + Math.sin(t * Math.PI) * 7 + parseFloat(root.style.paddingTop || 0); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
      for (let i = 0; i < q.index; i++) { const [x, y] = perch(i); dove(c, x, y + o - (api.calm ? 0 : Math.max(0, Math.sin(time * 2 + i * 1.7) - .9) * 14), 1, null, i % 2 ? -1 : 1); }
    }
    function crowd(y, wide) {                                     // зрители: ушастые силуэты
      const z = wide ? 46 : 34;
      [[26, '#DDA9A6', 0], [6, '#C98C8E', .5]].forEach(([up, col, off], r) => {
        c.fillStyle = col;
        for (let i = -1; i < W / z + 1; i++) {
          const x = (i + off) * z + 8, j = api.calm ? 0 : Math.abs(Math.sin(time * 9 + i * 1.3 + r)) * 9 * cheer, yy = y - up - j + Math.pow((x - W / 2) / W, 2) * 14, s = z * .36, e = (i * 7 + r * 3 + 70) % 4;
          c.beginPath(); c.arc(x, yy, s, 0, 7); c.fill(); c.fillRect(x - s * 1.1, yy + s * .5, s * 2.2, 60);
          if (e === 0) [-1, 1].forEach(k => { c.beginPath(); c.ellipse(x + k * s * .45, yy - s * 1.3, s * .25, s * .8, k * .15, 0, 7); c.fill(); });
          else if (e === 1) [-1, 1].forEach(k => { c.beginPath(); c.arc(x + k * s * .75, yy - s * .75, s * .42, 0, 7); c.fill(); });
          else if (e === 2) [-1, 1].forEach(k => { c.beginPath(); c.moveTo(x + k * s * .95, yy - s * .2); c.lineTo(x + k * s * .85, yy - s * 1.45); c.lineTo(x + k * s * .15, yy - s * .8); c.fill(); });
          else { c.beginPath(); c.arc(x, yy - s * .95, s * .35, 0, 7); c.fill(); }
        }
      });
    }
    return { begin, ask, stop, key, resize, auto };
  }
};
})();
