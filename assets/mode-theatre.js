/* Режим «Театр»: ученик решает, кого выпустить на сцену. Верный актёр кланяется под прожектором, неверного увозят за кулисы */
window.MODE = {
  help: 'Нажми на того, кого выпустить на сцену',
  mapHint: 'Выбери афишу и поставь спектакль',
  dom: true,
  css: `
.th-t{display:block;width:fit-content;max-width:min(700px,100%);margin:0 auto 7px;padding:8px 14px;border-radius:12px;background:#fff;box-shadow:inset 0 0 0 2px var(--blush),0 3px 10px rgba(67,19,34,.07);font-weight:600;line-height:1.32;text-align:left;text-wrap:pretty}
.th-q{display:block;font-size:min(1em,27px);max-width:720px;margin:auto;font-weight:800;line-height:1.24;color:var(--deep);text-wrap:balance}
.th-box{min-height:100%;display:flex;flex-direction:column;justify-content:flex-end;gap:8px;padding:100px 12px calc(12px + env(safe-area-inset-bottom));max-width:620px;margin:auto;transition:opacity .25s}
.th-k{position:relative;display:flex;align-items:center;gap:10px;min-height:48px;width:100%;padding:4px 14px 4px 5px;border-radius:26px 12px 12px 26px;background:#FFF8EC;box-shadow:inset 0 0 0 2px #E2B25C,0 4px 12px rgba(40,8,18,.35);font-weight:700;font-size:16px;line-height:1.2;text-align:left;transition:transform .15s,opacity .25s,background .2s}
.th-k img{width:40px;height:40px;flex:none;border-radius:50%;background:#F6D9C9}
.th-k span{flex:1;min-width:0}
.th-k i{position:absolute;left:27px;bottom:1px;width:24px;height:24px;border-radius:50%;display:none;place-items:center;background:#5F7F4C;color:#fff;font-style:normal;font-weight:900;font-size:15px;z-index:1}
.th-k:active{transform:scale(.98)}
.th-k.up{opacity:.45}
.th-k.put{opacity:1!important;background:#E7EEDC;box-shadow:inset 0 0 0 2px #86A570}
.th-k.put i,.th-k.yes.num i{display:grid}
.th-k.yes{background:#E7EEDC;box-shadow:inset 0 0 0 3px #86A570,0 0 0 3px rgba(255,236,190,.5)}
.th-k.yes.num i{background:#A3203F}
.th-box.many{gap:6px}.th-box.many .th-k{min-height:44px;padding-top:3px;padding-bottom:3px;line-height:1.15}.th-box.many .th-k img{width:36px;height:36px}
.th-box.gone{opacity:0;pointer-events:none}
.th-box.in .th-k{animation:th-in .42s var(--ease) both}
.th-box.in .th-k:nth-of-type(2){animation-delay:.06s}.th-box.in .th-k:nth-of-type(3){animation-delay:.12s}.th-box.in .th-k:nth-of-type(4){animation-delay:.18s}.th-box.in .th-k:nth-of-type(5){animation-delay:.24s}.th-box.in .th-k:nth-of-type(6){animation-delay:.3s}
@keyframes th-in{from{transform:translateX(-40px);opacity:0}}
.th-text{cursor:pointer;touch-action:manipulation;position:absolute;left:10px;top:12px;z-index:2;display:flex;align-items:center;gap:7px;min-height:44px;padding:6px 14px 6px 10px;border-radius:14px;background:#FFF8EC;box-shadow:inset 0 0 0 2px #E2B25C,0 4px 10px rgba(40,8,18,.35);font-weight:800;font-size:16px;color:var(--deep)}
.th-text svg{width:22px;height:22px;fill:none;stroke:var(--wine);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.th-sheet{position:absolute;inset:0;z-index:4;overflow:auto;display:flex;padding:14px 12px calc(14px + env(safe-area-inset-bottom))}
.th-page{position:relative;margin:auto;width:100%;max-width:620px;padding:16px 18px 16px;border-radius:16px;background:#FFFBF3;box-shadow:inset 0 0 0 2px #E2B25C,inset 0 0 0 6px #FFFBF3,inset 0 0 0 7px #F3DDB4,0 14px 40px rgba(40,8,18,.45);text-align:center;animation:th-page .4s var(--ease)}
@keyframes th-page{from{transform:translateY(-30px) rotate(-1.500deg);opacity:0}}
.th-sheet.off{opacity:0;transform:translateY(-40px);transition:opacity .25s,transform .25s;pointer-events:none}
.th-page b{display:block;font-size:20px;font-weight:900;color:var(--wine);line-height:1.2}
.th-page p{margin:8px 0 14px;font-size:16px;font-weight:600;line-height:1.4;text-align:left;text-wrap:pretty}
.th-open{background:var(--wine);color:#fff;font-weight:800;font-size:17px;min-height:48px;padding:8px 22px;border-radius:16px}
.th-open:active{transform:scale(.97)}
@media(min-width:760px){.th-q{font-size:min(1em,34px)}.th-k{font-size:18px;min-height:58px;padding:5px 18px 5px 7px;border-radius:30px 14px 14px 30px}.th-k img{width:46px;height:46px}.th-box{max-width:700px;gap:10px;padding-bottom:20px}.th-box.row{flex-direction:row;flex-wrap:wrap;align-content:flex-end;justify-content:center;max-width:1080px}.th-box.row .th-k{width:calc(33.33% - 7px)}.th-box.row.two .th-k{width:calc(50% - 8px)}.th-text{left:calc(50% - min(48vw,480px) + 14px);top:18px}.th-page{padding:24px 30px}.th-page b{font-size:24px}.th-page p{font-size:19px;margin:12px 0 18px}}`,

  icon(done) {
    const who = [[33, '#86A570'], [59, '#E9A23B'], [85, '#A3203F']];
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="112" rx="48" ry="5" fill="#F3DCD2"/><rect x="8" y="14" width="102" height="94" rx="6" fill="#C4967A"/><rect x="15" y="24" width="88" height="72" fill="#FBE9D6"/><path d="M15 82h88v16H15z" fill="#C0906C"/>${who.map(([x, col], i) => done[i]
      ? `<g><ellipse cx="${x}" cy="72" rx="11" ry="16" fill="${col}"/><ellipse cx="${x}" cy="77" rx="7" ry="10" fill="#FFF1E0"/><circle cx="${x - 4}" cy="64" r="3.600" fill="#fff"/><circle cx="${x + 4}" cy="64" r="3.600" fill="#fff"/><circle cx="${x - 3.5}" cy="64.500" r="1.700" fill="#431322"/><circle cx="${x + 3.5}" cy="64.500" r="1.700" fill="#431322"/><path d="M${x - 2.5} 68h5l-2.500 4z" fill="#E9A23B"/><path d="M${x - 8} 57l3-9 5 5 5-5 3 9z" fill="#7C1631"/></g>`
      : `<ellipse cx="${x}" cy="72" rx="10" ry="15" fill="none" stroke="#DDB59C" stroke-width="2" stroke-dasharray="4 4"/>`).join('')}<path d="M8 14h24c2 34-6 60-16 84H8zM110 14H86c-2 34 6 60 16 84h8z" fill="#A3203F"/><path d="M16 16c2 30-1 56-4 80M24 16c1 30-4 54-9 76M102 16c-2 30 1 56 4 80M94 16c-1 30 4 54 9 76" stroke="#7C1631" stroke-width="2" fill="none"/><path d="M5 10h108v14c-5 7-13 7-18 0-5 7-13 7-18 0-5 7-13 7-18 0-5 7-13 7-18 0-5 7-13 7-18 0-5 7-13 7-18 0z" fill="#7C1631"/><path d="M4 9h110" stroke="#E2B25C" stroke-width="5" stroke-linecap="round"/><path d="M8 100h102" stroke="#E2B25C" stroke-width="4"/></svg>`;
  },

  prompt(d) {
    return `${d.t ? `<span class="th-t">${d.t.replace(/\n/g, '<br>')}</span> ` : ''}<span class="th-q">${d.q}</span>`;
  },
  solution(d) {
    const t = d.t ? d.t.replace(/\n/g, '<br>') + '<br>' : '';
    if (d.o) return `${t}${d.q}<br>${d.o.map((x, i) => `<em>${i + 1}</em>. ${x}`).join('<br>')}`;
    return `${t}${d.q} ${d.s ? '<br>' + d.s.map(x => `<em>${x}</em>`).join('<br>') : `<em>${d.v[0]}</em>`}`;
  },
  check(d) {
    const a = d.o || d.v || d.s && d.n && [...d.s, ...d.n];
    if (!d.q || !a) return 'нужен вопрос q и варианты v, порядок o или пары s и n';
    if (a.length < 2 || a.length > (d.o ? 6 : 4) || new Set(a).size !== a.length) return 'варианты: 2–4 разных, в порядке до 6';
    if (d.x && (!d.x.t || !d.x.n || d.x.t.length > 400)) return 'текст программки: нужен, до 400 знаков';
    const rows = (s, n) => Math.ceil(s.length / n);                // примерная высота на телефоне 360×600
    const h = 96 + (d.t ? d.t.split('\n').reduce((n, x) => n + rows(x, 39), 0) * 22 + 23 : 0) + rows(d.q, 33) * 23 + a.reduce((n, x) => n + Math.max(48, rows(x, 32) * 19 + 10) + 8, 12);
    return h > 505 ? 'не влезет на маленький телефон: ' + h : null;
  },

  create(canvas, api) {
    const c = canvas.getContext('2d');
    const pic = n => { const i = new Image(); i.src = api.img(n); return i; };
    const P = { back: pic('back'), joy: pic('joy') };
    const KIND = [                                                 // костюм: перья, грудка, шапка
      ['#A3203F', '#F9DCCB', 'crown'], ['#5B4048', '#F1E3D6', 'top'], ['#6F8F59', '#EEF0DC', 'beret'], ['#E9A23B', '#FFF0D2', 'jester'],
      ['#E79A97', '#FFF1EA', 'bow'], ['#6B2A55', '#F3DCE4', 'wizard'], ['#E58F62', '#FFEFE2', 'chef'], ['#B4684C', '#F8E3D2', 'feather']
    ];
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, q = null, box = null, sheet = null, cards = [], need = 1, step = 0, picked = -1, line = [], gap = false, auto = null;
    let cast = [], front = [], act = null, props = [], bits = [], roses = [], later = [], yTop = null, curt = 0, curtTo = 0, dim = 0, glow = 0, clap = 0, fin = -1, side = 1, lastKinds = [];
    const g = { top: 0, low: 0, w: 320, cx: 0, fl: 0, ft: 0, h: 60, aud: 30 }, owl = { hop: 0, joy: 0 };
    const wait = (f, ms) => later.push(setTimeout(f, ms));
    const rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
    const ease = t => t * t * (3 - 2 * t), cut = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), mix = (a, b, t) => a + (b - a) * t;
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      geo(1);
    }
    function geo(k) {
      const to = { top: api.top(), low: fin >= 0 ? Math.min(H - 12, api.top() + Math.max(g.w * 1.05, 260)) : yTop === null ? H - 130 : yTop }, s = Math.max(96, to.low - to.top);
      to.w = Math.min(W, Math.max(340, Math.min(1000, s * 2.6))); if (W < 700) to.w = W; to.cx = W / 2;
      to.aud = Math.max(20, Math.min(62, s * .2)); to.fl = to.low - to.aud;                    // край сцены
      to.ft = to.fl - Math.max(22, s * .2); to.h = Math.min(130, (to.fl - to.top) * .62, W * .3);   // задний край пола и рост актёра
      for (const i in to) g[i] = mix(g[i], to[i], k);
    }
    const wing = () => Math.max(26, g.w * .085);                   // ширина собранного занавеса

    function begin() {
      stopAll(); q = null; box = sheet = act = null; cast = []; front = []; props = []; bits = []; roses = []; fin = -1; curt = 0; curtTo = 0; dim = glow = clap = 0; yTop = null; auto = null; time = 0; lastKinds = [];
      owl.hop = owl.joy = 0; resize();
      prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    }
    function stopAll() { cancelAnimationFrame(raf); later.forEach(clearTimeout); later = []; }
    function stop() { stopAll(); api.layer.innerHTML = ''; box = sheet = null; q = null; }

    /* ---------- программка с текстом ---------- */
    function program(first) {
      if (sheet) sheet.remove();
      const x = q.data.x; sheet = document.createElement('div'); sheet.className = 'th-sheet';
      sheet.innerHTML = `<div class="th-page"><b>${x.n}</b><p>${x.t}</p><button class="th-open" type="button">${first ? 'Открыть занавес' : 'Вернуться к сцене'}</button></div>`;
      sheet.querySelector('button').onclick = shut;
      if (!first) sheet.onclick = e => { if (e.target === sheet) shut(); };
      api.layer.append(sheet); api.layer.scrollTop = 0;
      curtTo = 0;
    }
    function shut() {
      if (!sheet || !q) return;
      const s = sheet; sheet = null; s.classList.add('off'); wait(() => s.remove(), 260); curtTo = 1;
      if (!box) table();
    }

    function ask(n) {
      q = n; picked = -1; line = []; gap = false; step = 0; auto = null; box = null; act = null; api.layer.innerHTML = '';
      front.forEach(a => { a.leave = a.leave || .001; });
      const d = n.data; need = d.o ? d.o.length : d.s ? d.s.length : 1;
      const list = d.o || d.v || [...d.s, ...d.n];
      cards = shuffle(list.map((text, i) => ({ text, n: i })));
      if (d.o) while (cards.every((x, i) => x.n === i)) shuffle(cards);
      const free = shuffle(KIND.map((_, i) => i)).sort((a, b) => lastKinds.includes(a) - lastKinds.includes(b));
      cards.forEach((x, i) => { x.kind = free[i]; }); lastKinds = cards.map(x => x.kind);
      if (d.x) { yTop = null; program(true); } else { curtTo = 1; table(); }
      if (!time) geo(1);
    }
    function table() {
      const d = q.data, row = !d.o && (cards.length > 1);
      box = document.createElement('div'); box.className = `th-box in${row ? ' row' : ''}${cards.length % 3 ? ' two' : ''}${cards.length > 4 ? ' many' : ''}`;
      if (d.x) {
        const t = document.createElement('div'); t.setAttribute('role', 'button'); t.tabIndex = 0; t.className = 'th-text';
        t.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14"/></svg>Текст';
        t.onclick = () => { if (!api.isBusy() && !act) program(false); }; t.onkeydown = e => { if (e.key === 'Enter') t.onclick(); };
        box.append(t);
      }
      cards.forEach((x, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'th-k' + (x.put ? ' put' : '');
        b.innerHTML = `<img alt="" src="${face(x.kind)}"><i></i><span>${x.text}</span>`;
        b.onclick = () => choose(i); box.append(b);
      });
      api.layer.prepend(box); api.layer.scrollTop = 0; measure();
    }
    function measure() { const b = box && box.querySelector('.th-k'); if (b) yTop = b.offsetTop + api.layer.getBoundingClientRect().top - canvas.getBoundingClientRect().top - 8; }
    const btn = i => box.querySelectorAll('.th-k')[i];
    const isRight = i => q.data.o ? cards[i].n === step : cards[i].n < need;

    function choose(i) {
      if (!q || !box || sheet || !cards[i] || cards[i].put) return;
      if (need > 1 && (act && act.t < 1 || gap)) { if (picked !== i && !line.includes(i)) line.push(i); return; }   // сцена занята: актёр ждёт выхода
      if (picked >= 0 || act || api.isBusy()) return;
      picked = i; box.classList.remove('in'); btn(i).classList.add('up');
      side = need > 1 ? -1 : -side;
      act = { kind: cards[i].kind, t: 0, i, ok: isRight(i), side, p: step, out: 0, bow: 0 };
    }
    /* место на авансцене */
    const slot = (p, n) => g.cx + (n > 1 ? (p - (n - 1) / 2) * Math.min(g.h * .8, (g.w - wing() * 2 - g.h * .5) / n) : 0);
    const off = s => g.cx + s * (g.w / 2 + g.h * .2);

    function arrive() {
      const a = act, b = btn(a.i);
      api.mark(a.ok);
      if (a.ok) {
        act = null; picked = -1; front.push({ kind: a.kind, p: a.p, n: need, bow: .001, leave: 0, at: time, num: !!q.data.o }); glow = 1; owl.hop = 1;
        sparks(slot(a.p, need), g.fl - g.h * .6, 16);
        step++; cards[a.i].put = true; b.classList.remove('up'); b.classList.add('put'); b.querySelector('i').textContent = q.data.o ? step : '✓';
        if (step < need) { gap = true; api.free(); wait(() => { gap = false; if (!act && q) { if (auto) pickAuto(true); else if (line.length) choose(line.shift()); } }, api.calm ? 120 : 380); return; }
        const st = window.GAME.state(), last = st.done + 1 >= st.total;
        clap = 1; owl.joy = 1; if (need > 1) wait(() => front.forEach(x => { if (!x.leave) x.bow = .001; }), 450);
        props.push({ n: props.length, at: time + .35 });
        wait(() => { if (box) box.classList.add('gone'); if (!last && yTop !== null && H < 760) yTop = Math.min(H - 60, yTop + 130); }, need > 1 ? 400 : 160);
        wait(() => {                                              // главный герой номера остаётся в спектакле, остальные уходят
          front.forEach((x, k) => { if (x.leave) return; if (k === front.length - 1 && cast.length < 8 && !x.kept) { x.kept = true; cast.push({ kind: x.kind, at: time, x: slot(x.p, x.n) }); x.gone = true; } else x.leave = .001; });
          front = front.filter(x => !x.gone);
          if (last) { fin = 0; }
        }, api.calm ? 500 : need > 1 ? 1500 : 1250);
        api.done(last ? api.calm ? 1600 : 4700 : api.calm ? 1500 : need > 1 ? 2000 : 1750);
      } else {
        a.out = .001; dim = Math.max(dim, .8); line = [];
        cards.forEach((x, k) => { if (!x.put && isRight(k)) { const e = btn(k); e.classList.add('yes'); if (q.data.o) { e.classList.add('num'); e.querySelector('i').textContent = step + 1; } } });
        wait(() => { front.forEach(x => { x.leave = x.leave || .001; }); }, 700);
        wait(() => { act = null; api.done(); }, api.calm ? 500 : 1550);
      }
    }
    function sparks(x, y, n) {
      if (api.calm) return;
      for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 50 + Math.random() * 150; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, t: 0, r: 2 + Math.random() * 3.5, col: ['#FFD98C', '#F3B7B4', '#FFF4DC', '#E9A23B'][i % 4] }); }
    }
    function key(k) {
      if (sheet) { if (k === 'escape') { shut(); return true; } return false; }
      if (!box || picked >= 0) return false;
      if (+k >= 1 && +k <= cards.length) { choose(+k - 1); return true; }
      const d = { arrowleft: -1, arrowup: -1, arrowright: 1, arrowdown: 1 }[k]; if (!d) return false;
      const all = [...box.querySelectorAll('.th-k')], i = all.indexOf(document.activeElement);
      all[i < 0 ? (d > 0 ? 0 : all.length - 1) : (i + d + all.length) % all.length].focus({ preventScroll: true }); return true;
    }
    function pickAuto(ok) { const i = cards.findIndex((x, k) => !x.put && isRight(k) === ok); if (i >= 0) choose(i); }
    function play(ok) { auto = ok; if (sheet) { shut(); wait(() => pickAuto(ok), 350); } else pickAuto(ok); }

    /* ---------- кадр ---------- */
    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
      geo(1 - Math.exp(-dt * 7));
      const sp = api.calm ? 6 : 1.7; curt += Math.max(-dt * sp, Math.min(dt * sp, curtTo - curt));
      owl.hop = Math.max(0, owl.hop - dt * 1.5); owl.joy = Math.max(0, owl.joy - dt * .5); glow = Math.max(0, glow - dt * .8); clap = fin >= 0 ? 1 : Math.max(0, clap - dt * .55);
      dim = mix(dim, act ? .8 : 0, 1 - Math.exp(-dt * 6));
      if (act) {
        if (act.t < 1) { act.t = Math.min(1, act.t + dt / (api.calm ? .2 : need > 1 ? .8 : 1)); if (act.t >= 1) arrive(); }
        else if (act.out) act.out = Math.min(1, act.out + dt / (api.calm ? .4 : 1.45));
      }
      front.forEach(a => { if (a.bow) { a.bow += dt * 1.15; if (a.bow >= 1) a.bow = 0; } if (a.leave) a.leave += dt * 1.1; }); front = front.filter(a => a.leave < 1);
      if (fin >= 0) {
        fin += dt;
        if (!api.calm && Math.random() < dt * 9 && fin > .6 && fin < 3.2) { const x0 = g.cx + (Math.random() - .5) * g.w * .8; roses.push({ x0, y0: g.low - 10, x1: g.cx + (Math.random() - .5) * g.w * .6, y1: mix(g.ft, g.fl, .55 + Math.random() * .4), t: 0, a: Math.random() * 3 }); }
        if (!api.calm && Math.random() < dt * 26 && fin > .4) bits.push({ x: g.cx + (Math.random() - .5) * g.w * .8, y: g.top + 30, vx: (Math.random() - .5) * 30, vy: 40, t: 0, r: 3 + Math.random() * 2.5, col: ['#FFD98C', '#F3B7B4', '#86A570', '#A3203F'][Math.random() * 4 | 0], slow: 1 });
      }
      bits.forEach(b => { b.t += dt * (b.slow ? .4 : 1); b.x += (b.vx + (b.slow ? Math.sin(time * 4 + b.r * 9) * 30 : 0)) * dt; b.y += b.vy * dt; if (!b.slow) b.vy += 300 * dt; }); bits = bits.filter(b => b.t < 1);
      roses.forEach(r => { r.t = Math.min(1, r.t + dt * 1.3); });
      draw(); raf = requestAnimationFrame(tick);
    }

    /* ---------- рисование ---------- */
    function rr(x, y, w, h, r, fill, k = c) { k.beginPath(); if (k.roundRect) k.roundRect(x, y, w, h, r); else k.rect(x, y, w, h); if (fill) { k.fillStyle = fill; k.fill(); } }
    function draw() {
      const L = g.cx - g.w / 2, R = g.cx + g.w / 2;
      c.fillStyle = '#4E1427'; c.fillRect(0, 0, W, H);
      c.save(); c.beginPath(); c.rect(L, g.top, g.w, g.fl - g.top + 2); c.clip();
      scenery(L, R); people(L, R); c.restore();
      if (W > g.w + 4) walls(L, R);
      drapes(L, R); lamps(L, R); hall(L, R);
      roses.forEach(r => { const e = r.t, x = mix(r.x0, r.x1, e), y = mix(r.y0, r.y1, e) - Math.sin(e * Math.PI) * 70; c.save(); c.translate(x, y); c.rotate(r.a + e * 5); c.strokeStyle = '#5F7F4C'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 13); c.stroke(); c.fillStyle = '#A3203F'; c.beginPath(); c.arc(0, -2, 5, 0, 7); c.fill(); c.fillStyle = '#D9667A'; c.beginPath(); c.arc(-1, -3, 2.2, 0, 7); c.fill(); c.restore(); });
      bits.forEach(b => { c.globalAlpha = Math.min(1, (1 - b.t) * 2); c.fillStyle = b.col; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fill(); }); c.globalAlpha = 1;
      const t = Math.floor(api.top()); c.fillStyle = '#FDF8EF'; c.fillRect(0, 0, W, t + 1);
      valance(L, R, t);
    }
    /* задник и декорации: с каждым верным ответом их больше */
    function scenery(L, R) {
      const f = c.createLinearGradient(0, g.top, 0, g.ft); f.addColorStop(0, '#F6CDB0'); f.addColorStop(1, '#FCEBD3'); c.fillStyle = f; c.fillRect(L, g.top, g.w, g.ft - g.top);
      const h = g.ft - g.top, u = Math.min(h, g.w * .55), hang = y => g.top + 22 + y;
      const seen = props.map(p => ({ n: p.n, e: api.calm ? 1 : cut(time - p.at, 0, .8) })).filter(p => p.e > 0), up = n => { const p = seen.find(x => x.n === n); return p ? 1 - Math.pow(1 - p.e, 3) : 0; };
      let e;
      if (e = up(1)) { const y = g.ft + (1 - e) * h * .5; c.fillStyle = '#C9D3AE'; c.beginPath(); c.moveTo(L, y); c.quadraticCurveTo(L + g.w * .22, y - h * .42, L + g.w * .5, y - h * .12); c.quadraticCurveTo(L + g.w * .78, y - h * .5, R, y - h * .06); c.lineTo(R, y + 2); c.lineTo(L, y + 2); c.fill(); c.fillStyle = '#AEBF8F'; c.beginPath(); c.moveTo(L, y); c.quadraticCurveTo(L + g.w * .4, y - h * .22, L + g.w * .7, y); c.fill(); }
      if (e = up(0)) { const x = L + g.w * .73, y = hang(u * .24) - (1 - e) * u * .6, r = u * .12; c.strokeStyle = '#B98B7B'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, g.top); c.lineTo(x, y - r); c.stroke(); c.fillStyle = '#EFB34F'; c.beginPath(); for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283 + (api.calm ? 0 : time * .1), q1 = k % 2 ? r * 1.15 : r * 1.5; c.lineTo(x + Math.cos(a) * q1, y + Math.sin(a) * q1); } c.fill(); c.fillStyle = '#F9D68D'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
      if (e = up(3)) castle(L + g.w * .5, g.ft + (1 - e) * h * .9, u * .62);
      if (e = up(5)) [[.3, .2, 1], [.56, .13, .8]].forEach(([fx, fy, s], k) => { const x = L + g.w * fx + (api.calm ? 0 : Math.sin(time * .5 + k) * 5), y = hang(u * fy) - (1 - e) * u * .6, r = u * .09 * s; c.strokeStyle = '#C79C8A'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - r, g.top); c.lineTo(x - r, y); c.moveTo(x + r, g.top); c.lineTo(x + r, y); c.stroke(); c.fillStyle = '#FFFBF3'; c.beginPath(); c.ellipse(x, y, r * 2, r * .75, 0, 0, 7); c.ellipse(x - r * .5, y - r * .5, r * .8, r * .7, 0, 0, 7); c.ellipse(x + r * .6, y - r * .35, r * .65, r * .55, 0, 0, 7); c.fill(); });
      /* пол */
      c.fillStyle = '#C08A62'; c.fillRect(L, g.ft, g.w, g.fl - g.ft + 3); c.strokeStyle = '#A8734D'; c.lineWidth = 2; c.beginPath(); for (let k = -8; k <= 8; k++) { c.moveTo(g.cx + k * g.w * .07, g.ft); c.lineTo(g.cx + k * g.w * .105, g.fl); } c.stroke();
      c.fillStyle = 'rgba(67,19,34,.18)'; c.fillRect(L, g.ft, g.w, 4);
      if (e = up(2)) tree(L + g.w * .17, g.ft + 8 + (1 - e) * h * .9, u * .74, '#86A570', '#6F8F59');
      if (e = up(4)) tree(L + g.w * .85, g.ft + 10 + (1 - e) * h * .9, u * .6, '#E3A05A', '#CE8746');
      if (e = up(6)) { const y = hang(0) + 2 - (1 - e) * 40; c.strokeStyle = '#8A5B3F'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(L + g.w * .1, y); c.quadraticCurveTo(g.cx, y + u * .24, R - g.w * .1, y); c.stroke(); for (let k = 1; k < 10; k++) { const t = k / 10, x = L + g.w * (.1 + .8 * t), yy = y + u * .48 * t * (1 - t); c.fillStyle = ['#A3203F', '#E9A23B', '#86A570'][k % 3]; c.beginPath(); c.moveTo(x - 7, yy - 1); c.lineTo(x + 7, yy - 1); c.lineTo(x, yy + 13); c.fill(); } }
    }
    function tree(x, y, h, a, b) { c.fillStyle = '#9A6A49'; c.fillRect(x - h * .045, y - h * .42, h * .09, h * .42); rr(x - h * .16, y - 4, h * .32, 6, 3, '#8A5B3F'); c.fillStyle = b; c.beginPath(); c.arc(x - h * .16, y - h * .5, h * .18, 0, 7); c.arc(x + h * .17, y - h * .52, h * .17, 0, 7); c.fill(); c.fillStyle = a; c.beginPath(); c.arc(x, y - h * .68, h * .24, 0, 7); c.arc(x, y - h * .5, h * .16, 0, 7); c.fill(); }
    function castle(x, y, h) {
      c.fillStyle = '#E9C2AE'; c.fillRect(x - h * .42, y - h * .5, h * .84, h * .5); for (let k = 0; k < 5; k++) c.fillRect(x - h * .42 + k * h * .18, y - h * .58, h * .12, h * .1);
      [[-.5, .78], [.28, .78]].forEach(([dx, t]) => { c.fillStyle = '#F3D3C1'; c.fillRect(x + dx * h, y - h * t, h * .22, h * t); c.fillStyle = '#A3203F'; c.beginPath(); c.moveTo(x + dx * h - h * .05, y - h * t); c.lineTo(x + dx * h + h * .11, y - h * (t + .26)); c.lineTo(x + dx * h + h * .27, y - h * t); c.fill(); c.fillStyle = '#9A5A58'; rr(x + dx * h + h * .07, y - h * t + h * .12, h * .08, h * .15, h * .04); c.fill(); });
      c.fillStyle = '#8A4A44'; c.beginPath(); c.arc(x, y - h * .2, h * .11, Math.PI, 0); c.lineTo(x + h * .11, y); c.lineTo(x - h * .11, y); c.fill();
    }

    /* актёр: x, y — под ногами */
    function doll(k, kind, x, y, h, o = {}) {
      const [col, light, hat] = KIND[kind], b = o.bow || 0, R = h * .5;
      k.save(); k.translate(x, y); if (!o.flat) { k.fillStyle = 'rgba(67,19,34,.2)'; k.beginPath(); k.ellipse(0, 0, R * .56, R * .1, 0, 0, 7); k.fill(); }
      k.translate(0, -(o.up || 0)); k.rotate(o.tilt || 0);
      k.fillStyle = '#E9A23B'; [-1, 1].forEach(s => { k.beginPath(); k.ellipse(s * R * .2, -R * .05 - (o.step ? Math.max(0, Math.sin(o.step * s)) * R * .14 : 0), R * .16, R * .07, 0, 0, 7); k.fill(); });
      k.scale(1 + b * .1, 1 - b * .3);
      k.fillStyle = col; [-1, 1].forEach(s => { k.beginPath(); k.moveTo(s * R * .16, -R * 1.34); k.lineTo(s * R * .5, -R * 1.58); k.lineTo(s * R * .44, -R * 1.1); k.fill(); });
      k.beginPath(); k.moveTo(0, -R * 1.46); k.bezierCurveTo(R * .62, -R * 1.46, R * .62, -R * .9, R * .56, -R * .55); k.bezierCurveTo(R * .52, -R * .1, R * .3, -R * .06, 0, -R * .06); k.bezierCurveTo(-R * .3, -R * .06, -R * .52, -R * .1, -R * .56, -R * .55); k.bezierCurveTo(-R * .62, -R * .9, -R * .62, -R * 1.46, 0, -R * 1.46); k.fill();
      k.fillStyle = light; k.beginPath(); k.ellipse(0, -R * .42, R * .34, R * .36, 0, 0, 7); k.fill();
      k.beginPath(); k.ellipse(-R * .2, -R * 1.04, R * .25, R * .25, 0, 0, 7); k.ellipse(R * .2, -R * 1.04, R * .25, R * .25, 0, 0, 7); k.fill();
      k.strokeStyle = col; k.globalAlpha = .45; k.lineWidth = Math.max(1, R * .035); k.beginPath(); for (let r = 0; r < 2; r++) for (let j = -1; j <= 1; j++) { k.moveTo(j * R * .18 - R * .06, -R * (.5 - r * .18)); k.quadraticCurveTo(j * R * .18, -R * (.43 - r * .18), j * R * .18 + R * .06, -R * (.5 - r * .18)); } k.stroke(); k.globalAlpha = 1;
      const shut = b > .25 || o.sad || (!o.flat && Math.sin(time * 1.3 + kind * 2) > .985);
      [-1, 1].forEach(s => {
        if (shut) { k.strokeStyle = '#431322'; k.lineWidth = Math.max(1.2, R * .05); k.lineCap = 'round'; k.beginPath(); k.arc(s * R * .2, -R * (o.sad ? .98 : 1.06), R * .1, o.sad ? Math.PI * 1.1 : .2, o.sad ? Math.PI * 1.9 : Math.PI - .2); k.stroke(); }
        else { k.fillStyle = '#431322'; k.beginPath(); k.arc(s * R * .18 + (o.look || 0) * R * .05, -R * 1.04, R * .115, 0, 7); k.fill(); k.fillStyle = '#fff'; k.beginPath(); k.arc(s * R * .18 + (o.look || 0) * R * .05 - R * .035, -R * 1.08, R * .04, 0, 7); k.fill(); }
      });
      k.fillStyle = '#E9A23B'; k.beginPath(); k.moveTo(-R * .09, -R * .94); k.lineTo(R * .09, -R * .94); k.lineTo(0, -R * .76); k.fill();
      const w = o.wave || 0; k.fillStyle = col; k.strokeStyle = 'rgba(67,19,34,.22)'; k.lineWidth = 1; [-1, 1].forEach(s => { k.save(); k.translate(s * R * .5, -R * .78); k.rotate(s * (-.22 - w * 1.9 + (b ? b * (s > 0 ? 1.4 : -.3) : 0))); k.beginPath(); k.ellipse(0, R * .28, R * .14, R * .34, 0, 0, 7); k.fill(); k.stroke(); k.restore(); });
      headwear(k, hat, R); k.restore();
    }
    function headwear(k, hat, R) {
      k.save(); k.translate(0, -R * 1.4);
      if (hat === 'crown') { k.fillStyle = '#E9A23B'; k.beginPath(); k.moveTo(-R * .32, R * .06); k.lineTo(-R * .38, -R * .34); k.lineTo(-R * .17, -R * .14); k.lineTo(0, -R * .42); k.lineTo(R * .17, -R * .14); k.lineTo(R * .38, -R * .34); k.lineTo(R * .32, R * .06); k.fill(); k.fillStyle = '#FFF4DC'; [-.2, 0, .2].forEach(x => { k.beginPath(); k.arc(x * R, -R * .03, R * .045, 0, 7); k.fill(); }); }
      if (hat === 'top') { rr(-R * .46, -R * .05, R * .92, R * .12, R * .05, '#3A2229', k); rr(-R * .28, -R * .56, R * .56, R * .55, R * .05, '#3A2229', k); k.fillStyle = '#A3203F'; k.fillRect(-R * .28, -R * .17, R * .56, R * .12); }
      if (hat === 'beret') { k.fillStyle = '#7C1631'; k.beginPath(); k.ellipse(R * .06, -R * .06, R * .46, R * .18, -.12, 0, 7); k.fill(); k.fillRect(R * .02, -R * .34, R * .06, R * .14); }
      if (hat === 'jester') { [-1, 1].forEach(s => { k.fillStyle = s > 0 ? '#A3203F' : '#5F7F4C'; k.beginPath(); k.moveTo(0, R * .08); k.lineTo(s * R * .36, R * .08); k.quadraticCurveTo(s * R * .4, -R * .4, s * R * .62, -R * .14); k.quadraticCurveTo(s * R * .3, -R * .74, 0, -R * .3); k.fill(); k.fillStyle = '#FFE3A8'; k.beginPath(); k.arc(s * R * .62, -R * .1, R * .08, 0, 7); k.fill(); }); }
      if (hat === 'bow') { k.fillStyle = '#A3203F'; [-1, 1].forEach(s => { k.beginPath(); k.moveTo(0, -R * .05); k.quadraticCurveTo(s * R * .2, -R * .4, s * R * .42, -R * .26); k.quadraticCurveTo(s * R * .46, 0, s * R * .36, R * .1); k.quadraticCurveTo(s * R * .18, R * .06, 0, -R * .05); k.fill(); }); k.fillStyle = '#7C1631'; k.beginPath(); k.arc(0, -R * .06, R * .1, 0, 7); k.fill(); }
      if (hat === 'wizard') { k.fillStyle = '#8B3A5E'; k.beginPath(); k.ellipse(0, R * .04, R * .52, R * .11, 0, 0, 7); k.fill(); k.beginPath(); k.moveTo(-R * .32, R * .02); k.quadraticCurveTo(-R * .05, -R * .4, R * .14, -R * .78); k.quadraticCurveTo(R * .2, -R * .3, R * .32, R * .02); k.fill(); k.fillStyle = '#F6C673'; [[-.08, -.14, .06], [.12, -.34, .05]].forEach(([x, y, r]) => { k.beginPath(); k.arc(x * R, y * R, r * R, 0, 7); k.fill(); }); }
      if (hat === 'chef') { k.fillStyle = '#FFFDF8'; k.beginPath(); k.arc(-R * .22, -R * .34, R * .2, 0, 7); k.arc(R * .22, -R * .34, R * .2, 0, 7); k.arc(0, -R * .44, R * .24, 0, 7); k.fill(); rr(-R * .3, -R * .3, R * .6, R * .36, R * .04, '#FFFDF8', k); k.fillStyle = '#EBD9CB'; k.fillRect(-R * .3, -R * .02, R * .6, R * .07); }
      if (hat === 'feather') { k.fillStyle = '#5F7F4C'; k.beginPath(); k.ellipse(0, R * .02, R * .54, R * .12, 0, 0, 7); k.fill(); k.beginPath(); k.arc(0, R * .02, R * .34, Math.PI, 0); k.fill(); k.fillStyle = '#F3B7B4'; k.save(); k.translate(R * .24, -R * .1); k.rotate(.5); k.beginPath(); k.ellipse(0, -R * .3, R * .09, R * .34, 0, 0, 7); k.fill(); k.restore(); }
      k.restore();
    }
    const faces = {};
    function face(kind) {                                         // портрет для карточки рисует та же функция
      if (faces[kind]) return faces[kind];
      const e = document.createElement('canvas'); e.width = e.height = 120; const k = e.getContext('2d'); doll(k, kind, 60, 152, 150, { flat: true });
      return faces[kind] = e.toDataURL();
    }

    function beams(px, beam, size, k) {                            // прожекторы из верхних углов
      [-1, 1].forEach(s => {
        const x0 = g.cx + s * g.w * .4, y0 = g.top + 18, y1 = g.fl - 7, r = g.h * size, gr = c.createLinearGradient(x0, y0, px, y1);
        gr.addColorStop(0, `rgba(255,240,200,${.5 * beam * k})`); gr.addColorStop(1, `rgba(255,236,190,${.24 * beam * k})`); c.fillStyle = gr; c.beginPath(); c.moveTo(x0 - 5, y0); c.lineTo(x0 + 5, y0); c.lineTo(px + r, y1); c.lineTo(px - r, y1); c.fill();
        c.fillStyle = `rgba(255,240,200,${.3 * beam * k})`; c.beginPath(); c.ellipse(px, y1, r, r * .2, 0, 0, 7); c.fill();
      });
    }
    function people(L, R) {
      if (fin >= 0) beams(g.cx, .7, 1.5, 1);
      const n = cast.length, back = g.h * (n > 5 ? .62 : .7), y0 = mix(g.ft, g.fl, .3), wide = g.w - wing() * 2 - back * .7;
      const bowAll = fin >= 0 ? [[.7, 1.5], [1.9, 2.7]].reduce((m, [a, b]) => Math.max(m, fin > a && fin < b ? Math.sin(cut(fin, a, b) * Math.PI) : 0), 0) : 0;
      cast.forEach((a, i) => {                                     // занятые в спектакле стоят сзади, в финале выходят вперёд
        const sx = g.cx + (n > 1 ? (i - (n - 1) / 2) * Math.min(back * 1.05, wide / (n - 1 || 1)) : -g.h * .9), t = ease(cut(time - a.at, 0, .7)), f = fin >= 0 ? ease(cut(fin, 0, .5)) : 0;
        const x = mix(a.x, sx, t), y = mix(mix(g.fl - 6, y0, t), g.fl - 8, f), h = mix(mix(g.h, back, t), n > 6 ? g.h * .72 : g.h * .86, f);
        const hop = api.calm ? 0 : fin > 2.7 ? Math.abs(Math.sin(fin * 7 + i)) * 8 : Math.sin(time * 2 + i * 1.7) * .8 + .8;
        doll(c, a.kind, x, y, h, { bow: bowAll, up: hop, wave: fin > 2.7 ? .8 : 0, step: t < 1 ? time * 16 : 0 });
      });
      const lead = act || front.some(a => !a.leave);
      if (dim > .01) { c.fillStyle = `rgba(67,19,34,${dim * .42})`; c.fillRect(L, g.top, g.w, g.fl - g.top + 3); }
      const px = act ? mix(off(act.side), slot(act.p, need), ease(act.t)) : lead ? slot(front[front.length - 1].p, front[front.length - 1].n) : g.cx;
      const beam = Math.max(dim, glow * .8);
      if (beam > .02 && fin < 0) beams(px, beam, .62, act && act.out ? Math.max(0, .5 - act.out) * (Math.sin(time * 50) > 0 ? 1 : .4) : 1);
      front.forEach(a => {
        const e = ease(Math.min(1, a.leave)), x = mix(slot(a.p, a.n), off(a.p < (a.n - 1) / 2 ? -1 : 1), e), b = a.bow ? Math.sin(Math.min(1, a.bow) * Math.PI) : 0;
        doll(c, a.kind, x, g.fl - 6, g.h * (a.n > 4 ? .8 : a.n > 2 ? .9 : 1), { bow: b, step: a.leave ? time * 16 : 0 });
        if (a.num && !a.leave) { const r = Math.max(8, g.h * .12); c.fillStyle = '#FFF8EC'; c.beginPath(); c.arc(x, g.fl - 6 - g.h * .17, r, 0, 7); c.fill(); c.strokeStyle = '#A3203F'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#7C1631'; c.font = `900 ${Math.round(r * 1.35)}px Nunito`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(a.p + 1, x, g.fl - 6 - g.h * .16); }
      });
      if (act) {
        const a = act, h = g.h * (need > 4 ? .8 : need > 2 ? .9 : 1);
        if (!a.out) doll(c, a.kind, px, g.fl - 6, h, { up: api.calm ? 0 : Math.abs(Math.sin(a.t * 13)) * 5, step: time * 18, look: -a.side });
        else {                                                    // тележка увозит за кулисы
          const go = cut(a.out, .42, 1), x = mix(px, off(a.side), go * go), y = g.fl - 12, cart = cut(a.out, .12, .4), cx0 = mix(off(a.side), px, ease(cart)), xx = go ? x : cx0;
          c.fillStyle = '#8A5B3F'; rr(xx - h * .34, y, h * .68, 6, 3, '#E2B25C'); c.fillStyle = '#431322'; [-.22, .22].forEach(s => { c.beginPath(); c.arc(xx + s * h, y + 8, 4, 0, 7); c.fill(); });
          doll(c, a.kind, x, y + (cart < 1 ? 5 : 0), h, { sad: true, tilt: go ? a.side * -.12 : Math.sin(time * 26) * .05 * (1 - cart), up: 0 });
        }
      }
    }
    function fold(x0, x1, y0, y1, dir) {                          // полотно занавеса со складками
      const w = x1 - x0; if (w < 1) return;
      const n = Math.max(3, Math.round(w / 22)), s = w / n, sway = api.calm ? 0 : Math.sin(time * 1.1) * 1.5;
      for (let i = 0; i < n; i++) { const x = x0 + i * s, f = c.createLinearGradient(x, 0, x + s, 0); f.addColorStop(0, '#7C1631'); f.addColorStop(.45, '#B12A49'); f.addColorStop(1, '#7C1631'); c.fillStyle = f; c.beginPath(); c.moveTo(x, y0); c.lineTo(x + s + .6, y0); c.lineTo(x + s + .6 + sway * dir, y1); c.quadraticCurveTo(x + s / 2 + sway, y1 + 5, x + sway * dir, y1); c.fill(); }
      c.fillStyle = '#E2B25C'; c.fillRect(x0, y1 - 8, w, 4);
    }
    function drapes(L, R) {
      const o = ease(curt), w = mix(g.w / 2 + 1, wing(), o); fold(L, L + w, g.top, g.fl - 2, 1); fold(R - w, R, g.top, g.fl - 2, -1);
    }
    function valance(L, R, t) {                                    // верхний ламбрекен прямо под текстом
      const a = W > g.w + 4 ? L : 0, b = W > g.w + 4 ? R : W, n = Math.max(6, Math.round((b - a) / 56)), s = (b - a) / n, h = Math.min(24, (g.low - g.top) * .16);
      for (let i = 0; i < n; i++) { const x = a + i * s; c.fillStyle = i % 2 ? '#93193A' : '#A3203F'; c.beginPath(); c.moveTo(x, t); c.lineTo(x + s, t); c.lineTo(x + s, t + h * .5); c.quadraticCurveTo(x + s / 2, t + h * 1.5, x, t + h * .5); c.fill(); c.strokeStyle = '#E2B25C'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, t + h * .5); c.quadraticCurveTo(x + s / 2, t + h * 1.5, x + s, t + h * .5); c.stroke(); }
      c.fillStyle = '#E2B25C'; c.fillRect(a, t, b - a, 4);
    }
    function walls(L, R) {                                         // на широком экране видны ложи
      const t = api.top();
      [[0, L], [R, W]].forEach(([a, b], s) => {
        const f = c.createLinearGradient(a, 0, b, 0); f.addColorStop(s ? 0 : 1, '#8A2A41'); f.addColorStop(s ? 1 : 0, '#5F1A2E'); c.fillStyle = f; c.fillRect(a, t, b - a, g.fl - t + 2);
        const x = s ? a : b - 22; c.fillStyle = '#E8C98E'; c.fillRect(x, t, 22, g.fl - t); c.fillStyle = '#D3A659'; c.fillRect(x + 5, t, 3, g.fl - t); c.fillRect(x + 14, t, 3, g.fl - t);
        const bw = Math.min(150, (b - a) * .6), bx = (a + b) / 2 + (s ? 6 : -6), by = t + (g.fl - t) * .62, bh = Math.min(110, (g.fl - t) * .4);
        if (bw > 60) { c.fillStyle = '#431322'; c.beginPath(); c.moveTo(bx - bw / 2, by); c.lineTo(bx - bw / 2, by - bh * .6); c.quadraticCurveTo(bx, by - bh * 1.3, bx + bw / 2, by - bh * .6); c.lineTo(bx + bw / 2, by); c.fill(); [-1, 0, 1].forEach(k => bird(bx + k * bw * .27, by + 10, bh * .5, k + 5 + s * 3, '#7B3A4C')); rr(bx - bw / 2 - 8, by, bw + 16, bh * .3, 10, '#E8C98E'); c.fillStyle = '#D3A659'; c.fillRect(bx - bw / 2, by + bh * .1, bw, 3); }
      });
    }
    function lamps(L, R) {                                         // рампа
      c.fillStyle = '#8A5B3F'; c.fillRect(L, g.fl, g.w, 7); c.fillStyle = '#E2B25C'; c.fillRect(L, g.fl, g.w, 3);
      const n = Math.round(g.w / 38); for (let i = 0; i < n; i++) { const x = L + g.w * (i + .5) / n, on = .5 + .5 * Math.max(glow, fin >= 0 ? .5 + .5 * Math.sin(time * 8 + i * 2) : 0); c.fillStyle = `rgba(255,217,140,${.25 * on})`; c.beginPath(); c.arc(x, g.fl, 11, Math.PI, 0); c.fill(); c.fillStyle = '#FFE3A8'; c.beginPath(); c.arc(x, g.fl + 1, 4, Math.PI, 0); c.fill(); }
    }
    function bird(x, y, h, i, col) {                               // зритель: силуэт со спины
      const hop = api.calm ? 0 : Math.abs(Math.sin(time * 9 + i * 1.9)) * h * .12 * clap; y -= hop;
      c.fillStyle = col; c.beginPath(); c.ellipse(x, y - h * .42, h * .33, h * .5, 0, 0, 7); c.fill(); [-1, 1].forEach(s => { c.beginPath(); c.moveTo(x + s * h * .06, y - h * .84); c.lineTo(x + s * h * .28, y - h * 1.02); c.lineTo(x + s * h * .27, y - h * .66); c.fill(); });
      if (clap > .1) { const a = api.calm ? .6 : Math.abs(Math.sin(time * 13 + i)); [-1, 1].forEach(s => { c.save(); c.translate(x + s * h * .28, y - h * .5); c.rotate(s * (2.2 + a * .5)); c.beginPath(); c.ellipse(0, h * .2, h * .08, h * .24, 0, 0, 7); c.fill(); c.restore(); }); }
    }
    function hall(L, R) {
      const y = g.low, f = c.createLinearGradient(0, g.fl, 0, y + 60); f.addColorStop(0, '#6B1E34'); f.addColorStop(1, '#4E1427'); c.fillStyle = f; c.fillRect(0, g.fl + 7, W, H - g.fl);
      const h = g.aud * 1.25, gap = h * .84, n = Math.ceil(W / gap / 2) + 1, me = Math.round(g.w * .37 / gap);
      for (let i = -n; i <= n; i++) if (i !== me) bird(g.cx + i * gap + (rnd(i, 1) - .5) * 5, y + 9 + rnd(i, 2) * 3, h * (.86 + rnd(i, 3) * .2), i + 40, i % 2 ? '#3E1020' : '#491426');
      const joy = owl.joy > .25 || fin >= 0, p = joy ? P.joy : P.back; if (p.width) { const oh = h * (joy ? 1.5 : 1.45), ow = oh * p.width / p.height, hop = api.calm ? 0 : Math.abs(Math.sin((owl.hop + (fin >= 0 ? fin : 0)) * Math.PI * 2)) * 9 * (fin >= 0 ? 1 : owl.hop); c.drawImage(p, g.cx + me * gap - ow / 2, y + (joy ? 20 : 13) - oh - hop, ow, oh); }
      for (let k = 0, yy = y + 4; yy < H + 30; k++, yy += 34) { c.fillStyle = k % 2 ? '#5A1830' : '#641C35'; for (let x = g.cx % 64 - 64 + (k % 2 ? 32 : 0); x < W + 10; x += 64) { c.beginPath(); c.moveTo(x + 3, yy + 40); c.lineTo(x + 3, yy + 12); c.quadraticCurveTo(x + 32, yy - 6, x + 61, yy + 12); c.lineTo(x + 61, yy + 40); c.fill(); } }
    }

    return { begin, ask, stop, key, resize: () => { resize(); measure(); }, auto: play };
  }
};
