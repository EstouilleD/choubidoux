// Un choubidoux qui se balade en bas de la page. On peut cliquer dessus, l'attraper, le lancer,
// le caresser, ou lui dire au revoir (il revient a la prochaine visite).
(() => {
  try { if (sessionStorage.getItem('walker_off')) return; } catch (e) {}
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const LINES = {
    hello: ['Coucou ! Je fais la visite avec toi 👋', 'Psst… je me promène, ne fais pas attention à moi.'],
    vie: ['Moi aussi j\'ai eu faim ce matin.', 'Tu me donnerais un bain ? 🛁', 'Un œuf, c\'est comme ça que j\'ai commencé !'],
    confiance: ['Tes secrets, je les garde pour moi 🤫', 'Pas de pub ici, juré !'],
    telecharger: ['C\'est ici qu\'on m\'adopte !', 'Il reste de la place sur ton bureau ? 🥺', 'Tu peux aussi me retrouver sur ton téléphone 📱'],
    questions: ['Une question ? Je suis tout ouïe… enfin, tout poils.', 'Si tu ne trouves pas, écris à contact@dwv-studio.com'],
    click: ['Hihi !', 'Tu m\'as trouvé !', 'On joue ?', 'Je m\'appelle… euh, tu choisiras !', 'Boing !'],
    grab: ['Wouhou, je vole !', 'Hé ! Doucement 😆', 'Où on va ?'],
    land: ['Boing !', 'Encore !', 'Ma tête tourne…'],
    pet: ['Ronron…', 'Mmmh, encore 💗', 'J\'adore les câlins !'],
    bye: ['À bientôt ! 👋', 'Je file faire une sieste !']
  };

  const css = document.createElement('style');
  css.textContent =
    '#walker{position:fixed;left:0;top:0;z-index:50;width:120px;height:120px;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;will-change:transform;opacity:0;transition:opacity .4s}' +
    '#walker.on{opacity:1}#walker.held{cursor:grabbing}' +
    '#walker .body{width:100%;height:100%;transform-origin:50% 100%}' +
    '#walker img{width:100%;height:100%;display:block;pointer-events:none;filter:drop-shadow(0 6px 8px rgba(58,46,63,.25))}' +
    '#walker.walk .body{animation:wWalk .42s ease-in-out infinite}' +
    '@keyframes wWalk{0%,100%{transform:translateY(0) rotate(-3deg) scale(1,1)}50%{transform:translateY(-9%) rotate(3deg) scale(.97,1.04)}}' +
    '#walker.hop .body{animation:wHop .6s cubic-bezier(.3,.7,.4,1)}' +
    '@keyframes wHop{20%{transform:scale(1.1,.88)}50%{transform:translateY(-45%) scale(.94,1.07)}85%{transform:scale(1.07,.92)}}' +
    '#walker .x{position:absolute;right:-4px;top:-4px;width:24px;height:24px;border-radius:50%;border:0;background:#fff;color:#3a2e3f;font:600 14px/24px system-ui;box-shadow:0 2px 6px rgba(0,0,0,.2);cursor:pointer;opacity:0;transition:opacity .2s;padding:0}' +
    '#walker:hover .x,#walker:focus-within .x{opacity:1}' +
    '#wBubble{position:fixed;left:0;top:0;z-index:51;background:#fff;color:#3a2e3f;font:500 14px/1.3 Fredoka,system-ui,sans-serif;padding:8px 13px;border-radius:14px;box-shadow:0 6px 16px -6px rgba(58,46,63,.4);max-width:min(240px,70vw);width:max-content;pointer-events:none;opacity:0;transition:opacity .25s}' +
    '#wBubble.on{opacity:1}#wBubble::after{content:"";position:absolute;bottom:-7px;left:var(--tail,50%);margin-left:-7px;border:7px solid transparent;border-top-color:#fff;border-bottom:0}' +
    '.wHeart{position:fixed;z-index:52;pointer-events:none;font-size:16px;transform:translate(-50%,-50%);animation:wHeart 1s ease-out forwards}' +
    '@keyframes wHeart{to{transform:translate(-50%,-240%) scale(1.3);opacity:0}}' +
    '@media(max-width:600px){#walker{width:86px;height:86px}#wBubble{font-size:13px}}';
  document.head.appendChild(css);

  const el = document.createElement('div');
  el.id = 'walker'; el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Un choubidoux jaune qui se promène sur la page');
  el.innerHTML = '<div class="body"><img src="img/curious-c.webp" alt=""></div><button class="x" type="button" aria-label="Dire au revoir au choubidoux" title="Au revoir !">×</button>';
  const bub = document.createElement('div'); bub.id = 'wBubble';
  document.body.append(el, bub);
  const body = el.querySelector('.body');

  const W = () => innerWidth, H = () => innerHeight, size = () => el.offsetWidth;
  const floor = () => H() - size() * 0.98;
  const st = { x: -100, y: 0, vx: 0, vy: 0, dir: 1, mode: 'hidden', pauseUntil: 0, held: false, air: false };
  let hideT = 0;
  function say(t, ms) {
    bub.textContent = t; bub.classList.add('on'); aim();
    clearTimeout(hideT); hideT = setTimeout(() => bub.classList.remove('on'), ms || 2600);
  }
  function aim() {
    const bw = bub.offsetWidth, bh = bub.offsetHeight, cx = st.x + size() / 2;
    const left = Math.max(8, Math.min(W() - bw - 8, cx - bw / 2));
    bub.style.transform = `translate(${left}px,${Math.max(6, st.y - bh - 6)}px)`;
    bub.style.setProperty('--tail', Math.max(14, Math.min(bw - 14, cx - left)) + 'px');
  }
  function draw() {
    el.style.transform = `translate(${st.x}px,${st.y}px)`;
    body.style.scale = st.dir < 0 ? '-1 1' : '1 1';
    if (bub.classList.contains('on')) aim();
  }

  // Apparait quand on a quitte le haut de la page (pour ne pas gener les 3 choubidoux du bureau)
  const hero = document.getElementById('desk');
  let started = false;
  function start() {
    if (started) return; started = true;
    st.dir = 1; st.x = -size(); st.y = floor(); st.mode = 'walk';
    el.classList.add('on'); draw();
    setTimeout(() => say(pick(LINES.hello), 3200), 900);
    loop();
  }
  if (hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(es => { if (!es[0].isIntersecting) start(); }, { threshold: 0 }).observe(hero);
  } else setTimeout(start, 4000);

  // Une petite phrase par section, une seule fois
  const said = new Set();
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      const id = e.target.id;
      if (e.isIntersecting && started && !said.has(id) && LINES[id] && !st.held) { said.add(id); setTimeout(() => say(pick(LINES[id]), 3200), 600); }
    }), { threshold: 0.45 });
    ['vie', 'confiance', 'telecharger', 'questions'].forEach(id => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  // Marche, pauses, demi-tours ; physique quand on le lance
  let last = 0;
  function loop(t) {
    t = t || performance.now();
    const dt = Math.min(0.033, (t - (last || t)) / 1000); last = t;
    if (!st.held) {
      if (st.air) {
        st.vy += H() * 2.6 * dt; st.x += st.vx * dt; st.y += st.vy * dt;
        if (st.x < 0) { st.x = 0; st.vx = Math.abs(st.vx) * 0.6; }
        if (st.x > W() - size()) { st.x = W() - size(); st.vx = -Math.abs(st.vx) * 0.6; }
        if (st.y < 0) { st.y = 0; st.vy = Math.abs(st.vy) * 0.5; }
        if (st.y >= floor()) {
          st.y = floor();
          if (st.vy > H() * 0.3) { st.vy *= -0.4; st.vx *= 0.8; body.animate([{ transform: 'scale(1.3,.7)' }, { transform: 'scale(1,1)' }], { duration: 320, easing: 'ease-out' }); }
          else { st.air = false; st.vy = 0; st.vx = 0; st.pauseUntil = t + 900; if (Math.random() < .6) say(pick(LINES.land), 1600); }
        }
      } else if (!reduce) {
        st.y = floor();
        if (t < st.pauseUntil) el.classList.remove('walk');
        else {
          el.classList.add('walk');
          st.x += st.dir * Math.min(70, W() * 0.08) * dt;
          if (st.x > W() - size() - 6) { st.dir = -1; }
          if (st.x < 6 && st.dir < 0) { st.dir = 1; }
          if (Math.random() < dt * 0.25) { st.pauseUntil = t + 1500 + Math.random() * 3000; if (Math.random() < .5) st.dir *= -1; }
        }
      } else { st.y = floor(); if (st.x < 6) st.x = 16; el.classList.remove('walk'); }
    }
    draw();
    requestAnimationFrame(loop);
  }

  // Clic, attraper-lancer, caresse
  let down = null, moved = false, hist = [], rub = 0, lastRub = 0;
  el.addEventListener('pointerdown', e => {
    if (e.target.closest('.x')) return;
    e.preventDefault();
    down = { x: e.clientX, y: e.clientY, ox: e.clientX - st.x, oy: e.clientY - st.y };
    moved = false; hist = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', e => {
    if (down) {
      if (!moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) {
        moved = true; st.held = true; st.air = false; el.classList.add('held'); el.classList.remove('walk'); say(pick(LINES.grab), 1500);
      }
      if (moved) {
        st.x = e.clientX - down.ox; st.y = e.clientY - down.oy;
        hist.push({ x: e.clientX, y: e.clientY, t: performance.now() }); if (hist.length > 6) hist.shift();
      }
      return;
    }
    if (e.pointerType !== 'mouse') return;
    const now = performance.now();
    rub += Math.abs(e.movementX) + Math.abs(e.movementY);
    if (now - lastRub > 150 && rub > 40) {
      lastRub = now; rub = 0; st.pauseUntil = now + 2500;
      const h = document.createElement('span'); h.className = 'wHeart'; h.textContent = pick(['💗', '💕', '✨']);
      h.style.left = e.clientX + 'px'; h.style.top = e.clientY + 'px'; document.body.append(h); setTimeout(() => h.remove(), 1000);
      if (Math.random() < .2) say(pick(LINES.pet), 1500);
    }
  });
  const up = () => {
    if (!down) return; down = null;
    if (moved) {
      st.held = false; el.classList.remove('held');
      const a = hist[0], b = hist[hist.length - 1], dt = Math.max(16, b.t - a.t) / 1000, cap = W() * 2.5;
      st.vx = Math.max(-cap, Math.min(cap, (b.x - a.x) / dt)); st.vy = Math.max(-cap, Math.min(cap, (b.y - a.y) / dt));
      st.air = true; if (st.vx) st.dir = st.vx > 0 ? 1 : -1;
    } else {
      st.pauseUntil = performance.now() + 2000;
      el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); setTimeout(() => el.classList.remove('hop'), 650);
      say(pick(LINES.click), 2000);
    }
  };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.querySelector('.x').addEventListener('click', () => {
    say(pick(LINES.bye), 1500);
    try { sessionStorage.setItem('walker_off', '1'); } catch (e) {}
    setTimeout(() => { el.classList.remove('on'); bub.classList.remove('on'); setTimeout(() => { el.remove(); bub.remove(); }, 450); }, 1300);
  });
  addEventListener('resize', () => { st.x = Math.min(st.x, W() - size()); if (!st.air && !st.held) st.y = floor(); });
})();
