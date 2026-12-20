/* Режим «Кондитерская»: предложение — торт, между словами места для крема.
   Ученик выбирает насадку (— : , « ») и отмечает место, крем ложится знаком, торт уезжает покупателю.
   Второй вид заданий — заказ: правило записано на бланке, нужно выбрать торт с подходящим предложением.

   s: предложение, места в квадратных скобках: [—] [:] [,] [«] [»] знак нужен, [] место-обманка;  t: насадки через пробел
   m: [[правило, предложение], …], x: [лишние предложения] */
(() => {
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const marks = d => [...d.s.matchAll(/\[([^\]]?)\]/g)].map(m => m[1]);
const tools = d => (d.t || '—').split(' ');
const plain = d => d.s.replace(/ \[\] /g, ' ').replace(/\[(.?)\]/g, '$1');
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const NAME = { '—': 'Тире', ':': 'Двоеточие', ',': 'Запятая', '«»': 'Кавычки' };
/* знаки из крема, поле 36×46 */
const CREAM = {
  '—': '<path class="ln wide" d="M6 24h24"/><path class="hl" d="M6 22q3-2 6 0t6 0 6 0 5 0"/>',
  ':': '<path d="M18 7c5 1 7 5 5 8-2 4-8 4-10 0-1-3 1-6 5-8zM18 25c5 1 7 5 5 8-2 4-8 4-10 0-1-3 1-6 5-8z"/><path class="hl" d="M15 12l2-1M15 30l2-1"/>',
  ',': '<path d="M12 30a6 6 0 1112 1c0 6-4 11-10 13l-2-3c4-2 6-4 6-6-3 0-6-2-6-5z"/><path class="hl" d="M15 29q2-3 5-1"/>',
  '«': '<path class="ln" d="M17 14l-8 10 8 10M29 14l-8 10 8 10"/><path class="hl" d="M16 16l-5 6M28 16l-5 6"/>',
  '»': '<path class="ln" d="M7 14l8 10-8 10M19 14l8 10-8 10"/><path class="hl" d="M9 17l4 5M21 17l4 5"/>'
};
CREAM['«»'] = `<g transform="translate(-9 0) scale(.82 1)">${CREAM['«']}</g><g transform="translate(17 0) scale(.82 1)">${CREAM['»']}</g>`;
const art = v => `<svg viewBox="0 0 36 46" aria-hidden="true">${CREAM[v] || ''}</svg>`;

window.MODE = {
  help: 'Выбери насадку и нажми на место для знака',
  mapHint: 'Выбери торт и укрась его знаками',
  dom: true,
  icon(done) {
    const tier = (x, y, w, on, col) => { const r = w / 8; return `<rect x="${x}" y="${y}" width="${w}" height="25" rx="6" fill="${on ? col : '#FFF3E4'}" stroke="${on ? '#7C1631' : '#D9A98F'}" stroke-width="2"/><path d="M${x + 1} ${y + 7}v-1q0-5 5-5h${w - 12}q5 0 5 5v1${`a${((w - 2) / 8).toFixed(2)} ${r.toFixed(1)} 0 01-${((w - 2) / 4).toFixed(2)} 0`.repeat(4)}z" fill="${on ? '#FFF6EC' : '#F7D6CE'}"/>`; };
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="112" rx="40" ry="4.500" fill="#F3DCD2"/><path d="M52 100h14l6 10H46z" fill="#D9A98F"/><rect x="12" y="95" width="94" height="8" rx="4" fill="#C98F72"/>${tier(20, 70, 78, done[0], '#A3203F')}${tier(30, 45, 58, done[1], '#E9A23B')}${tier(40, 20, 38, done[2], '#F0A070')}<circle cx="59" cy="14" r="7" fill="#A3203F"/><path d="M60 8q3-6 10-5" fill="none" stroke="#5F7F4C" stroke-width="2.500" stroke-linecap="round"/></svg>`;
  },
  prompt: () => '',
  solution(d) {
    if (d.m) return d.m.map(([r, s]) => `<span style="display:block;font-weight:600;font-size:.88em">${esc(r)}</span><em style="text-decoration:none;display:block;margin:2px 0 8px">${esc(s)}</em>`).join('');
    return esc(d.s).replace(/ \[\] /g, ' ').replace(/\[\]/g, '').replace(/\[(.)\]/g, '<em>$1</em>');
  },
  check(d) {
    if (!d.h) return 'нет подсказки';
    if (d.m) {
      const all = [...d.m.map(p => p[1]), ...d.x];
      return new Set(all).size !== all.length || all.length < 3 || all.some(x => !x) ? 'предложения повторяются или их мало' : null;
    }
    const got = marks(d), t = tools(d), bad = got.find(v => v && !t.some(x => x.includes(v))), s = plain(d);
    if (!got.length) return 'нет мест: ' + d.s;
    if (bad) return `нет насадки ${bad}: ${d.s}`;
    if (t.some(x => !NAME[x])) return 'неизвестная насадка: ' + d.t;
    if (/ {2}|[^ ]—|—[^ ]|—$| [:,»]|« |[^ ]«|:[^ ]|,[^ ]|»[^ ,.]/.test(s)) return 'знак или пробел стоит не там: ' + d.s;
    if (!/[.!?»]$/.test(s)) return 'нет точки: ' + d.s;
    return null;
  },
  css: `
  .bk{position:relative;min-height:100%;display:flex;flex-direction:column;max-width:840px;margin:auto;padding:22px 12px calc(6px + env(safe-area-inset-bottom));overflow:hidden}
  .bk-mid{margin:auto 0;width:100%}
  .bk-cake{position:relative;animation:bkIn .45s var(--ease)}
  @keyframes bkIn{from{transform:translateX(-60px);opacity:0}}
  .bk-cake.sold{transform:translateX(115vw) rotate(3deg);transition:transform .6s cubic-bezier(.5,0,.8,.5)}
  .bk-top{height:20px;margin:0 2px;border-radius:16px 16px 0 0;background:#F3B7B4;position:relative}
  .bk-top::after{content:"";position:absolute;left:0;right:0;top:100%;height:13px;z-index:1;background:radial-gradient(circle at 50% 0,#F3B7B4 12px,transparent 12.500px) 0 0/30px 13px repeat-x}
  .bk-top i{position:absolute;bottom:12px;width:17px;height:17px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#E58A9A 0 3px,#A3203F 4px)}
  .bk-text{--lh:56px;position:relative;margin:0 2px;padding:12px 10px 0 14px;font-weight:800;font-size:var(--fs,20px);line-height:calc(var(--lh) - 9px);
    background:repeating-linear-gradient(#FFF9EF 0 calc(var(--lh) - 9px),#E7BE93 calc(var(--lh) - 9px) calc(var(--lh) - 6px),#D98A86 calc(var(--lh) - 6px) calc(var(--lh) - 3px),#E7BE93 calc(var(--lh) - 3px) var(--lh)) 0 12px #FFF9EF}
  .bk-text .w{display:inline-block;height:var(--lh);white-space:nowrap;vertical-align:top}
  .bk-plate{height:13px;margin:0 -5px;border-radius:4px 4px 14px 14px;background:linear-gradient(#FFF,#F6DCD4);box-shadow:0 8px 18px rgba(94,56,36,.2)}
  .bk-slot{position:relative;display:inline-block;width:36px;height:calc(var(--lh) - 9px);vertical-align:top;padding:0;margin:0 -4px 0 1px;border-radius:12px}
  .bk-slot.pre{margin:0 -1px 0 -5px}.bk-slot+.bk-slot{margin-left:5px;width:38px}
  .bk-slot::before{content:"";position:absolute;inset:0 -4px}
  .bk-slot::after{content:"";position:absolute;left:50%;top:50%;width:24px;height:24px;margin:-12px;border-radius:50%;border:2.500px dashed #D98A86;background:#FFF;transition:opacity .2s,border-color .2s}
  .bk-slot.cur::after{border-color:#A3203F;border-style:solid;box-shadow:0 0 0 4px rgba(163,32,63,.14)}
  .bk-slot.in::after,.bk-slot.seen::after{opacity:0}
  .bk-slot svg{position:absolute;left:0;top:50%;width:100%;height:46px;margin-top:-23px;overflow:visible;pointer-events:none;z-index:1}
  .bk svg path{fill:#A3203F}.bk svg .ln{fill:none;stroke:#A3203F;stroke-width:5.500;stroke-linecap:round;stroke-linejoin:round}.bk svg .wide{stroke-width:8}.bk svg .hl{fill:none;stroke:#F3B7B4;stroke-width:2;stroke-linecap:round}
  .bk-slot .put{animation:bkPipe .3s .2s var(--ease) backwards}
  @keyframes bkPipe{from{clip-path:inset(0 100% 0 0);transform:scale(.7)}to{clip-path:inset(0 -20% 0 0)}}
  .bk-slot.good .put{animation:bkJump .5s var(--ease)}
  @keyframes bkJump{40%{transform:translateY(-9px) scale(1.25)}}
  .bk-slot.bad .put{animation:bkMelt .9s ease-in forwards}
  .bk-slot.bad .put path{fill:#CFA39F}.bk-slot.bad .put .ln{fill:none;stroke:#CFA39F}
  @keyframes bkMelt{40%{transform:translateY(6px) scale(1.15,.8);opacity:.9}to{transform:translateY(19px) scale(1.6,.22);opacity:0}}
  .bk-slot .fix{animation:bkFix .45s .6s var(--ease) backwards}
  .bk-slot .fix path{fill:#E9A23B}.bk-slot .fix .ln{fill:none;stroke:#E9A23B}.bk-slot .fix .hl{fill:none;stroke:#FFF3D6}
  @keyframes bkFix{from{transform:scale(0)}}
  .bk-candle{position:absolute;left:50%;bottom:14px;width:12px;height:30px;margin-left:-6px;display:flex;align-items:flex-end}
  .bk-candle b{position:relative;display:block;width:100%;height:100%;border-radius:4px 4px 0 0;background:repeating-linear-gradient(135deg,#E9A23B 0 5px,#FFF3D6 5px 10px);min-height:3px}
  .bk-candle b::before{content:"";position:absolute;left:50%;bottom:100%;width:11px;height:16px;margin-left:-5.500px;border-radius:50%/70% 70% 30% 30%;background:radial-gradient(circle at 50% 75%,#FFF3D6 0 3px,#F0A070 5px);animation:bkFire .9s infinite alternate;transform-origin:50% 100%}
  @keyframes bkFire{to{transform:scale(.86,1.12) rotate(4deg)}}
  .bk-tip{min-height:50px;max-width:640px;margin:8px auto 0;padding:4px 6px;text-align:center;font-size:16px;line-height:1.3;display:flex;align-items:center;justify-content:center}
  .bk-tip span{background:rgba(255,251,243,.95);border-radius:14px;padding:5px 14px}
  .bk-tip span:empty{display:none}
  .bk-tip.ok span{background:#EAF2DF}
  .bk-foot{flex:none;min-height:122px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:9px;padding-left:102px}
  .bk-foot.few{min-height:104px}
  .bk-noz{display:flex;gap:8px;justify-content:center}
  .bk-noz button{position:relative;width:54px;height:54px;border-radius:17px;background:#fff;box-shadow:inset 0 0 0 2px #F3B7B4,0 3px 0 #E9C6BD;transition:transform .15s,box-shadow .15s}
  .bk-noz button.two{width:70px}
  .bk-noz button::before{content:"";position:absolute;left:50%;top:-7px;width:22px;height:9px;margin-left:-11px;background:#B9A7A2;clip-path:polygon(0 0,100% 0,78% 100%,22% 100%)}
  .bk-noz svg{width:36px;height:46px;display:block;margin:4px auto 0;overflow:visible}
  .bk-noz button[aria-pressed=true]{transform:translateY(-5px);box-shadow:inset 0 0 0 3px #A3203F,0 8px 12px rgba(124,22,49,.22)}
  .bk-foot .btn{width:100%;max-width:240px;min-height:50px}
  .bk-bag{position:absolute;left:0;top:0;width:44px;height:62px;z-index:4;pointer-events:none}
  .bk .bk-bag path{fill:#FFF6EC;stroke:#C98F72;stroke-width:2}.bk .bk-bag .tip{fill:#B9A7A2;stroke:none}.bk .bk-bag .tie{fill:#A3203F;stroke:none}
  .bk-sugar{position:absolute;left:0;top:0;width:10px;height:4px;border-radius:2px;z-index:4;pointer-events:none}
  .bk-order{position:relative;max-width:640px;margin:0 auto 12px;padding:14px 18px 13px;background:#fff;border-radius:6px 6px 16px 16px;border-top:7px solid #A3203F;box-shadow:0 5px 16px rgba(94,56,36,.16);text-align:center;font-weight:800;font-size:18px;line-height:1.28;animation:bkIn .4s var(--ease)}
  .bk-order small{display:block;font-size:14px;font-weight:700;color:var(--soft);margin-bottom:3px}
  .bk-list{display:grid;gap:9px;max-width:640px;margin:auto}
  .bk-item{display:flex;align-items:center;gap:11px;width:100%;min-height:54px;padding:8px 14px 8px 10px;border-radius:16px;background:#FFF9EF;box-shadow:inset 0 0 0 2px #EBCBB0,0 3px 0 #E7BE93;text-align:left;font-weight:700;font-size:17px;line-height:1.28;transition:transform .5s cubic-bezier(.5,0,.8,.5),box-shadow .2s}
  .bk-item svg{flex:none;width:34px;height:34px}
  .bk .bk-item svg path{fill:#F3B7B4}.bk .bk-item svg .c2{fill:#FFF3D6}.bk .bk-item svg .c3{fill:#D98A86}.bk .bk-item svg .c4{fill:#A3203F}
  .bk-item.cur{outline:3px solid #A3203F;outline-offset:2px}
  .bk-item.yes{box-shadow:inset 0 0 0 3px #86A570,0 3px 0 #5F7F4C;background:#F1F6E8}
  .bk-item.gone{transform:translateX(110vw)}
  .bk-item.no{background:#F6E4DE;opacity:.75;animation:bkNo .4s}
  .bk-item.need{box-shadow:inset 0 0 0 3px #E9A23B,0 3px 0 #C98F2B;background:#FFF6E0}
  @keyframes bkNo{25%{transform:translateX(-7px)}60%{transform:translateX(7px)}}
  @media(min-width:700px){.bk-text{--lh:64px}.bk-foot{padding-left:0}.bk-order{font-size:20px}.bk-item{font-size:18px}.bk-slot{width:40px}}
  @media(max-height:640px){.bk{padding-top:18px}.bk-text{--lh:53px}.bk-tip{min-height:42px;margin-top:4px}.bk-order{margin-bottom:9px;font-size:17px}.bk-item{font-size:16px}}`,

  create(canvas, api) {
    const c = canvas.getContext('2d'), L = api.layer;
    const pic = n => { const i = new Image(); i.src = api.img(n); return i; };
    const P = { think: pic('think'), joy: pic('joy'), wave: pic('wave') };
    const CAP = { think: [.46, .88, -.3], joy: [.49, .93, 0], wave: [.6, .93, .1] };   // где у совёнка макушка
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, q = null, slots = [], right = [], put = [], tool = '', cur = -1, state = '', limit = 0, left = 0, timers = [];
    let step = 0, guest = 0, kind = 0, veil = 0;                  // veil: совёнок прячется, если список заказов занял его место
    const owl = { pose: 'think', hop: 0, squeeze: 0 };
    const later = (f, ms) => timers.push(setTimeout(f, ms));
    const $ = s => L.querySelector(s), all = s => [...L.querySelectorAll(s)];

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      size();
    }
    function size() {
      const t = $('.bk-text'); if (!t || !q) return;
      const n = q.data.s.length;
      t.style.setProperty('--fs', (innerWidth > 800 ? (n > 110 ? 23 : 26) : n > 105 ? 18 : n > 70 ? 19 : 21) + 'px');
    }
    const desk = () => H - 52, ox = () => W < 700 ? 58 : W / 2 - Math.min(W * .38, 320), owlH = () => H < 620 ? 92 : W < 700 ? 108 : 138;

    function begin() { clear(); resize(); guest = 0; kind = 0; owl.pose = 'think'; prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
    function clear() { timers.forEach(clearTimeout); timers = []; L.innerHTML = ''; slots = []; q = null; state = ''; }
    function stop() { cancelAnimationFrame(raf); clear(); }

    function ask(n) {
      timers.forEach(clearTimeout); timers = []; q = n; owl.pose = 'think'; state = 'play'; cur = -1; limit = 0; left = 0;
      if (n.data.m) return askOrder();
      const d = n.data, kit = tools(d);
      right = marks(d); put = right.map(() => ''); tool = n.level > 0 && kit.length === 1 ? kit[0] : '';
      let i = 0;
      /* место занимает промежуток между словами и стоит при предыдущем слове, чтобы его вид не подсказывал знак */
      const text = d.s.replace(/ \[(—?)\] /g, '[$1] ').replace(/ \[(—?)\] /g, '[$1] ');
      const cell = pre => `<button type="button" class="bk-slot${pre ? ' pre' : ''}" data-i="${i++}" aria-label="Место для знака"></button>`;
      const html = text.split(' ').map(w => {
        const parts = w.split(/(\[.?\])/).filter(Boolean), at = parts.findIndex(x => x[0] !== '[');
        return `<span class="w">${parts.map((x, k) => x[0] === '[' ? cell(k < at) : esc(x)).join('')}</span>`;
      }).join(' ');
      limit = n.level === 2 && !api.calm ? 28 + d.s.length / 5 : 0; left = limit;
      L.innerHTML = `<div class="bk"><div class="bk-mid"><div class="bk-cake"><div class="bk-top">${limit ? '<span class="bk-candle"><b></b></span>' : ''}<i style="left:12%"></i><i style="left:31%"></i><i style="right:31%"></i><i style="right:12%"></i></div><p class="bk-text">${html}</p><div class="bk-plate"></div></div><p class="bk-tip" aria-live="polite"><span></span></p></div>
        <div class="bk-foot"><div class="bk-noz">${kit.map(k => `<button type="button" class="${k.length > 1 ? 'two' : ''}" data-k="${k}" aria-label="${NAME[k]}" aria-pressed="${k === tool}">${art(k)}</button>`).join('')}</div><button type="button" class="btn bk-done"></button></div></div>`;
      L.scrollTop = 0; size();
      slots = all('.bk-slot');
      slots.forEach((b, k) => { b.onclick = () => tapSlot(k); });
      all('.bk-noz button').forEach(b => { b.onclick = () => tapTool(b.dataset.k); });
      $('.bk-done').onclick = submit;
      if (n.level === 0) light(0);
      tip(n.level === 0 ? (slots.length > 1 ? 'Нужны ли здесь знаки? Выбери насадку для каждого места' : 'Нужен ли здесь знак? Выбери насадку') : n.index ? '' : MODE.help);
      label();
    }
    function tip(t, cls) { const p = $('.bk-tip'); if (!p) return; p.className = 'bk-tip ' + (cls || ''); p.firstChild.textContent = t; }
    function label() { const b = $('.bk-done'); if (b) b.textContent = put.some(Boolean) ? 'Готово' : slots.length > 1 ? 'Знаков не надо' : 'Знак не нужен'; }
    function light(k) { cur = k; slots.forEach((b, i) => b.classList.toggle('cur', i === k)); if (k >= 0) slots[k].scrollIntoView({ block: 'nearest' }); }
    const busy = () => state !== 'play' || api.isBusy();

    function tapTool(k) {
      if (busy()) return;
      tool = k; all('.bk-noz button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
      if (q.level === 0) {                                          // место уже указано: сразу кладём крем
        pipe(cur, k);
        const next = put.findIndex(x => !x); if (next >= 0) light(next);
      } else if (cur >= 0 && !put[cur]) { pipe(cur, k); light(-1); }
    }
    function tapSlot(k) {
      if (busy()) return;
      if (q.level === 0) { if (put[k]) wipe(k); light(k); return; }
      if (!tool) { light(k); tip('Теперь выбери насадку'); return; }
      light(-1);
      if (put[k] && put[k] === form(k, tool)) wipe(k); else pipe(k, tool);
    }
    const form = (k, t) => t === '«»' ? (slots[k].classList.contains('pre') ? '«' : '»') : t;
    function wipe(k) { put[k] = ''; slots[k].classList.remove('in'); slots[k].innerHTML = ''; label(); }
    function pipe(k, t) {
      put[k] = form(k, t); const b = slots[k];
      b.innerHTML = art(put[k]).replace('<svg', '<svg class="put"'); b.classList.add('in');
      bag(b); owl.squeeze = 1; label();
    }
    function bag(b) {                                              // мешок подлетает к месту и выдавливает крем
      if (api.calm) return;
      const box = $('.bk'), a = box.getBoundingClientRect(), r = b.getBoundingClientRect(), x = r.left - a.left + r.width / 2 - 22, y = r.top - a.top - 46;
      const e = document.createElement('div'); e.className = 'bk-bag';
      e.innerHTML = '<svg viewBox="0 0 44 62"><path d="M10 8C2 22 8 38 17 50h10C36 38 42 22 34 8z"/><path class="tip" d="M16 49h12l-4 12h-4z"/><path class="tie" d="M9 5h26v7H9z"/></svg>';
      box.append(e);
      const at = (px, py, s) => `translate(${px}px,${py}px) rotate(14deg) scale(${s})`;
      e.animate([{ transform: at(x - 30, y + 40, .6), opacity: 0 }, { transform: at(x - 9, y, 1), opacity: 1, offset: .3 }, { transform: at(x + 9, y, .92), opacity: 1, offset: .75 }, { transform: at(x + 20, y - 24, .7), opacity: 0 }], { duration: 560, easing: 'ease-out' }).onfinish = () => e.remove();
    }

    function submit() {
      if (busy()) return;
      state = 'shown'; light(-1);
      const ok = put.every((x, i) => x === right[i]);
      api.mark(ok);
      slots.forEach((b, i) => {
        b.tabIndex = -1; b.classList.add('seen');
        if (put[i] && put[i] === right[i]) { b.classList.add('good'); later(() => sugar(b), i * 80); }
        else {
          if (put[i]) b.classList.add('bad');
          if (right[i]) b.insertAdjacentHTML('beforeend', art(right[i]).replace('<svg', '<svg class="fix"'));
        }
      });
      $('.bk-foot').style.visibility = 'hidden';
      if (ok) win(q.data.h, () => $('.bk-cake').classList.add('sold'));
      else { owl.pose = 'wave'; tip(''); later(() => api.done(), 1700); }
    }
    function win(h, sell) {
      const t = Math.max(2000, h.length * 27);
      owl.pose = 'joy'; owl.hop = 1; tip(h, 'ok'); guest = .01; kind++;
      later(sell, t - 250);
      later(() => api.done(1500), Math.max(0, t - 1200));
    }
    function melt() {                                              // свеча догорела: то же задание, без штрафа
      put.forEach((x, i) => { if (x) wipe(i); });
      left = limit; light(-1); tip('Свеча догорела. Зажгли новую, предложение то же');
    }

    /* ---------- заказ: найти предложение к правилу ---------- */
    const slice = '<svg viewBox="0 0 34 34" aria-hidden="true"><path class="c3" d="M3 13h28v17a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><path class="c2" d="M3 18h28v4H3zM3 26h28v3H3z"/><path d="M3 15v-3Q17 2 31 12v3q-3 5-7 0-3 5-7 0-3 5-7 0-3 5-7 0z"/><path class="c4" d="M17 2a4 4 0 110 8 4 4 0 010-8z"/></svg>';
    function askOrder() {
      const d = q.data; step = 0; right = []; put = [];
      const list = shuffle([...d.m.map(p => p[1]), ...d.x]);
      L.innerHTML = `<div class="bk"><div class="bk-mid"><div class="bk-order"></div><div class="bk-list">${list.map((s, i) => `<button type="button" class="bk-item">${slice}<span>${esc(s)}</span></button>`).join('')}</div><p class="bk-tip" aria-live="polite"><span></span></p></div><div class="bk-foot few"></div></div>`;
      L.scrollTop = 0;
      slots = all('.bk-item'); slots.forEach((b, i) => { b.dataset.s = list[i]; b.onclick = () => choose(b); });
      order(); tip('');
    }
    function order() {
      const d = q.data, o = $('.bk-order');
      o.innerHTML = `<small>${d.m.length > 1 ? `Заказ ${step + 1} из ${d.m.length}` : 'Заказ'}. Выбери подходящий торт</small>${esc(d.m[step][0])}`;
      if (step) { o.style.animation = 'none'; void o.offsetWidth; o.style.animation = ''; }
    }
    function choose(b) {
      if (busy() || b.classList.contains('gone')) return;
      const d = q.data, ok = b.dataset.s === d.m[step][1];
      state = 'shown'; light(-1); tip(''); api.mark(ok);
      if (!ok) {
        const need = slots.find(x => x.dataset.s === d.m[step][1]);
        b.classList.add('no'); need.classList.add('need'); need.scrollIntoView({ block: 'nearest' });
        owl.pose = 'wave'; later(() => api.done(), 1500); return;
      }
      b.classList.add('yes'); sugar(b); owl.squeeze = 1;
      if (step < d.m.length - 1) {
        owl.pose = 'joy'; owl.hop = 1; guest = .01; kind++;
        later(() => b.classList.add('gone'), 420);
        later(() => { b.style.display = 'none'; step++; order(); owl.pose = 'think'; state = 'play'; L.scrollTop = 0; api.free(); }, 1000);
      } else win(d.h, () => b.classList.add('gone'));
    }

    function sugar(b) {                                            // разноцветная посыпка поверх торта
      if (api.calm) return;
      const box = $('.bk'), a = box.getBoundingClientRect(), r = b.getBoundingClientRect(), wide = Math.min(r.width, 280), x = r.left - a.left + r.width / 2, y = r.top - a.top + 4;
      for (let i = 0; i < 12; i++) {
        const e = document.createElement('i'); e.className = 'bk-sugar'; e.style.background = ['#A3203F', '#E9A23B', '#86A570', '#F0A070', '#6B2A55'][i % 5]; box.append(e);
        const dx = (Math.random() - .5) * 130, up = 30 + Math.random() * 60, sx = x + (Math.random() - .5) * wide, t = `rotate(${Math.random() * 360}deg)`;
        e.animate([{ transform: `translate(${sx}px,${y}px) ${t}`, opacity: 1, easing: 'ease-out' }, { transform: `translate(${sx + dx * .6}px,${y - up}px) ${t}`, opacity: 1, offset: .4, easing: 'ease-in' }, { transform: `translate(${sx + dx}px,${y + 70}px) rotate(400deg)`, opacity: 0 }], { duration: 850 + Math.random() * 300 }).onfinish = () => e.remove();
      }
    }
    function key(k) {
      if (state !== 'play') return false;
      if (k === 'arrowright' || k === 'arrowdown') light(Math.min(slots.length - 1, cur + 1));
      else if (k === 'arrowleft' || k === 'arrowup') light(Math.max(0, cur - 1));
      else if (q.data.m) { if (/^[1-5]$/.test(k) && slots[k - 1]) choose(slots[k - 1]); else if ((k === 'enter' || k === ' ') && cur >= 0) choose(slots[cur]); else return false; }
      else if (k === 'enter') submit();
      else if (k === ' ') { if (cur < 0) return false; const at = cur; tapSlot(at); light(at); }
      else { const t = tools(q.data).find(x => x === k || (k === '' && x === '—') || (k === '"' && x === '«»')); if (!t) return false; tapTool(t); }
      return true;
    }
    function auto(ok) {
      const d = q.data;
      if (d.m) {
        slots.find(x => x.style.display !== 'none' && (x.dataset.s === d.m[step][1]) === !!ok).click();
        if (ok && step < d.m.length - 1) { const at = step, go = () => { if (!q || q.data !== d) return; if (state === 'play' && step > at) auto(true); else setTimeout(go, 120); }; setTimeout(go, 1050); }
        return;
      }
      const want = right.slice();
      if (!ok) want[0] = want[0] ? '' : form(0, tools(d)[0]);
      want.forEach((v, i) => { if (!v || put[i] === v) return; const t = all('.bk-noz button').find(b => b.dataset.k.includes(v)); if (q.level === 0) { if (cur !== i) slots[i].click(); t.click(); } else { t.click(); slots[i].click(); } });
      later(() => $('.bk-done').click(), 450);
    }

    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
      if (limit && state === 'play' && !document.hidden) { left -= dt; const b = $('.bk-candle b'); if (b) b.style.height = Math.max(0, left / limit) * 100 + '%'; if (left <= 0) melt(); }
      owl.hop = Math.max(0, owl.hop - dt * 1.1); owl.squeeze = Math.max(0, owl.squeeze - dt * 2.5);
      const list = $('.bk-list'), near = list && W < 900 && list.getBoundingClientRect().bottom - canvas.getBoundingClientRect().top > desk() - owlH() * .95;
      veil += ((near ? 1 : 0) - veil) * Math.min(1, dt * 6);
      if (guest) guest = state === 'play' ? Math.max(0, guest - dt * 4) : Math.min(1, guest + dt * 3);
      draw(); raf = requestAnimationFrame(tick);
    }

    /* ---------- рисование ---------- */
    function draw() {
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#FDF8EF'); g.addColorStop(1, '#FBE6DF');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(243,183,180,.16)'; for (let x = 18; x < W; x += 56) c.fillRect(x, 0, 22, H);
      const top = api.top();
      shelves(top); awning(top);
      owlet();
      if (guest) visitor(W < 700 ? W - 66 : W / 2 + Math.min(W * .38, 320), desk() + 14 + (1 - guest) * 120);
      counter();
    }
    function rr(x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function awning(top) {
      const n = Math.max(8, Math.round(W / 92) * 2), w = W / n, g = c.createLinearGradient(0, 0, 0, top + w / 2);
      g.addColorStop(0, '#FEF3EE'); g.addColorStop(.6, '#FCE6E0'); g.addColorStop(1, '#F5C3BC');
      for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#FFFBF5' : g; c.beginPath(); c.moveTo(i * w, 0); c.lineTo(i * w + w + .5, 0); c.lineTo(i * w + w + .5, top - 4); c.arc(i * w + w / 2, top - 4, w / 2, 0, Math.PI); c.closePath(); c.fill(); }
      c.fillStyle = 'rgba(67,19,34,.05)'; c.fillRect(0, top - 5, W, 3);
    }
    function shelves(top) {                                        // на полках прибавляются готовые торты
      const space = desk() - top, rows = [top + space * .22, top + space * .46, top + space * .7], per = Math.max(3, Math.min(9, Math.floor(W / 118))), n = Math.round(api.progress() * per * 3);
      c.globalAlpha = .62;
      rows.forEach((y, r) => {
        c.fillStyle = '#E7C3A4'; c.fillRect(0, y, W, 8); c.fillStyle = '#D3A583'; c.fillRect(0, y + 8, W, 3);
        for (let k = 0; k < per; k++) { const x = W * (k + .5) / per + (r % 2 ? 12 : -8); if (r * per + k < n) mini(x, y, r * 3 + k); else { c.fillStyle = 'rgba(211,165,131,.35)'; c.beginPath(); c.ellipse(x, y - 2, 22, 4, 0, 0, 7); c.fill(); } }
      });
      c.globalAlpha = 1;
    }
    function mini(x, y, i) {
      const a = ['#A3203F', '#E9A23B', '#F0A070', '#86A570', '#6B2A55'][i % 5], w = 46, h = 17;
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y - 2, 30, 4, 0, 0, 7); c.fill();
      [[0, w], [1, w * .64]].forEach(([k, ww]) => { const yy = y - 4 - (k + 1) * h; c.fillStyle = k ? '#FFF3E4' : a; rr(x - ww / 2, yy, ww, h, 4); c.fill(); c.fillStyle = k ? a : '#FFF3E4'; for (let m = 0; m < 4; m++) { c.beginPath(); c.arc(x - ww / 2 + ww * (m + .5) / 4, yy + 2, ww / 8, 0, Math.PI); c.fill(); } });
      c.fillStyle = '#A3203F'; c.beginPath(); c.arc(x, y - 6 - h * 2, 5, 0, 7); c.fill();
    }
    function counter() {
      const y = desk();
      c.fillStyle = '#D9A98F'; c.fillRect(0, y, W, 9); c.fillStyle = '#C98F72'; c.fillRect(0, y + 9, W, H);
      c.fillStyle = '#FFF6EC'; for (let x = 0; x < W + 20; x += 26) { c.beginPath(); c.arc(x + 13, y + 9, 13, 0, Math.PI); c.fill(); }
      c.fillStyle = '#D98A86'; for (let x = 0; x < W + 20; x += 26) { c.beginPath(); c.arc(x + 13, y + 14, 2.400, 0, 7); c.fill(); }
    }
    function owlet() {
      const p = P[owl.pose]; if (!p.width) return;
      const h = owlH(), w = h * p.width / p.height, b = api.calm ? 0 : Math.sin(time * 2.4) * .012, jump = api.calm ? 0 : Math.abs(Math.sin((1 - owl.hop) * Math.PI * 2)) * owl.hop * 26;
      c.save(); c.translate(ox(), desk() + 20 - jump + veil * h); c.scale(1 - b, 1 + b); c.drawImage(p, -w / 2, -h, w, h);
      const [hx, hy, a] = CAP[owl.pose], s = h / 130;              // колпак
      c.save(); c.translate((hx - .5) * w, -h * hy); c.rotate(a); c.scale(s, s);
      c.fillStyle = '#fff'; c.strokeStyle = '#E9C6BD'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-19, -4); c.bezierCurveTo(-40, -14, -28, -38, -11, -30); c.bezierCurveTo(-6, -44, 12, -44, 14, -30); c.bezierCurveTo(32, -36, 38, -12, 19, -4); c.closePath(); c.fill(); c.stroke();
      rr(-19, -7, 38, 13, 4); c.fill(); c.stroke();
      c.strokeStyle = '#F3DCD2'; [-8, 0, 8].forEach(x => { c.beginPath(); c.moveTo(x, -11); c.lineTo(x * 1.15, -22); c.stroke(); });
      c.restore();
      c.translate(w * .3, -h * .36); c.rotate(-.5 - owl.squeeze * .25); c.scale(s * .8 * (1 + owl.squeeze * .12), s * .8);   // кондитерский мешок
      c.fillStyle = '#FFF6EC'; c.strokeStyle = '#C98F72'; c.lineWidth = 2.500; c.beginPath(); c.moveTo(-15, -28); c.bezierCurveTo(-24, -8, -14, 12, -6, 22); c.lineTo(6, 22); c.bezierCurveTo(14, 12, 24, -8, 15, -28); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#A3203F'; rr(-16, -34, 32, 9, 4); c.fill(); c.fillStyle = '#B9A7A2'; c.beginPath(); c.moveTo(-7, 21); c.lineTo(7, 21); c.lineTo(3, 34); c.lineTo(-3, 34); c.fill();
      c.restore();
    }
    function visitor(x, y) {                                       // покупатель: ёжик, зайчонок или мышка
      const k = kind % 3, hop = api.calm ? 0 : Math.abs(Math.sin(time * 7)) * 6 * guest, body = ['#C49A78', '#FFF3E4', '#CDBDB8'][k], edge = ['#8A5B3F', '#E3C4B4', '#8C7A78'][k];
      c.save(); c.translate(x, y - hop); c.lineWidth = 2.500; c.strokeStyle = edge;
      if (k === 0) { c.fillStyle = '#8A5B3F'; c.beginPath(); for (let i = 0; i <= 22; i++) { const a = Math.PI * (1 + i / 22), r = i % 2 ? 40 : 52; c.lineTo(Math.cos(a) * r, -34 + Math.sin(a) * r); } c.lineTo(42, 10); c.lineTo(-42, 10); c.fill(); }
      if (k === 1) [-1, 1].forEach(d => { c.save(); c.translate(d * 13, -62); c.rotate(d * .16); c.fillStyle = body; c.beginPath(); c.ellipse(0, -18, 9, 28, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#F3B7B4'; c.beginPath(); c.ellipse(0, -16, 4, 19, 0, 0, 7); c.fill(); c.restore(); });
      if (k === 2) [-1, 1].forEach(d => { c.fillStyle = body; c.beginPath(); c.arc(d * 27, -62, 17, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#F3B7B4'; c.beginPath(); c.arc(d * 27, -62, 10, 0, 7); c.fill(); });
      c.fillStyle = body; c.beginPath(); c.ellipse(0, 2, 30, 34, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(0, -38, 33, 29, 0, 0, 7); c.fill(); c.stroke();
      c.strokeStyle = '#431322'; c.lineWidth = 3; c.lineCap = 'round'; [-1, 1].forEach(d => { c.beginPath(); c.arc(d * 13, -40, 5, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.fillStyle = 'rgba(240,160,112,.5)'; c.beginPath(); c.arc(d * 22, -31, 5, 0, 7); c.fill(); });
      c.fillStyle = '#431322'; c.beginPath(); c.ellipse(0, -33, 4.500, 3.500, 0, 0, 7); c.fill(); c.beginPath(); c.arc(0, -29, 7, .25, Math.PI - .25); c.stroke();
      c.restore();
    }
    return { begin, ask, stop, key, resize, auto };
  }
};
})();
