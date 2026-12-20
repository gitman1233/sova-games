/* Режим «Чемодан»: совёнок едет в поездку и берёт только главное. Вещи — куски текста, приёмы сжатия — ремни, ошибки — бирки.
   Виды заданий (поле k): pack — уложить главное, out — вынуть лишнее, one — взять одну «сложенную» вещь, order — уложить по порядку, belt — ремень или бирка */
(() => {
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const bare = s => s.toLowerCase().replace(/[^а-яёa-z0-9]+/g, ' ').trim();
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const many = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c;
const gap = t => esc(t).replace('___', '<i class="su-gap"></i>');

window.MODE = {
  help: 'Нажми на вещь или перетащи её в чемодан',
  mapHint: 'Выбери полку и собери чемодан',
  dom: true,
  icon(done) {
    const it = [['M27 44c8-7 18-7 25 0l-3 15H30z', '#A3203F'], ['M51 45c6-9 18-9 24 0l-2 14H53z', '#E9A23B'], ['M73 46c5-7 14-7 19 0l-3 13H75z', '#86A570']];
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="111" rx="46" ry="5" fill="#F3DCD2"/>
      <path d="M22 52l7-35a7 7 0 017-6h46a7 7 0 017 6l7 35z" fill="#7C1631"/><path d="M29 50l6-30a4 4 0 014-3h40a4 4 0 014 3l6 30z" fill="#F8D9D2"/><path d="M40 22l-5 27M59 19v30M78 22l5 27" stroke="#F3B7B4" stroke-width="2"/>
      <path d="M14 50h90v12H14z" fill="#F8D9D2"/>${it.map(([d, f], i) => `<path d="${d}" fill="${done[i] ? f : '#FFF9EE'}" stroke="${done[i] ? 'none' : '#DFA9A8'}" stroke-width="2" stroke-linejoin="round"/>`).join('')}
      <path d="M12 58h94v42a8 8 0 01-8 8H20a8 8 0 01-8-8z" fill="#A3203F"/><path d="M12 58h94v8H12z" fill="#BE3D58"/><path d="M46 74a13 11 0 0126 0" fill="none" stroke="#5E1024" stroke-width="5" stroke-linecap="round"/>
      <path d="M24 58v50M94 58v50" stroke="#7C1631" stroke-width="7"/><rect x="18" y="68" width="12" height="11" rx="3" fill="#E9A23B"/><rect x="88" y="68" width="12" height="11" rx="3" fill="#E9A23B"/></svg>`;
  },
  prompt: () => '',
  solution(d) {
    const em = s => `<em>${s}</em>`;
    if (d.k === 'pack') return 'Главное: ' + d.x.filter(x => x[1]).map(x => em(esc(x[0]))).join('; ');
    if (d.k === 'out') return em(esc(d.r));
    if (d.k === 'order') return d.x.map((s, i) => `${i + 1}. ${esc(s)}`).join('<br>');
    if (d.k === 'belt') return `${esc(d.s)} <span class="su-a">${em(esc(d.a))}</span>`;
    return d.t.includes('___') ? esc(d.t).replace('___', em(esc(d.a))) : em(esc(d.a));
  },
  check(d) {
    if (!d.h) return 'нет пояснения';
    if (d.k === 'pack') {
      for (const [s] of d.x) if (!d.t.includes(s)) return 'этого нет в тексте: ' + s;
      const y = d.x.filter(x => x[1]).length; return y < 2 || d.x.length - y < 2 ? 'мало вещей' : null;
    }
    if (d.k === 'out') {
      if (bare(d.x.map(x => x[0]).join(' ')) !== bare(d.t)) return 'куски не складываются в предложение: ' + d.t;
      if (bare(d.x.filter(x => x[1]).map(x => x[0]).join(' ')) !== bare(d.r)) return 'итог не совпал: ' + d.r;
      return d.x.some(x => !x[1]) ? null : 'нечего вынимать';
    }
    if (d.k === 'order') return d.x.length > 2 && new Set(d.x).size === d.x.length ? null : 'плохой порядок';
    if (d.k === 'belt') return window.TOPIC.stops.some(s => s.options && s.options.includes(d.a)) ? null : 'нет такого ответа: ' + d.a;
    if (!d.q || new Set([d.a, ...d.w]).size !== d.w.length + 1 || d.w.length < 2) return 'варианты: ' + d.a;
    return null;
  },
  css: `
  .right .su-a{display:block;margin-top:6px}
  .right.long em,.right.xlong em{text-decoration:none}
  .su{position:relative;min-height:100%;display:flex;flex-direction:column;gap:9px;max-width:620px;margin:auto;padding:4px 12px calc(10px + env(safe-area-inset-bottom));user-select:none;-webkit-user-select:none}
  .su-main{flex:none;display:flex;flex-direction:column;gap:9px;position:relative;z-index:3}
  .su-text{background:#fff;border-radius:18px;padding:10px 14px 11px;font-size:16px;line-height:1.38;font-weight:600;box-shadow:0 4px 16px rgba(67,19,34,.11)}
  .su-text b{display:block;font-size:14px;line-height:1.2;font-weight:800;color:var(--soft);margin-bottom:2px}
  .su-text+.su-text{margin-top:-1px;background:#FFF3E2}
  .su-gap{display:inline-block;min-width:74px;height:1.1em;border-bottom:3px solid var(--wine);vertical-align:-2px;margin:0 2px}
  .su-gap.on{min-width:0;height:auto;border:0;vertical-align:baseline;font-style:normal;font-weight:900;color:var(--wine)}
  .su-q{display:flex;align-items:center;gap:9px;min-height:62px}
  .su-owl{width:52px;height:62px;object-fit:contain;object-position:50% 100%;flex:none;transform-origin:50% 100%}
  .su-owl.hop{animation:suHop .5s var(--ease) 2}
  @keyframes suHop{40%{transform:translateY(-12px) scale(1.04,.98)}80%{transform:scale(1.05,.94)}}
  .su-say{position:relative;flex:1;min-width:0;background:#fff;border-radius:16px 16px 16px 5px;padding:8px 13px 9px;font-size:16px;line-height:1.28;font-weight:800;box-shadow:0 4px 14px rgba(67,19,34,.1);text-wrap:pretty}
  .su-say small{display:block;font-size:15px;font-weight:700;color:var(--soft);margin-top:2px}
  .su-say.ok{background:#EAF2DF;font-weight:700}.su-say.ok b{color:#3F5A30;font-weight:900}
  .su-say.no{background:#FBE6DF;font-weight:700}.su-say.no b{color:var(--wine);font-weight:900}
  .su-shelf{position:relative;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-content:flex-end;min-height:58px;padding:0 4px 15px}
  .su-shelf:after{content:"";position:absolute;left:-4px;right:-4px;bottom:0;height:11px;border-radius:5px;background:linear-gradient(#C49A78 0 6px,#A9785A 6px);box-shadow:0 5px 10px rgba(94,56,36,.22)}
  .su-shelf.col{flex-direction:column;flex-wrap:nowrap;align-items:stretch;justify-content:flex-end}
  .su-shelf:empty:before{content:attr(data-empty);align-self:center;font-size:15px;color:var(--soft);font-weight:700}
  .chip{position:relative;min-height:46px;max-width:100%;padding:8px 14px 9px;border-radius:13px 13px 9px 9px;font-size:16px;line-height:1.25;font-weight:700;text-align:center;color:var(--ink);background:var(--c,#FFF1DD);box-shadow:inset 0 -5px 0 rgba(124,22,49,.09),0 3px 8px rgba(67,19,34,.14);touch-action:pan-y;overflow-wrap:anywhere}
  .chip:before{content:"";position:absolute;inset:4px;border:1.5px dashed rgba(124,22,49,.24);border-radius:9px 9px 6px 6px;pointer-events:none}
  .free .chip{touch-action:none}
  .col .chip,.k-order .chip{text-align:left;padding-left:16px}
  .chip:active{filter:brightness(.97)}
  .chip.drag{z-index:30;box-shadow:0 14px 26px rgba(67,19,34,.3);cursor:grabbing}
  .chip.good{box-shadow:0 0 0 3px var(--leaf-dark),0 3px 8px rgba(67,19,34,.14)}
  .chip.bad{box-shadow:0 0 0 3px var(--wine),0 3px 8px rgba(67,19,34,.14);animation:suShake .4s}
  .chip.miss{box-shadow:0 0 0 3.5px #E9A23B,0 3px 8px rgba(67,19,34,.14);animation:suBeat .6s 2}
  .chip.dim{opacity:.5}
  .chip u{position:absolute;right:8px;top:-9px;padding:1px 8px;border-radius:9px;background:var(--wine);color:#fff;font-size:13px;line-height:1.35;font-weight:800;text-decoration:none;white-space:nowrap}
  .chip.miss u{background:#E9A23B;color:var(--ink)}
  @keyframes suShake{25%{transform:translateX(-6px) rotate(-1.5deg)}75%{transform:translateX(6px) rotate(1.5deg)}}
  @keyframes suBeat{50%{transform:scale(1.03)}}
  .su-side{flex:1;display:flex;flex-direction:column;justify-content:flex-end;position:relative;z-index:2}
  .case{position:relative;flex:none;width:100%;max-width:560px;margin:32px auto 0;perspective:900px;perspective-origin:50% 0;display:flex;flex-direction:column;animation:suIn .45s var(--ease)}
  @keyframes suIn{from{transform:translateX(-60px);opacity:0}}
  .case.hopc{animation:suCase .45s var(--ease)}
  @keyframes suCase{35%{transform:translateY(-12px) rotate(-1deg)}75%{transform:translateY(0) scale(1.02,.97)}}
  .case.go{transform:translateX(115%) rotate(3deg);opacity:0;transition:transform .5s cubic-bezier(.6,0,.9,.4),opacity .5s .1s}
  .tub{position:relative;flex:1;display:flex;min-height:84px;border:8px solid #A3203F;border-bottom-width:5px;border-radius:20px 20px 4px 4px;background:repeating-linear-gradient(90deg,#FBE6DF 0 15px,#F8D9D2 15px 30px);box-shadow:inset 0 9px 16px rgba(94,16,36,.28)}
  .lin{position:relative;flex:1;min-width:0;min-height:71px;display:flex;flex-wrap:wrap;gap:8px;align-content:center;justify-content:center;padding:11px 8px}
  .lin:empty:before{content:attr(data-empty);align-self:center;text-align:center;font-size:15px;line-height:1.3;color:#8A4A58;font-weight:700;padding:0 10px}
  .k-order .lin{counter-reset:n;flex-direction:column;flex-wrap:nowrap;align-items:stretch}
  .k-order .lin .chip{counter-increment:n;padding-left:44px}
  .k-order .lin .chip:after{content:counter(n);position:absolute;left:11px;top:50%;width:24px;height:24px;margin-top:-13px;border-radius:50%;background:var(--wine);color:#fff;font-size:15px;line-height:24px;text-align:center;font-weight:900}
  .k-one .lin .chip{text-align:left}
  .wall{position:relative;flex:none;height:60px;border-radius:0 0 18px 18px;background:linear-gradient(#BE3D58 0 4px,#A3203F 4px 46px,#8C1A36);display:flex;align-items:center;justify-content:center;box-shadow:0 10px 18px rgba(67,19,34,.25);z-index:4}
  .k-one .wall,.k-belt .wall{height:34px}
  .lt{position:absolute;top:2px;width:30px;height:22px;border-radius:6px;background:linear-gradient(#F3BE66,#E9A23B);box-shadow:0 2px 0 #B9761B;transition:transform .16s}
  .lt:after{content:"";position:absolute;left:11px;top:7px;width:8px;height:8px;border-radius:50%;background:#7C1631}
  .lt.a{left:24px}.lt.b{right:24px}
  .shut .lt{transform:translateY(-11px)}
  .su-close{min-height:46px;min-width:150px;padding:8px 24px;border-radius:15px;background:#FFF6E4;color:var(--deep);font-weight:900;font-size:17px;box-shadow:0 4px 0 #5E1024;transition:transform .12s}
  .su-close:active{transform:translateY(3px);box-shadow:0 1px 0 #5E1024}
  .su-close.idle{background:#DDA7AC;color:#5E1024}
  .grip{width:78px;height:15px;border:6px solid #5E1024;border-top:0;border-radius:0 0 14px 14px;margin-top:-16px}
  .lid{position:absolute;left:0;right:0;top:0;bottom:56px;transform-origin:50% 0;transform:rotateX(var(--open,103deg));transform-style:preserve-3d;transition:transform .42s cubic-bezier(.5,0,.8,.6);z-index:3;pointer-events:none}
  .k-one .lid,.k-belt .lid{bottom:30px}
  .lid i{position:absolute;inset:0;border-radius:20px 20px 10px 10px;-webkit-backface-visibility:hidden;backface-visibility:hidden}
  .lid .out{background:linear-gradient(90deg,transparent 46px,#7C1631 46px 60px,transparent 60px calc(100% - 60px),#7C1631 calc(100% - 60px) calc(100% - 46px),transparent calc(100% - 46px)),linear-gradient(#B52C4B,#A3203F 60%);box-shadow:inset 0 0 0 4px #BE3D58,inset 0 0 0 6px rgba(94,16,36,.35)}
  .lid .in{transform:rotateX(180deg);background:repeating-linear-gradient(90deg,#F8D9D2 0 15px,#F3C9C2 15px 30px);box-shadow:inset 0 0 0 8px #A3203F}
  .shut .lid{transform:rotateX(0)}
  .jam .lid{animation:suJam .95s ease-in-out}
  @keyframes suJam{0%{transform:rotateX(var(--open,103deg))}30%{transform:rotateX(38deg)}45%{transform:rotateX(52deg)}60%{transform:rotateX(34deg)}100%{transform:rotateX(var(--open,103deg))}}
  .pry .lid{animation:suPry .8s var(--ease)}
  @keyframes suPry{40%{transform:rotateX(46deg)}}
  .sticker{position:absolute;display:grid;place-items:center;background:#FDF3DF;color:var(--wine);font-size:13px;font-weight:900;border-radius:50%;width:46px;height:46px;transform:rotate(-12deg);opacity:.95}
  .strap{position:absolute;left:-6px;right:-6px;top:50%;margin-top:-34px;z-index:6;display:flex;justify-content:center}
  .belts .chip,.strap .chip{--c:#8A5B3F;color:#fff;border-radius:10px;min-height:48px;padding:8px 18px 9px 46px;text-align:center;font-weight:800;box-shadow:inset 0 -4px 0 rgba(67,19,34,.22),0 3px 8px rgba(67,19,34,.2)}
  .belts .chip{width:100%}
  .belts .chip:before,.strap .chip:before{inset:5px 5px 5px 40px;border-color:rgba(255,235,205,.6);border-width:1.5px 0;border-radius:0}
  .belts .chip:after,.strap .chip:after{content:"";position:absolute;left:9px;top:50%;width:27px;height:32px;margin-top:-16px;border:5px solid #E9A23B;border-radius:8px;background:linear-gradient(90deg,transparent 7px,#E9A23B 7px 11px,transparent 11px)}
  .strap .chip{width:100%}
  .tags .chip,.k-tag .strap .chip{--c:#FFF1DD;color:var(--ink);padding:8px 12px 9px 32px;border-radius:24px 10px 10px 24px;min-height:50px;box-shadow:inset 0 0 0 2px #E5C9A8,0 3px 8px rgba(67,19,34,.14)}
  .tags{display:grid;grid-template-columns:1fr 1fr}
  .tags .chip:before,.k-tag .strap .chip:before{inset:auto;left:11px;top:50%;width:13px;height:13px;margin-top:-7px;border:3px solid #C49A78;border-radius:50%;background:#FDF8EF}
  .tags .chip:after,.k-tag .strap .chip:after{display:none}
  .k-tag .strap{left:16%;right:16%;margin-top:-30px}
  .k-tag .strap .chip{animation:suSwing 1s .3s ease-in-out;transform-origin:17px 50%}
  @keyframes suSwing{25%{transform:rotate(5deg)}50%{transform:rotate(-4deg)}75%{transform:rotate(2deg)}}
  .strap .chip.fall{animation:suFall .8s .1s ease-in forwards}
  @keyframes suFall{30%{transform:rotate(-5deg)}to{transform:translateY(90px) rotate(22deg);opacity:0}}
  .su.stick .su-side{position:sticky;bottom:0;z-index:4;background:linear-gradient(rgba(252,236,228,0),rgba(252,236,228,.96) 40px)}
  .su.stickw .wall{position:sticky;bottom:0}
  .su-bit{position:absolute;left:50%;top:40%;width:11px;height:7px;border-radius:3px;z-index:9;pointer-events:none}
  @media(max-height:640px){.su{gap:7px}.su-main{gap:7px}.su-q{min-height:54px}.su-owl{width:44px;height:54px}.su-text{padding:8px 12px 9px;line-height:1.34}.su-say{padding:6px 12px 7px}.case{margin-top:30px}.tub{min-height:74px}.lin{min-height:61px;padding:9px 6px;gap:7px}.su-shelf{gap:7px}.wall{height:56px}.lid{bottom:52px}.chip{padding-top:7px;padding-bottom:8px}}
  @media(max-width:379px){.tags .chip{padding-left:29px;padding-right:8px}}
  @media(min-width:900px) and (max-height:800px){.su .su-text{font-size:18px;line-height:1.42;padding:14px 22px 15px}.su .su-main{gap:12px}.su .su-q{min-height:104px}.su .su-owl{width:92px;height:106px}.su .chip{padding:8px 17px 10px;font-size:17px}.su .su-shelf{gap:9px}}
  @media(min-width:900px){
    .su.stick .su-side{background:none}
    .su{flex-direction:row;align-items:stretch;gap:46px;max-width:1160px;padding:14px 24px 34px}
    .su-main{flex:1.18 1 0;justify-content:center;gap:16px}
    .su-side{flex:1 1 0;justify-content:flex-end}
    .su-text{font-size:19px;line-height:1.48;padding:18px 24px 20px;border-radius:24px}.su-text b{font-size:15px}
    .su-q{gap:16px;min-height:118px}.su-owl{width:104px;height:122px}.su-say{font-size:19px;padding:14px 20px 15px;border-radius:22px 22px 22px 6px}.su-say small{font-size:16px;margin-top:4px}
    .chip{font-size:18px;padding:11px 20px 13px;cursor:grab}.su-shelf{gap:12px;padding-bottom:19px;min-height:76px}.su-shelf:after{height:13px}
    .case{--open:113deg;margin-top:104px;perspective:1900px}.tub{flex:none;min-height:212px}.lin{min-height:199px;gap:11px;padding:14px}.lid{bottom:68px}.k-belt .tub{min-height:190px}
    .k-one .lid,.k-belt .lid{bottom:40px}.k-one .wall,.k-belt .wall{height:44px}
    .wall{height:72px}.lt{width:36px;height:26px}.lt:after{left:14px;top:9px}.lt.a{left:46px}.lt.b{right:46px}.su-close{min-height:50px;min-width:190px;font-size:19px}
    .belts .chip{width:auto;flex:1}.belts{flex-wrap:nowrap}.strap{margin-top:-44px}.lin:empty:before{font-size:17px}
  }`,

  create(canvas, api) {
    const c = canvas.getContext('2d'), L = api.layer;
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, q = null, chips = [], state = '', timers = [], packed = 0, shown = 0, limitCap = 0, floor = 0, clickAc = null;
    const $ = s => L.querySelector(s), later = (f, ms) => timers.push(setTimeout(f, ms));
    const rnd = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5; return s - Math.floor(s); };
    const TINT = ['#FFF1DD', '#FBE3DC', '#EDF1E0', '#F8EBCB', '#F4E3E8'];

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); fit(true);
    }
    /* если всё помещается, вещи можно тянуть в любую сторону; иначе оставляем прокрутку */
    function fit(grow) {
      const s = $('.su'); if (!s) return;
      const tight = L.scrollHeight > L.clientHeight + 3, low = $('.case').offsetHeight < L.clientHeight * .46, multi = !!$('.su-close');
      s.classList.toggle('free', !tight); s.classList.toggle('stick', tight && multi && low); s.classList.toggle('stickw', tight && multi && !low);   // на маленьком экране чемодан или хотя бы кнопка всегда на виду
      const lid = $('.lid').offsetHeight; $('.case').style.setProperty('--open', 90 + Math.asin(Math.min(1, (innerWidth < 900 ? 22 : 88) / lid)) * 57.3 + 'deg');
      if (grow) {
        const t = $('.tub'); t.style.minHeight = ''; const spare = innerWidth < 900 ? $('.su-side').clientHeight - $('.case').offsetHeight - 32 : 0;
        if (spare > 4) t.style.minHeight = Math.min(Math.max(t.offsetHeight, 176), t.offsetHeight + spare) + 'px';
      }
      const r = $('.wall').getBoundingClientRect(), z = canvas.getBoundingClientRect(); floor = r.bottom - z.top;
    }
    function clear() { timers.forEach(clearTimeout); timers = []; L.innerHTML = ''; chips = []; q = null; state = ''; drag = null; }
    function begin() { clear(); packed = shown = 0; prev = 0; resize(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
    function stop() { cancelAnimationFrame(raf); clear(); }

    /* щелчок замков: свой короткий звук, если звук включён */
    function click() {
      if (document.getElementById('sound').getAttribute('aria-pressed') !== 'true') return;
      try {
        clickAc = clickAc || new (window.AudioContext || window.webkitAudioContext)(); if (clickAc.state === 'suspended') clickAc.resume();
        for (const at of [0, .07]) { const n = clickAc.createBufferSource(), b = clickAc.createBuffer(1, 900, 22050), d = b.getChannelData(0), g = clickAc.createGain(); for (let i = 0; i < 900; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / 900, 7); g.gain.value = .35; n.buffer = b; n.connect(g).connect(clickAc.destination); n.start(clickAc.currentTime + at); }
      } catch (e) {}
    }

    /* ---------- задание ---------- */
    const TALK = { pack: 'Уложи в чемодан главное, лишнее оставь на полке', out: 'Чемодан не закрывается. Вынь лишнее' };
    function ask(n) {
      timers.forEach(clearTimeout); timers = []; q = n; state = 'play'; drag = null;
      const d = n.data, k = d.k, opts = n.stop.options || [], tag = k === 'belt' && opts.length > 3;
      const talk = TALK[k] || (k === 'order' ? d.t ? 'Уложи микротемы в том порядке, в каком они идут в тексте' : 'Уложи предложения так, чтобы получился связный текст' : k === 'belt' ? tag ? 'Что не так в изложении? Выбери бирку' : 'Каким приёмом сжали текст? Выбери ремень' : d.q);
      const text = k === 'belt' ? `<p class="su-text"><b>${tag ? 'Исходный текст' : 'Было'}</b>${esc(d.f)}</p><p class="su-text"><b>${tag ? 'Изложение' : 'Стало'}</b>${esc(d.s)}</p>` : d.t ? `<p class="su-text">${gap(d.t)}</p>` : '';
      const list = k === 'pack' ? shuffle(d.x.map(([t, r]) => ({ t, r }))) : k === 'out' ? d.x.map(([t, r]) => ({ t, r })) : k === 'order' ? mixed(d.x) : k === 'belt' ? opts.map(t => ({ t, r: t === d.a })) : shuffle([d.a, ...d.w].map(t => ({ t, r: t === d.a })));
      const short = k === 'one' && list.every(x => x.t.length < 20), row = k === 'pack' || k === 'out' || short, multi = k === 'pack' || k === 'out' || k === 'order';
      limitCap = k === 'order' ? d.x.length : multi ? list.filter(x => x.r).length : 1;
      L.innerHTML = `<div class="su k-${k}${tag ? ' k-tag' : ''}"><div class="su-main">${text}
        <div class="su-q"><img class="su-owl" src="${api.img('think')}" alt=""><p class="su-say" aria-live="polite"><span>${esc(talk)}</span><small></small></p></div>
        <div class="su-shelf${tag ? ' tags' : k === 'belt' ? ' belts' : row ? '' : ' col'}" data-empty="${k === 'out' ? 'Лишнее положи сюда' : 'На полке ничего не осталось'}"></div></div>
        <div class="su-side"><div class="case${k === 'belt' ? ' shut' : ''}"><div class="tub"><div class="lin" data-empty="${k === 'belt' ? '' : k === 'one' ? 'Здесь место для одной вещи' : `Здесь место для ${limitCap} ${many(limitCap, 'вещи', 'вещей', 'вещей')}`}"></div></div>
        <div class="lid"><i class="in"></i><i class="out">${k === 'belt' ? '<span class="sticker" style="right:26%;top:9px">ОГЭ</span>' : ''}</i></div>${k === 'belt' ? '<div class="strap"></div>' : ''}
        <div class="wall"><span class="lt a"></span>${multi ? '<button type="button" class="su-close">Закрыть</button>' : '<span class="grip"></span>'}<span class="lt b"></span></div></div></div></div>`;
      L.scrollTop = 0;
      const tint = Math.random() * 5 | 0;
      chips = list.map((x, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.style.setProperty('--c', k === 'belt' ? '' : TINT[(i + tint) % 5]); b.textContent = x.t;
        const o = { ...x, b, in: k === 'out' };
        b.onclick = () => { if (moved) { moved = false; return; } tap(o); };
        b.onpointerdown = e => grab(e, o);
        $(o.in ? '.lin' : '.su-shelf').append(b); return o;
      });
      if (multi) $('.su-close').onclick = close;
      count(); fit(true);
    }
    /* порядок на полке не должен совпасть с верным */
    function mixed(x) { let a; do a = shuffle(x.map((t, i) => ({ t, r: i }))); while (a.every((o, i) => o.r === i)); return a; }
    const inside = () => [...$('.lin').children].map(b => chips.find(o => o.b === b));
    function count() {
      const k = q.data.k, n = inside().length, s = $('.su-say small'), b = $('.su-close'); if (!s || state !== 'play') return;
      if (b) b.classList.toggle('idle', n !== limitCap);
      const first = q.index === 0 && n === (k === 'out' ? chips.length : 0);
      s.textContent = k === 'out' ? (n > limitCap ? `Лишних вещей: ${n - limitCap}${first ? '. Нажми на вещь или перетащи её' : ''}` : n === limitCap ? 'Теперь закрывай' : 'Вынуто слишком много')
        : k === 'pack' || k === 'order' ? (first ? 'Нажми на вещь или перетащи её' : `Уложено: ${n} из ${limitCap}`) : '';
      s.hidden = !s.textContent;
    }

    /* ---------- перекладывание ---------- */
    /* запоминаем, где вещи были, меняем местами и плавно доводим до нового места */
    function flip(change, who) {
      const was = chips.map(o => o.b.getBoundingClientRect()); change();
      if (api.calm) return;
      chips.forEach((o, i) => {
        const a = was[i], z = o.b.getBoundingClientRect(), dx = a.left - z.left, dy = a.top - z.top; if (Math.abs(dx) + Math.abs(dy) < 2) return;
        const main = o === who; o.b.style.zIndex = main ? 8 : '';
        o.b.animate(main ? [{ transform: `translate(${dx}px,${dy}px)` }, { transform: `translate(${dx * .45}px,${dy * .45 - 26}px) rotate(${dx > 0 ? -3 : 3}deg)`, offset: .5 }, { transform: 'none' }] : [{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: main ? 340 : 240, easing: 'ease-out' }).onfinish = () => { o.b.style.zIndex = ''; };
      });
    }
    function move(o, to, before) {
      if (to && !before && q.data.k === 'out') { const n = inside().find(x => chips.indexOf(x) > chips.indexOf(o)); before = n && n.b; }   // слова возвращаются на своё место
      flip(() => { o.b.style.transform = ''; o.in = to; $(to ? '.lin' : '.su-shelf').insertBefore(o.b, before || null); }, o); count(); fit();
    }
    function tap(o) {
      if (state !== 'play' || api.isBusy()) return;
      const k = q.data.k;
      if (k === 'one') return single(o);
      if (k === 'belt') return strap(o);
      move(o, !o.in);
    }

    let drag = null, moved = false;
    function grab(e, o) {
      if (state !== 'play' || api.isBusy() || e.button) return; moved = false;
      if (e.pointerType === 'touch' && !$('.su').classList.contains('free')) return;   // страница прокручивается: палец листает, вещь берём нажатием
      const b = o.b; drag = { o, x: e.clientX, y: e.clientY, on: false };
      const go = ev => {
        if (!drag || drag.o !== o) return; const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
        if (!drag.on) { if (Math.hypot(dx, dy) < 9) return; drag.on = moved = true; b.classList.add('drag'); try { b.setPointerCapture(ev.pointerId); } catch (x) {} }
        b.style.transform = `translate(${dx}px,${dy}px) rotate(2deg)`;
      };
      const end = ev => {
        b.removeEventListener('pointermove', go); b.removeEventListener('pointerup', end); b.removeEventListener('pointercancel', end);
        const g = drag; drag = null; if (!g || !g.on) return;
        b.classList.remove('drag'); setTimeout(() => { moved = false; }, 60);
        if (ev.type === 'pointercancel' || state !== 'play') { move(o, o.in, b.nextSibling); return; }
        const r = $('.case').getBoundingClientRect(), hit = ev.clientY > r.top - 12 && ev.clientX > r.left - 16 && ev.clientX < r.right + 16, k = q.data.k;
        if (k === 'one' || k === 'belt') { if (hit) { if (k === 'one') single(o); else strap(o); } else flip(() => { b.style.transform = ''; }, o); return; }
        const near = q.data.k === 'order' && hit ? chips.filter(x => x.in && x !== o).sort((a, z) => a.b.getBoundingClientRect().top - z.b.getBoundingClientRect().top).find(x => { const z = x.b.getBoundingClientRect(); return ev.clientY < z.top + z.height / 2; }) : null;
        move(o, hit, near ? near.b : hit === o.in ? b.nextSibling : null);
      };
      b.addEventListener('pointermove', go); b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
    }

    /* ---------- проверка ---------- */
    function owl(p, hop) { const i = $('.su-owl'); i.src = api.img(p); i.classList.toggle('hop', !!hop && !api.calm); }
    function say(cls, head, text) { const s = $('.su-say'); s.className = 'su-say ' + cls; s.innerHTML = `${head ? `<b>${head}</b> ` : ''}${esc(text)}`; }
    function see() { const s = $('.case'); if (L.scrollHeight > L.clientHeight + 3) s.scrollIntoView({ block: 'end', behavior: api.calm ? 'auto' : 'smooth' }); }
    /* пояснение после ответа должно быть видно целиком */
    function peek() {
      const a = $('.su-say').getBoundingClientRect(), z = L.getBoundingClientRect(), low = $('.su').classList.contains('stick') ? $('.case').getBoundingClientRect().top : z.bottom;
      const by = a.bottom + 10 > low ? a.bottom + 10 - low : a.top - 8 < z.top ? a.top - 8 - z.top : 0; if (by) L.scrollBy({ top: by, behavior: api.calm ? 'auto' : 'smooth' });
    }
    const label = (o, cls, text) => { o.b.classList.add(cls); if (text) o.b.insertAdjacentHTML('beforeend', `<u>${text}</u>`); };
    function jam() { const b = $('.case'); b.classList.remove('jam'); void b.offsetWidth; b.classList.add('jam'); }

    function close() {
      if (state !== 'play' || api.isBusy()) return;
      const now = inside(), k = q.data.k;
      if (now.length !== limitCap) {                                  // ещё не ответ: чемодан переполнен или полупустой
        const more = now.length > limitCap, n = Math.abs(now.length - limitCap), s = $('.su-say small'); s.hidden = false;
        if (more) jam();
        s.textContent = k === 'order' ? 'Уложи все вещи, потом закрывай' : more ? `Не закрывается: ${n} ${many(n, 'вещь лишняя', 'вещи лишние', 'вещей лишние')}` : k === 'out' ? `Верни ещё ${n} ${many(n, 'вещь', 'вещи', 'вещей')}: без них мысль рассыплется` : `Есть место ещё для ${n} ${many(n, 'вещи', 'вещей', 'вещей')}`;
        return;
      }
      const ok = k === 'order' ? now.every((o, i) => o.r === i) : now.every(o => o.r);
      state = 'shown'; api.mark(ok); see();
      if (ok) return win();
      jam(); owl('wave');
      if (k === 'order') { now.forEach((o, i) => label(o, o.r === i ? 'good' : 'bad')); say('no', 'Не тот порядок.', 'Связь между мыслями потерялась'); later(() => api.done(), 1600); return; }
      say('no', 'Не закрывается.', k === 'out' ? 'Вынуто нужное, а лишнее осталось внутри' : 'Внутри лишнее, а главное осталось на полке');
      const extra = now.filter(o => !o.r), lost = chips.filter(o => o.r && !o.in);
      later(() => { extra.forEach(o => { move(o, false); label(o, 'bad', 'лишнее'); }); lost.forEach(o => label(o, 'miss', 'главное')); }, 620);
      later(() => api.done(), 2100);
    }
    function win() {
      const b = $('.case'), h = q.data.h;
      b.classList.add('shut'); owl('think');
      later(() => {
        click(); b.classList.remove('hopc'); void b.offsetWidth; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; b.classList.add('hopc');
        burst(b); owl('joy', 1); say('ok', 'Щёлк!', q.data.k === 'out' ? q.data.r : h); packed++; later(peek, 260);
        const wait = Math.max(1700, ($('.su-say').textContent.length) * 30);
        later(() => b.classList.add('go'), wait - 420); api.done(wait);
      }, api.calm ? 60 : 440);
    }
    function single(o) {
      state = 'shown'; const ok = o.r; api.mark(ok); see();
      const slot = $('.su-gap'); if (slot && ok) { slot.textContent = o.t; slot.classList.add('on'); }
      move(o, true);
      if (ok) { chips.forEach(x => { if (x !== o) x.b.classList.add('dim'); }); later(win, 380); return; }
      owl('wave'); later(jam, 360);
      later(() => { move(o, false); label(o, 'bad'); label(chips.find(x => x.r), 'good'); say('no', 'Не подошло.', 'Чемодан выбросил эту вещь'); }, 900);
      later(() => api.done(), 2100);
    }
    function strap(o) {
      state = 'shown'; const ok = o.r; api.mark(ok); see();
      flip(() => { o.b.style.transform = ''; $('.strap').append(o.b); }, o);
      if (ok) { chips.forEach(x => { if (x !== o) x.b.classList.add('dim'); }); later(win, 340); return; }
      owl('wave');
      later(() => { const b = $('.case'); b.classList.add('pry'); o.b.classList.add('fall'); label(chips.find(x => x.r), 'good'); say('no', 'Не держит.', q.stop.options.length > 3 ? 'Ошибка здесь другая' : 'Здесь другой приём'); }, 520);
      later(() => api.done(), 1900);
    }
    function burst(b) {
      if (api.calm) return;
      for (let i = 0; i < 18; i++) {
        const s = document.createElement('i'); s.className = 'su-bit'; s.style.background = ['#E9A23B', '#F3B7B4', '#86A570', '#F0A070', '#A3203F'][i % 5]; b.append(s);
        const a = Math.random() * 6.28, v = 60 + Math.random() * 110, x = Math.cos(a) * v * 1.3, y = -Math.abs(Math.sin(a)) * v;
        s.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${x}px,${y}px) rotate(200deg)`, opacity: 1, offset: .55 }, { transform: `translate(${x * 1.3}px,${y + 110}px) rotate(420deg)`, opacity: 0 }], { duration: 900 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.5,1)' }).onfinish = () => s.remove();
      }
    }

    /* ---------- клавиши и проверка за ученика ---------- */
    function key(k) {
      if (state !== 'play') return false;
      if (k === 'enter' && $('.su-close') && !(document.activeElement && document.activeElement.classList.contains('chip'))) { close(); return true; }
      const i = k ? '12345678'.indexOf(k) : -1; if (i < 0 || !chips[i]) return false; tap(chips[i]); return true;
    }
    function auto(ok) {
      const k = q.data.k;
      if (k === 'one' || k === 'belt') { chips.find(o => !!o.r === ok).b.click(); return true; }
      let seq;
      if (k === 'order') { seq = chips.slice().sort((a, b) => a.r - b.r); if (!ok) [seq[0], seq[1]] = [seq[1], seq[0]]; }
      else {
        const good = chips.filter(o => o.r), bad = chips.filter(o => !o.r), want = ok ? good : [...good.slice(1), bad[0]];
        seq = chips.filter(o => want.includes(o) !== o.in);
      }
      seq.forEach((o, i) => later(() => o.b.click(), i * 70)); later(() => $('.su-close').click(), seq.length * 70 + 120); return true;
    }

    /* ---------- комната ---------- */
    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += api.calm ? 0 : dt; shown += (packed - shown) * Math.min(1, dt * 4);
      draw(); raf = requestAnimationFrame(tick);
    }
    const box = (x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
    function draw() {
      const wide = W >= 900, fy = wide ? Math.min(H - 60, floor - 34 || H - 90) : Math.min(H - 34, (floor || H) - 26);
      const g = c.createLinearGradient(0, 0, 0, fy); g.addColorStop(0, '#FDF8EF'); g.addColorStop(1, '#FBE6DF'); c.fillStyle = g; c.fillRect(0, 0, W, fy);
      c.fillStyle = 'rgba(243,183,180,.16)'; for (let x = (W / 2) % 64 - 64; x < W; x += 64) c.fillRect(x, 0, 30, fy);
      c.fillStyle = '#E3BE9B'; c.fillRect(0, fy, W, H - fy); c.fillStyle = '#FFF6E8'; c.fillRect(0, fy - 9, W, 9); c.fillStyle = 'rgba(138,91,63,.35)'; c.fillRect(0, fy, W, 3);
      c.strokeStyle = 'rgba(138,91,63,.22)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { const y = fy + 16 + i * i * 9 + i * 12; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
      if (!wide) return;
      const r = $('.case') ? W / 2 + Math.min(W, 1160) / 4 : W * .72, m = Math.min(W, 1160);
      pane(W / 2 + m * .27, 88, Math.min(300, m * .27), Math.max(130, Math.min(190, fy - 400)));
      const free = (W - m) / 2; if (free > 60) { pile(W - free * .5 - 6, fy + 18); lamp(free * .5, fy + 10); }
    }
    /* окно: утро, день с облаками, вечер */
    function pane(x, y, w, h) {
      const lv = q ? q.level : 0, sky = [['#FCE6CF', '#F8D3C4'], ['#DDE9E6', '#F3EFE0'], ['#8F5A78', '#F0A070']][lv];
      c.save(); c.fillStyle = '#A9785A'; box(x - w / 2 - 11, y - 11, w + 22, h + 22, 14); c.fill(); box(x - w / 2, y, w, h, 7); c.clip();
      const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]); c.fillStyle = g; c.fillRect(x - w / 2, y, w, h);
      c.fillStyle = lv === 2 ? '#FBE6C8' : '#F3C16A'; c.beginPath(); c.arc(x + w * .24, y + h * (lv === 1 ? .24 : .4), lv === 1 ? 17 : 22, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 3; i++) { const u = x - w / 2 + ((time * (5 + i * 3 + lv * 4) + i * 130) % (w + 130)) - 60, v = y + 22 + i * 24; c.beginPath(); c.arc(u, v, 11, 0, 7); c.arc(u + 14, v - 6, 14, 0, 7); c.arc(u + 30, v, 11, 0, 7); c.fill(); }
      [['#B5CBA2', .62, 30], ['#86A570', .74, 22]].forEach(([col, k, a], j) => { c.fillStyle = lv === 2 ? ['#7B4A63', '#5A2C47'][j] : col; c.beginPath(); c.moveTo(x - w / 2, y + h); for (let i = 0; i <= 12; i++) c.lineTo(x - w / 2 + i / 12 * w, y + h * k - Math.sin(i * .8 + j * 2) * a * .5); c.lineTo(x + w / 2, y + h); c.fill(); });
      /* поезд на горизонте */
      if (lv) { const u = x + w / 2 + 120 - (time * 26) % (w + 260), v = y + h * .78; for (let i = 0; i < 4; i++) { c.fillStyle = i ? '#A3203F' : '#7C1631'; box(u + i * 30, v, 27, 14, 3); c.fill(); c.fillStyle = lv === 2 ? '#F6D08A' : '#FDF3DF'; c.fillRect(u + i * 30 + 5, v + 3, 6, 5); c.fillRect(u + i * 30 + 15, v + 3, 6, 5); } }
      c.restore();
      c.fillStyle = '#C49A78'; c.fillRect(x - 3, y, 6, h); c.fillRect(x - w / 2, y + h * .46, w, 6); box(x - w / 2 - 20, y + h + 8, w + 40, 13, 6); c.fill();
    }
    /* собранные чемоданы складываются стопкой у стены */
    function pile(x, y) {
      const COL = ['#A3203F', '#E9A23B', '#86A570', '#F0A070', '#6B2A55'];
      for (let i = 0; i < Math.min(8, Math.ceil(shown - .02)); i++) {
        const k = Math.min(1, shown - i), w = 84 - (i % 3) * 8, dx = (rnd(i + 3) - .5) * 14, yy = y - 34 * (i + 1) - (1 - k) * 60;
        c.globalAlpha = k; c.fillStyle = COL[i % 5]; box(x - w / 2 + dx, yy, w, 32, 8); c.fill(); c.fillStyle = 'rgba(67,19,34,.22)'; c.fillRect(x - w / 2 + dx + 13, yy, 7, 32); c.fillRect(x + w / 2 + dx - 20, yy, 7, 32);
        c.strokeStyle = '#5E1024'; c.lineWidth = 4; c.beginPath(); c.arc(x + dx, yy + 13, 8, 0, Math.PI); c.stroke(); c.globalAlpha = 1;
      }
    }
    function lamp(x, y) {
      c.fillStyle = 'rgba(246,208,138,.28)'; c.beginPath(); c.moveTo(x - 30, y - 190); c.lineTo(x + 30, y - 190); c.lineTo(x + 62, y); c.lineTo(x - 62, y); c.fill();
      c.fillStyle = '#8A5B3F'; c.fillRect(x - 3, y - 200, 6, 200); c.beginPath(); c.ellipse(x, y, 26, 7, 0, 0, 7); c.fill();
      c.fillStyle = '#E9A23B'; c.beginPath(); c.moveTo(x - 20, y - 238); c.lineTo(x + 20, y - 238); c.lineTo(x + 36, y - 188); c.lineTo(x - 36, y - 188); c.fill();
    }
    return { begin, ask, stop, key, resize, auto };
  }
};
})();
