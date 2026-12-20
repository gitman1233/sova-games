/* Режим «Раскопки»: расчистить в песке слова грамматической основы или проверить табличку с основой */
(() => {
'use strict';
/* «+слово» подлежащее, «=слово» сказуемое, «_» склеивает слова в один камень */
const words = t => t.split(' ').map(w => {
  const k = w[0] === '+' ? 's' : w[0] === '=' ? 'p' : '';
  return { k, text: (k ? w.slice(1) : w).replace(/_/g, '\u00a0'), dash: w === '—' };
});
const plain = t => words(t).map(w => w.text).join(' ');
const tail = s => s.match(/^(.*?)([,.!?:;…]*)$/).slice(1);      // слово и знак после него
const ink = t => words(t).map(w => { if (!w.k) return w.text; const [a, b] = tail(w.text); return `<em class="${w.k}">${a}</em>${b}`; }).join(' ');
const norm = s => s.toLowerCase().replace(/ё/g, 'е').split(/[^а-я-]+/).filter(x => x && x !== '-' && x !== 'и');
const cap = s => s[0].toUpperCase() + s.slice(1);
const isCheck = d => d.b !== undefined;
const right = d => d.r || d.b;

const BONE = '#FFF6E2', EDGE = '#8A5B3F';
/* ---------- находки: скелет и ваза, по восемь частей ---------- */
const stroke = (d, w) => `<path d="${d}" stroke="${EDGE}" stroke-width="${w + 3}"/><path d="${d}" stroke="${BONE}" stroke-width="${w}"/>`;
function beads(a, b, c, d, n, r0, r1) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), u = 1 - t, at = k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k];
    s += `<circle cx="${at(0).toFixed(1)}" cy="${at(1).toFixed(1)}" r="${(r0 + (r1 - r0) * t).toFixed(1)}" fill="${BONE}" stroke="${EDGE}" stroke-width="1.5"/>`;
  }
  return s;
}
const DINO = [
  stroke('M84 60L92 84 84 104 92 115', 5) + stroke('M76 58L68 84 78 106 72 115H84', 6.5),
  beads([5, 108], [14, 106], [24, 100], [36, 88], 8, 1.8, 3.4),
  [88, 97, 106, 115, 124].map((x, i) => stroke(`M${x} 54Q${x - 8} ${70 + (i % 4 ? 5 : 0)} ${x + 3} ${80 + (i % 4 ? 6 : 0)}`, 2.6)).join(''),
  beads([40, 84], [50, 74], [60, 60], [74, 54], 6, 3.6, 5),
  stroke('M132 58L138 82 132 104 138 115', 5) + stroke('M126 60L118 84 126 106 120 115H132', 6.5),
  beads([82, 51], [96, 42], [114, 42], [128, 51], 7, 5.4, 5.2),
  beads([137, 52], [150, 48], [158, 36], [166, 26], 6, 4.8, 3.4),
  `<path d="M166 22c-3-11 9-18 18-13 8 1 16 7 17 12 0 4-5 4-9 3l-8 1c-6 5-15 5-18-3z" fill="${BONE}" stroke="${EDGE}" stroke-width="2"/><path d="M180 27c7 4 14 3 18 0" stroke="${EDGE}" stroke-width="2"/><circle cx="178" cy="15" r="2.8" fill="${EDGE}"/>`
];
const VASE = 'M84 8H120L114 24C112 36 140 44 141 70 142 94 122 104 117 117H87C82 104 62 94 63 70 64 44 92 36 90 24Z';
const CUTS = ['40,0 104,0 98,20 100,36 40,30', '104,0 164,0 164,30 100,36 98,20', '40,88 94,92 100,106 98,122 40,122', '94,92 164,90 164,122 98,122 100,106', '40,30 100,36 108,50 96,64 40,58', '96,64 164,60 164,90 94,92 104,80', '40,58 96,64 104,80 94,92 40,88', '100,36 164,30 164,60 96,64 108,50'];
const JUG = `<path d="M91 18C66 14 56 36 68 54M113 18C138 14 148 36 136 54" stroke="#7C1631" stroke-width="7"/><path d="${VASE}" fill="#DD8259"/><g clip-path="url(#dgVase)"><path d="M50 8h104v7H50zM50 42h104v4H50zM50 92h104v4H50z" fill="#7C1631"/><path d="M50 50h104v36H50z" fill="#FBE3C0"/><path d="${[0, 1, 2, 3, 4].map(i => `M${64 + i * 19} 78c-6-12 6-22 12-15 4 6-5 10-6 4`).join('')}" stroke="#A3203F" stroke-width="3.5"/><path d="${[0, 1, 2, 3, 4, 5, 6].map(i => `M${66 + i * 12} 117l5-17 5 17z`).join('')}" fill="#7C1631"/><path d="M70 60c2-12 14-18 20-26" stroke="#fff" stroke-width="5" opacity=".35"/></g><path d="${VASE}" stroke="#7C1631" stroke-width="2"/>`;
const POT = CUTS.map((p, i) => `<g clip-path="url(#dgCut${i})">${JUG}<polygon points="${p}" stroke="#7C1631" stroke-width="1.5" opacity=".5" clip-path="url(#dgVase)"/></g>`);
const DEFS = `<defs><clipPath id="dgVase"><path d="${VASE}"/></clipPath>${CUTS.map((p, i) => `<clipPath id="dgCut${i}"><polygon points="${p}"/></clipPath>`).join('')}</defs>`;
const wheel = x => `<g class="dg-wheel"><circle cx="${x}" cy="138" r="11" fill="#8A5B3F"/><circle cx="${x}" cy="138" r="7" fill="#E6B98C"/><path d="M${x - 7} 138h14M${x} 131v14" stroke="#8A5B3F" stroke-width="2.5"/></g>`;
const cart = kind => `<svg class="dg-cart" viewBox="0 0 204 150" aria-hidden="true">${kind === 'vase' ? DEFS : ''}<g class="dg-flag"><path d="M8 120V26" stroke="#8A5B3F" stroke-width="3"/><path d="M9 26h58l-6 10 6 10H9z" fill="#A3203F"/><text x="34" y="40.500" text-anchor="middle">в музей</text></g><g fill="none" stroke-linecap="round" stroke-linejoin="round">${(kind === 'vase' ? POT : DINO).map(p => `<g class="dg-p">${p}</g>`).join('')}</g><path d="M2 118h200l-5 13H7z" fill="#C98B5E"/><path d="M2 118h200l-2 5H4z" fill="#E6B98C"/>${wheel(44)}${wheel(160)}</svg>`;
/* то, что лежит под словом: косточка или черепок */
const BIT = {
  dino: `<svg viewBox="0 0 48 30"><path d="M11 10c-6-7-12 2-6 6-6 4 0 12 6 7l25-4c6 5 13-2 7-6 5-5-2-11-7-6z" fill="${BONE}" stroke="${EDGE}" stroke-width="2.5" stroke-linejoin="round"/></svg>`,
  vase: '<svg viewBox="0 0 48 30"><path d="M5 9L26 3l17 9-6 14-25 1z" fill="#DD8259" stroke="#7C1631" stroke-width="2.5" stroke-linejoin="round"/><path d="M11 18l7-6 7 6 7-6 6 5" fill="none" stroke="#7C1631" stroke-width="3"/></svg>'
};
const BRUSH = '<svg class="dg-brush" viewBox="0 0 90 90" aria-hidden="true"><path d="M84 6c-5-5-12-2-16 4L43 38l10 10 27-26c6-4 9-11 4-16z" fill="#A3203F"/><path d="M79 9c-3-2-6 0-8 3L52 33" fill="none" stroke="#F3B7B4" stroke-width="3" stroke-linecap="round"/><path d="M45 35l11 11-9 9-11-11z" fill="#E9A23B"/><path d="M36 43l12 12c-4 16-20 24-42 30C10 66 18 48 36 43z" fill="#F6E3C0" stroke="#B98355" stroke-width="2"/><path d="M37 49C25 55 17 66 12 79M43 54C35 64 26 72 14 80" fill="none" stroke="#B98355" stroke-width="2" stroke-linecap="round"/></svg>';
/* пробковый шлем и место для него на каждом спрайте (проценты от картинки) */
const HATS = { think: [39, 16, 68, -15], joy: [54, 13, 50, 2], read: [53, 13, 66, -2], wave: [53, 13, 60, 6] };
const HAT = '<svg class="dg-hat" viewBox="0 0 160 84" aria-hidden="true"><path d="M30 60C30 24 50 8 80 8s50 16 50 52z" fill="#F3DDB4"/><path d="M80 8v46M54 15c-6 12-9 26-9 40M106 15c6 12 9 26 9 40" fill="none" stroke="#D3B27C" stroke-width="3"/><rect x="73" y="2" width="14" height="9" rx="4" fill="#D3B27C"/><path d="M29 50c30-10 72-10 102 0v12H29z" fill="#A3203F"/><path d="M2 72c14-14 36-18 78-18s64 4 78 18c-22 8-40 2-78 2s-56 6-78-2z" fill="#E7C993"/></svg>';

window.MODE = {
  help: 'Нажимай на слова основы',
  mapHint: 'Выбери участок и начни раскопки',
  dom: true,
  icon(done) {
    const at = [[31, 74, -14], [59, 60, 8], [86, 76, 16]];
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="111" rx="46" ry="5" fill="#F3DCD2"/><path d="M6 108C10 60 34 40 60 40s48 22 52 68z" fill="#EBCB98"/><path d="M6 108c3-14 8-26 14-35 10 8 20 3 30 10s22 0 32 5 12-4 18-8c6 10 10 20 12 28z" fill="#D9AC75"/><path d="M14 92c14-6 24 4 38 0s22 4 34 0 14 2 20 2l4 14H8z" fill="#C5905D"/><path d="M60 42V10" stroke="#8A5B3F" stroke-width="4" stroke-linecap="round"/><path d="M60 10h32l-7 9 7 9H60z" fill="#A3203F"/>${at.map(([x, y, a], i) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(1.25)"><path d="M-9-2c-4-5-9 1-5 4-4 3 0 8 5 5h17c4 4 9-1 6-5 4-4-1-8-6-4z" fill="${done[i] ? '#FFF6E2' : '#E3BE8A'}" stroke="${done[i] ? '#7C1631' : '#B98355'}" stroke-width="2" stroke-linejoin="round"/></g>`).join('')}</svg>`;
  },
  prompt: d => isCheck(d) ? `<span class="dg-q">Верно ли выписана основа?</span> <span class="dg-t">${plain(d.t)}</span>` : `<span class="dg-ask">${d.q || 'Расчисти грамматическую основу'}</span>`,
  solution: d => `${ink(d.t)}${isCheck(d) ? ` <span class="dg-base">Основа: <em>${right(d)}</em></span>` : d.q ? ` <span class="dg-base">${cap(d.q.replace('Расчисти ', '').replace('основу', 'основа'))}</span>` : ''}`,
  check(d) {
    const w = words(d.t), on = w.filter(x => x.k);
    if (!on.length) return 'не отмечена основа';
    if (/[+=_]/.test(w.map(x => x.text).join(''))) return 'лишний значок';
    if (!/[.!?…]$/.test(d.t)) return 'нет точки';
    if (!isCheck(d)) return w.filter(x => !x.k && !x.dash).length < 2 ? 'мало лишних слов' : null;
    if (!!d.ok === !!d.r) return 'верная основа не указана или лишняя';
    const a = norm(right(d)).sort().join(), b = norm(on.map(x => x.text).join(' ')).sort().join();
    if (a !== b) return `основа не совпадает с отметками: ${a} / ${b}`;
    if (!d.ok && norm(d.b).sort().join() === a) return 'неверная основа совпала с верной';
    return null;
  },
  css: `
@media(max-width:480px){.map-head{gap:12px}.map-head h1{font-size:7.3vw}.head-owl{width:88px}}
.dg-q{display:block;font-size:16px;line-height:1.3;color:#A3203F;margin-bottom:4px}
.dg-ask{display:inline-block;font-size:clamp(20px,5.8vw,30px)}
.right em.p,.errs em.p{text-decoration-style:double;text-decoration-thickness:2px}
.dg-base{display:block;font-size:16px;font-weight:700;color:#7A4A57}
.dg{position:relative;min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:8px;padding:6px 0 calc(6px + env(safe-area-inset-bottom));overflow:hidden;transition:padding .25s}
.dg-pit{position:relative;width:min(840px,calc(100% - 14px));margin:auto 0;padding:15px 8px 14px;border-radius:24px 20px 26px 18px;background:#D3A36C radial-gradient(rgba(124,74,40,.24) 1.5px,transparent 2px) 0 0/15px 13px;border:6px solid #F0D5A8;box-shadow:inset 0 12px 18px rgba(94,56,36,.42),0 6px 14px rgba(94,56,36,.22);display:flex;flex-wrap:wrap;justify-content:center;gap:7px 6px;flex:none}
.dg-dash{align-self:center;font-weight:900;font-size:20px;color:#5E3824}
.dg-w{position:relative;min-height:46px;min-width:44px;max-width:100%;padding:8px 11px;border-radius:16px 12px 17px 11px;background:linear-gradient(#F3DBB0,#E8C590);box-shadow:inset 0 -4px 0 rgba(160,105,60,.3),0 2px 3px rgba(94,56,36,.4);font-size:18px;line-height:1.2;font-weight:800;color:#431322;transform:rotate(var(--r));transition:transform .15s,background .25s}
.dg-w:nth-child(3n){border-radius:11px 17px 12px 18px}
.dg-w::after{content:"";position:absolute;inset:0;border-radius:inherit;background:radial-gradient(ellipse at 12% 104%,#D3A36C 0 13px,transparent 14px),radial-gradient(ellipse at 88% 106%,#D3A36C 0 15px,transparent 16px),radial-gradient(rgba(160,105,60,.3) 1px,transparent 1.5px) 0 0/9px 8px;pointer-events:none;transition:opacity .25s}
.dg-w:active{transform:rotate(var(--r)) scale(.96)}
.dg-w span{position:relative;z-index:1;display:inline-block;border-bottom:0 solid #A3203F}
.dg-w.got,.dg-w.late{background:#FFFDF4;box-shadow:0 0 0 3px #A97A58,0 4px 8px rgba(94,56,36,.4);transform:none}
.dg-w.got::after,.dg-w.late::after,.dg-w.rock::after{opacity:0}
.dg-w.s span{border-bottom-width:3px}
.dg-w.p span{border-bottom:6px double #A3203F}
.dg-w.late{box-shadow:0 0 0 3px #5F7F4C,0 4px 8px rgba(94,56,36,.4)}
.dg-w.rock{background:#C2B3A8;box-shadow:inset 0 -5px 0 rgba(67,19,34,.2),0 2px 3px rgba(94,56,36,.4);color:#5A4A46;animation:dg-no .45s}
@keyframes dg-no{20%,60%{transform:translateX(-6px) rotate(-2deg)}40%,80%{transform:translateX(6px) rotate(2deg)}}
.dg-slab{position:relative;width:min(560px,100%);min-height:112px;padding:18px 16px;border-radius:14px 18px 12px 20px;background:#FFFAEC;box-shadow:inset 0 0 0 4px #E7C993,inset 0 -8px 0 rgba(160,105,60,.22),0 5px 10px rgba(94,56,36,.42);display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;font-size:23px;line-height:1.25;font-weight:900;color:#431322}
.dg-slab small{font-size:15px;font-weight:700;color:#7A4A57}
.dg-slab s{font-size:17px;font-weight:700;color:#8C6A70;text-decoration-color:#A3203F;text-decoration-thickness:2px}
.dg-slab.good{box-shadow:inset 0 0 0 4px #5F7F4C,0 5px 10px rgba(94,56,36,.42)}
.dg-slab.good b{color:#3F5E31}
.dg-slab.shake{animation:dg-no .45s}
.dg-slab b{font-weight:900}
.dg-seal{position:absolute;right:-6px;top:-14px;width:50px;height:50px}
.dg-acts{display:flex;gap:10px;justify-content:center;align-items:center;min-height:50px;width:min(560px,calc(100% - 20px));flex:none}
.dg-btn{flex:1;max-width:270px;min-height:50px;padding:8px 14px;border-radius:17px;background:#FFFDF6;box-shadow:inset 0 0 0 3px #A3203F,0 4px 0 #7C1631;color:#7C1631;font-size:18px;line-height:1.15;font-weight:900;transition:transform .12s}
.dg-btn:active{transform:translateY(3px)}
.dg-btn.yes{background:#4F7040;color:#fff;box-shadow:0 4px 0 #3A5530}
.dg-btn.bad{background:#F6D3CB;animation:dg-no .45s}
.dg-count{padding:7px 18px;border-radius:15px;background:rgba(255,253,246,.94);font-size:17px;font-weight:800;color:#5E2C3B}
.dg-foot{position:relative;width:min(840px,calc(100% - 16px));height:128px;display:flex;align-items:flex-end;justify-content:space-between;flex:none}
.dg-owl{position:relative;height:116px;transform-origin:50% 100%}
.dg-owl img{height:100%;width:auto}
.dg-hat{position:absolute;transform:translate(-50%,-62%) rotate(var(--a))}
.dg-owl.hop{animation:dg-hop .46s 3}
@keyframes dg-hop{40%{transform:translateY(-16px) scale(.97,1.03)}}
.dg-cart{height:124px;width:auto;overflow:visible}
.dg-p{opacity:.2;transform-box:fill-box;transform-origin:center}
.dg-p.on{opacity:1}
.dg-flag{opacity:0;transition:opacity .3s}.dg-cart.go .dg-flag{opacity:1}
.dg-flag text{font:800 13px Nunito,sans-serif;fill:#fff}
.dg-wheel{transform-box:fill-box;transform-origin:center}
.dg-cart.go .dg-wheel{animation:dg-roll .7s linear infinite}
@keyframes dg-roll{to{transform:rotate(360deg)}}
.dg-air{position:absolute;inset:0;pointer-events:none;z-index:5;overflow:hidden}
.dg-air i{position:absolute;left:0;top:0;border-radius:50%}
.dg-bit{position:absolute;left:0;top:0;width:46px}
.dg-brush{position:absolute;left:0;top:0;width:74px;height:74px;opacity:0;filter:drop-shadow(0 5px 4px rgba(67,19,34,.3))}
@media(max-height:700px){.dg{gap:5px}.dg-pit{padding:11px 6px 10px;gap:6px 5px;border-width:5px}.dg-w{font-size:17px;min-height:44px;padding:7px 10px}.dg-foot{height:96px}.dg-owl{height:88px}.dg-cart{height:94px}.dg-slab{min-height:92px;padding:12px;font-size:21px}}
@media(min-width:800px){.dg-q{font-size:20px}.dg-pit{padding:26px 24px 24px;gap:13px 11px;border-width:9px}.dg-w{font-size:23px;min-height:56px;padding:11px 17px}.dg-dash{font-size:26px}.dg-slab{font-size:31px;min-height:136px}.dg-slab small{font-size:17px}.dg-slab s{font-size:22px}.dg-foot{height:190px}.dg-owl{height:176px}.dg-cart{height:184px}.dg-btn{min-height:56px;font-size:20px}.dg-count{font-size:19px}.dg-base{font-size:17px}}
@media(prefers-reduced-motion:reduce){.dg *{animation:none!important}}
`,

  create(canvas, api) {
    const c = canvas.getContext('2d'), layer = api.layer, rnd = (a, b) => a + Math.random() * (b - a);
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, back = null, backKey = '', q = null, list = [], got = 0, need = 0, lock = true, root = null, timers = [], kind = '', share = 0, grains = [];
    const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
    const later = (f, ms) => { const r = root; timers.push(setTimeout(() => { if (root && root === r) f(); }, api.calm ? Math.min(ms, 900) : ms)); };
    const box = el => { const r = el.getBoundingClientRect(), o = root.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }; };

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); backKey = '';
      grains = Array.from({ length: W > 800 ? 46 : 24 }, () => ({ x: Math.random(), y: Math.random(), v: rnd(.4, 1), r: rnd(1, 2.4) }));
      if (root) fit();
    }
    function begin() { resize(); kind = ''; share = 0; time = 0; prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
    function stop() { cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = []; layer.innerHTML = ''; root = null; q = null; lock = true; }

    /* ---------- новый участок ---------- */
    function ask(n) {
      timers.forEach(clearTimeout); timers = []; q = n; lock = true; got = 0;
      const d = n.data, test = isCheck(d);
      if (!kind) kind = TOPIC.stops.indexOf(n.stop) % 2 ? 'vase' : 'dino';
      list = test ? [] : words(d.t); need = list.filter(w => w.k).length;
      const pit = test ? `<div class="dg-slab"><b>${cap(d.b)}</b></div>`
        : list.map((w, i) => w.dash ? '<span class="dg-dash">—</span>' : `<button type="button" class="dg-w" data-i="${i}" style="--r:${rnd(-1.6, 1.6).toFixed(1)}deg"><span>${w.text}</span></button>`).join('');
      const acts = test ? '<button type="button" class="dg-btn">Верно</button><button type="button" class="dg-btn">Неверно</button>'
        : n.level ? '<button type="button" class="dg-btn">Это вся основа</button>' : `<div class="dg-count">Найдено слов: <span>0</span> из ${need}</div>`;
      layer.innerHTML = `<div class="dg"><div class="dg-pit">${pit}</div><div class="dg-acts">${acts}</div><div class="dg-foot"><div class="dg-owl"><img alt="">${HAT}</div>${cart(kind)}</div><div class="dg-air"></div></div>`;
      root = layer.firstElementChild; root.lastElementChild.innerHTML = BRUSH; layer.scrollTop = 0;
      owl('think'); parts(api.progress());
      $$('.dg-w').forEach(b => { b.onclick = () => tap(+b.dataset.i); });
      if (test) { const [a, b] = $$('.dg-btn'); a.onclick = () => judge(true); b.onclick = () => judge(false); if (!n.index) api.note('Сверь табличку с предложением'); }
      else if (n.level) { $('.dg-btn').onclick = whole; if (!n.index) api.note('Все слова нашлись — нажми кнопку'); }
      lock = false;
      if (api.calm) return;
      $$('.dg-w').forEach((b, i) => b.animate([{ opacity: 0, transform: 'translateY(16px) scale(.9)' }, { opacity: 1, transform: 'rotate(var(--r))' }], { duration: 260, delay: i * 32, easing: 'ease-out', fill: 'backwards' }));
      if (test) { $('.dg-slab').animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 -12px 0 0)' }], { duration: 520, easing: 'ease-in-out' }); sweep($('.dg-slab'), null, 1); }
    }
    function owl(name, hop) {
      const o = $('.dg-owl'), h = HATS[name]; o.querySelector('img').src = api.img(name);
      const s = o.querySelector('.dg-hat').style; s.left = h[0] + '%'; s.top = h[1] + '%'; s.width = h[2] + '%'; s.setProperty('--a', h[3] + 'deg');
      o.classList.toggle('hop', !!hop);
    }
    function parts(p) { share = p; $$('.dg-p').forEach((g, i, a) => g.classList.toggle('on', i < Math.floor(p * a.length + .001))); }

    /* ---------- кисточка и песок ---------- */
    function sweep(el, end, long) {
      const r = box(el), b = $('.dg-brush'), y = r.y + r.h * .5 - 58, x0 = r.x - 6, x1 = r.x + Math.max(8, r.w - 32), dur = long ? 520 : 330;
      if (api.calm) { if (end) end(); return; }
      const at = (x, dy, a) => `translate(${x}px,${y + dy}px) rotate(${a}deg)`;
      b.animate([{ transform: at(x0, 0, 0), opacity: 1 }, { transform: at(x0 + (x1 - x0) * .4, -5, 14), opacity: 1 }, { transform: at(x0 + (x1 - x0) * .6, 4, -8), opacity: 1 }, { transform: at(x1, -4, 12), opacity: 1, offset: .9 }, { transform: at(x1 + 10, -16, 18), opacity: 0 }], { duration: dur, easing: 'ease-in-out' });
      spray(r.x + r.w / 2, r.y + r.h * .7, ['#F0D5A8', '#D9AC75', '#C5905D'], long ? 20 : 12, r.w / 2);
      if (end) later(end, dur * .8);
    }
    function spray(x, y, cols, n, wide = 20, up = 90) {
      if (api.calm) return; const air = $('.dg-air');
      for (let i = 0; i < n; i++) {
        const e = document.createElement('i'), s = rnd(4, 9), a = x + rnd(-wide, wide), dx = rnd(-46, 46), h = rnd(up * .3, up);
        e.style.cssText = `width:${s}px;height:${s}px;background:${cols[i % cols.length]}`; air.append(e);
        e.animate([{ transform: `translate(${a}px,${y}px)`, opacity: 1 }, { transform: `translate(${a + dx * .6}px,${y - h}px)`, opacity: 1, easing: 'ease-in', offset: .4 }, { transform: `translate(${a + dx}px,${y + rnd(20, 60)}px)`, opacity: 0 }], { duration: rnd(520, 900), easing: 'ease-out' }).onfinish = () => e.remove();
      }
    }
    /* находка летит к тележке */
    function fly(el) {
      if (api.calm) return;
      const a = box(el), z = box($('.dg-cart')), e = document.createElement('div'); e.className = 'dg-bit'; e.innerHTML = BIT[kind]; $('.dg-air').append(e);
      const x0 = a.x + a.w / 2 - 23, y0 = a.y + a.h / 2 - 15, x1 = z.x + z.w / 2 - 23, y1 = z.y + z.h * .45;
      e.animate([{ transform: `translate(${x0}px,${y0}px) scale(.4)`, opacity: 0 }, { transform: `translate(${x0}px,${y0 - 34}px) scale(1.15)`, opacity: 1, offset: .28 }, { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 40}px) rotate(160deg)`, opacity: 1, offset: .62 }, { transform: `translate(${x1}px,${y1}px) rotate(340deg) scale(.7)`, opacity: 1 }], { duration: 640, easing: 'ease-in-out' }).onfinish = () => e.remove();
    }

    /* ---------- поиск основы ---------- */
    const btn = i => root.querySelector(`.dg-w[data-i="${i}"]`);
    function tap(i) {
      const w = list[i]; if (lock || !root || api.isBusy() || !w || w.dash || w.got) return;
      lock = true; const b = btn(i);
      sweep(b, () => {
        if (!w.k) return rock(b);
        w.got = true; got++; b.classList.add('got', w.k); api.mark(true); fly(b);
        const n = $('.dg-count span'); if (n) n.textContent = got;
        if (!q.level && got === need) return win();
        api.free(); lock = false;
      });
    }
    function rock(b) {                                            // под песком пусто
      api.mark(false); b.classList.add('rock'); owl('read');
      const r = box(b); spray(r.x + r.w / 2, r.y + r.h / 2, ['#C2B3A8', '#9C8B80', '#D9AC75'], 16, r.w / 2, 60);
      late();
    }
    function whole() {
      if (lock || !root || api.isBusy()) return; lock = true;
      const b = $('.dg-btn');
      if (got === need) { api.mark(true); b.classList.add('yes'); win(); return; }
      api.mark(false); b.classList.add('bad'); b.textContent = got ? 'Это ещё не всё' : 'Основа не найдена'; owl('read'); late();
    }
    function late() {                                             // показываем пропущенные слова
      let k = 0;
      list.forEach((w, i) => { if (w.k && !w.got) later(() => { const b = btn(i); b.classList.add('late', w.k); const r = box(b); spray(r.x + r.w / 2, r.y + r.h / 2, ['#F0D5A8', '#D9AC75'], 6, r.w / 2, 40); }, 560 + 170 * k++); });
      later(() => api.done(), 1450 + 170 * k);
    }

    /* ---------- проверка таблички ---------- */
    function judge(yes) {
      if (lock || !root || api.isBusy()) return; lock = true;
      const d = q.data, ok = yes === !!d.ok, b = $$('.dg-btn')[yes ? 0 : 1], s = $('.dg-slab');
      api.mark(ok); b.classList.add(ok ? 'yes' : 'bad');
      const show = () => {
        if (!d.ok) { s.innerHTML = `<s>${cap(d.b)}</s><small>Верно так:</small><b>${cap(d.r)}</b>`; const r = box(s); spray(r.x + r.w / 2, r.y + r.h / 2, ['#F0D5A8', '#E7C993', '#D9AC75'], 16, r.w / 2, 70); }
        s.classList.add('good');
        if (!ok) return;
        s.insertAdjacentHTML('beforeend', '<svg class="dg-seal" viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="22" fill="#4F7040" stroke="#FFFDF6" stroke-width="4"/><path d="M15 25l7 7 13-14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>');
        if (!api.calm) $('.dg-seal').animate([{ transform: 'scale(2.6)', opacity: 0 }, { transform: 'scale(.9)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 340, easing: 'ease-in' });
      };
      if (ok) { if (d.ok) show(); else { s.classList.add('shake'); later(show, 380); } fly(s); later(win, d.ok ? 120 : 460); }
      else { s.classList.add('shake'); owl('read'); later(show, 620); later(() => api.done(), 1900); }
    }

    /* ---------- участок расчищен: часть находки встаёт на место ---------- */
    function win() {
      owl('joy', true);
      const p = api.progress(), total = p ? Math.round(q.index / p) : TOPIC.round, next = Math.min(1, (q.index + 1) / total), was = share, last = next > .999;
      later(() => {
        parts(next);
        $$('.dg-p.on').forEach((g, i) => { if (i >= Math.floor(was * 8 + .001) && !api.calm) g.animate([{ transform: 'scale(1.7) translateY(-26px)', opacity: 0 }, { transform: 'scale(.94)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' }); });
        const r = box($('.dg-cart')); spray(r.x + r.w / 2, r.y + r.h * .5, ['#E9A23B', '#F3B7B4', '#FFF6E2'], 18, r.w * .4, 80);
      }, 620);
      if (last) later(() => {                                     // находка собрана: едет в музей
        const t = $('.dg-cart'); t.classList.add('go'); owl('wave');
        if (!api.calm) later(() => t.animate([{ transform: 'none' }, { transform: 'translateX(-10px)', offset: .12 }, { transform: `translateX(${W}px)` }], { duration: 1500, easing: 'ease-in', fill: 'forwards' }), 700);
      }, 1300);
      api.done(Math.max(last ? 3700 : 0, Math.min(3400, 1500 + (q.data.h || '').length * 17)));
      fit();
    }
    /* подсказка в две-три строки: сцена уступает ей место */
    function fit() { root.style.paddingTop = 6 + Math.max(0, Math.round(api.top() - layer.getBoundingClientRect().top)) + 'px'; }

    function key(k) {
      if (lock || !root) return false;
      const all = $$('.dg-w, .dg-btn');
      if (isCheck(q.data)) { if (k === '1' || k === 'arrowleft') { judge(true); return true; } if (k === '2' || k === 'arrowright') { judge(false); return true; } return false; }
      if (/^[1-9]$/.test(k)) { const b = $$('.dg-w')[k - 1]; if (!b) return false; tap(+b.dataset.i); return true; }
      if (k === '0' && q.level) { whole(); return true; }
      const d = { arrowright: 1, arrowdown: 1, arrowleft: -1, arrowup: -1 }[k]; if (!d) return false;
      const at = all.indexOf(document.activeElement); all[at < 0 ? 0 : (at + d + all.length) % all.length].focus(); return true;
    }
    /* ответ за ученика: тем же путём, что и нажатия */
    function auto(ok) {
      if (isCheck(q.data)) return judge(ok === !!q.data.ok);
      if (!ok) { if (q.level && Math.random() < .5) return whole(); return tap(list.findIndex(w => !w.k && !w.dash)); }
      const go = () => { if (lock) return later(go, 60); const i = list.findIndex(w => w.k && !w.got); if (i >= 0) { tap(i); later(go, 60); } else if (q.level) whole(); };
      go();
    }

    /* ---------- пустыня на холсте ---------- */
    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
      paint(); raf = requestAnimationFrame(tick);
    }
    function paint() {
      const top = Math.round(layer.getBoundingClientRect().top - canvas.getBoundingClientRect().top), k = W + '/' + H + '/' + top;
      if (k !== backKey) { backKey = k; scene(top); }
      c.drawImage(back, 0, 0, W, H);
      const hz = top + 54, v = q ? [14, 24, 46][q.level] : 14, t = api.calm ? 0 : time;
      // флажок на палатке
      const z = W >= 800 ? 1 : .72, fx = W / 2 - Math.min(W * .5 - 40, 560), fy = hz + (z < 1 ? 26 : 4) - 68 * z; c.fillStyle = '#A3203F'; c.beginPath(); c.moveTo(fx, fy); c.quadraticCurveTo(fx + 10 * z, fy - 4 + Math.sin(t * 5) * 3, fx + 24 * z, fy + 3 + Math.sin(t * 5 + 1) * 3); c.lineTo(fx, fy + 12 * z); c.fill();
      // песчинки на ветру
      c.fillStyle = 'rgba(176,118,70,.38)';
      grains.forEach(g => { const x = ((g.x * W + t * v * g.v * 3) % (W + 20)) - 10, y = hz + g.y * (H - hz) + Math.sin(t * 2 + g.x * 9) * 5; c.beginPath(); c.arc(x, y, g.r, 0, 7); c.fill(); });
    }
    function scene(top) {
      const d = canvas.width / W || 1; back = back || document.createElement('canvas'); back.width = canvas.width; back.height = canvas.height;
      const g = back.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      const hz = top + 54, m = W / 2, wide = W >= 800, tx = m - Math.min(W * .5 - 40, 560);
      const sky = g.createLinearGradient(0, 0, 0, hz + 20); sky.addColorStop(0, '#FDF8EF'); sky.addColorStop(Math.min(.8, top / (hz + 20)), '#FDF3E6'); sky.addColorStop(1, '#FBDCC8');
      g.fillStyle = sky; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(233,162,59,.32)'; g.beginPath(); g.arc(W - Math.min(W * .16, 190), hz - 4, 34, 0, 7); g.fill();
      const dune = (y, a, l, s, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, y + Math.sin(x / l + s) * a + Math.sin(x / l * 2.3 + s * 2) * a * .3); g.lineTo(W, H); g.fill(); };
      dune(hz - 12, 12, 120, 1, '#F2D3A9'); if (wide) { tent(g, tx - 96, hz + 10, 1); tent(g, tx, hz + 4, 1); }
      dune(hz + 12, 8, 90, 4, '#EBC694'); if (!wide) tent(g, tx, hz + 26, .72);
      // пласты земли
      const step = (H - hz) / 5; ['#E3B680', '#D9A66E', '#CF985F', '#C08550'].forEach((col, i) => dune(hz + 40 + step * (i + .5), 7, 70 + i * 22, i * 2.1, col));
      // окаменелости в пластах
      g.lineCap = 'round';
      for (let i = 0; i < W / 46; i++) {
        const x = (i * 137 + 30) % W, y = hz + 70 + (i * 83) % Math.max(30, H - hz - 90), r = 6 + i * 7 % 6; g.save(); g.translate(x, y); g.rotate(i * 1.7);
        g.strokeStyle = 'rgba(124,74,40,.3)'; g.fillStyle = 'rgba(255,246,226,.42)'; g.lineWidth = 2;
        if (i % 3 === 0) { g.beginPath(); for (let a = 0; a < 13; a += .4) g.lineTo(Math.cos(a) * a * r / 12, Math.sin(a) * a * r / 12); g.stroke(); }
        else if (i % 3 === 1) { g.beginPath(); g.arc(-r, 0, 4, 0, 7); g.arc(r, 0, 4, 0, 7); g.fill(); g.fillRect(-r, -2, r * 2, 4); }
        else { g.beginPath(); g.ellipse(0, 0, r, r * .6, 0, 0, 7); g.fillStyle = 'rgba(124,74,40,.17)'; g.fill(); }
        g.restore();
      }
    }
    function tent(g, X, Y, z) {
      g.save(); g.translate(X, Y); g.scale(z, z); const x = 0, y = 0;
      g.fillStyle = '#E6B0A4'; g.beginPath(); g.moveTo(x, y - 56); g.lineTo(x + 44, y + 12); g.lineTo(x - 44, y + 12); g.fill();
      g.fillStyle = '#F6D9CC'; g.beginPath(); g.moveTo(x, y - 56); g.lineTo(x - 44, y + 12); g.lineTo(x - 6, y + 12); g.fill();
      g.fillStyle = '#7C1631'; g.beginPath(); g.moveTo(x, y - 38); g.lineTo(x + 14, y + 12); g.lineTo(x - 12, y + 12); g.fill();
      g.strokeStyle = '#8A5B3F'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - 54); g.lineTo(x, y - 70); g.stroke(); g.restore();
    }
    return { begin, ask, stop, key, resize, auto };
  }
};
})();
