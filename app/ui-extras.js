// Choubidoux - confort du mode bureau : fermeture facile des petites fenetres
// (Listes, Autonomie, Tresors, Discussion et le menu "...").
// On peut les fermer : avec la croix, avec Echap, en cliquant ailleurs (sur une autre app),
// ou elles se ferment seules apres 1 minute sans y toucher.
(function () {
  const FR = window.CHOUBI_LANG === 'fr';
  const POPS = ['deskLists', 'deskCare', 'deskTreas', 'deskTalk'];
  const AUTO_CLOSE_MS = 60000;
  let lastUse = Date.now();

  const el = id => document.getElementById(id);
  const isOpen = id => { const e = el(id); return !!e && e.style.display !== 'none' && e.style.display !== ''; };
  const anyOpen = () => POPS.some(isOpen) || (el('deskPill') && el('deskPill').classList.contains('open'));

  function closeMenu() {
    const pill = el('deskPill');
    if (pill) pill.classList.remove('open');
    const m = el('dpMenu');
    if (m) m.setAttribute('aria-expanded', 'false');
  }
  function closeAll(keepTyping) {
    POPS.forEach(id => {
      const e = el(id);
      if (!e) return;
      // On ne ferme pas la discussion si un message est en cours d'ecriture
      if (keepTyping && id === 'deskTalk') { const i = el('dtMsg'); if (i && i.value.trim()) return; }
      e.style.display = 'none';
    });
    closeMenu();
  }
  window.CHOUBI_CLOSE_POPS = closeAll;

  // Style de la croix
  const css = document.createElement('style');
  css.textContent = '.popX{position:absolute;top:8px;right:8px;width:30px;height:30px;min-height:0;padding:0;border-radius:50%;' +
    'display:grid;place-items:center;background:var(--soft);color:var(--ink);font:700 16px/1 Nunito,sans-serif;cursor:pointer;z-index:2}' +
    '.popX:hover{background:var(--ink);color:var(--bg)}' +
    '#deskLists,#deskCare,#deskTreas{padding-top:14px}#deskLists>b,#deskCare>b,#deskTreas>b{display:block;padding-right:36px}' +
    '#deskTalk{padding-top:12px}#deskTalk .dtTop{padding-right:36px}';
  document.head.append(css);

  function ensureX(id) {
    const e = el(id);
    if (!e || e.querySelector(':scope > .popX')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'popX'; b.textContent = '×';
    b.setAttribute('aria-label', FR ? 'Fermer' : 'Close');
    b.title = FR ? 'Fermer (Échap)' : 'Close (Esc)';
    b.addEventListener('click', ev => { ev.stopPropagation(); e.style.display = 'none'; });
    e.prepend(b);
  }

  function watch() {
    POPS.forEach(id => {
      const e = el(id);
      if (!e) return;
      ensureX(id);
      // Le contenu est souvent redessine : on remet la croix a chaque fois
      new MutationObserver(() => ensureX(id)).observe(e, { childList: true });
      // Quand une petite fenetre s'ouvre, le menu "..." se referme
      new MutationObserver(() => { if (isOpen(id)) { closeMenu(); lastUse = Date.now(); } })
        .observe(e, { attributes: true, attributeFilter: ['style'] });
      e.addEventListener('pointerdown', () => { lastUse = Date.now(); });
      e.addEventListener('mousemove', () => { lastUse = Date.now(); });
      e.addEventListener('keydown', () => { lastUse = Date.now(); });
    });
    const pill = el('deskPill');
    if (pill) pill.addEventListener('pointerdown', () => { lastUse = Date.now(); });
  }

  // Echap ferme tout
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(false); });

  // Clic sur une autre application : la fenetre perd le focus, on range tout
  window.addEventListener('blur', () => {
    setTimeout(() => {
      if (!document.hasFocus() && document.documentElement.classList.contains('desk')) closeAll(true);
    }, 200);
  });

  // Securite : fermeture automatique apres 1 minute sans y toucher
  setInterval(() => {
    if (anyOpen() && Date.now() - lastUse > AUTO_CLOSE_MS) closeAll(true);
  }, 5000);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch);
  else watch();

  // ---------- Messages de discussion restants ----------
  // Rien ne s'affiche tant qu'il en reste plus de 3 (pas de compte a rebours anxiogene).
  // Puis un message clair, distinct de la jauge d'energie du fluffy.
  const QT = FR ? {
    few: n => n > 1 ? `💬 Encore ${n} petits messages pour papoter aujourd'hui ! Ils se rechargent demain matin ☀️`
                    : `💬 Encore un dernier petit message pour papoter aujourd'hui ! Il se recharge demain matin ☀️`,
    none: '💬 On a bien papoté aujourd\'hui ! Tes messages se rechargent demain matin ☀️ D\'ici là, je suis toujours là pour tes listes et tes rappels 📝'
  } : {
    few: n => n > 1 ? `💬 ${n} more little chat messages today! They recharge tomorrow morning ☀️`
                    : `💬 One last little chat message today! It recharges tomorrow morning ☀️`,
    none: '💬 We had a lovely chat today! Your messages recharge tomorrow morning ☀️ Until then, I\'m still here for your lists and reminders 📝'
  };
  const qcss = document.createElement('style');
  qcss.textContent = '.quotaNote{font-size:12.5px;line-height:1.35;color:var(--ink);background:var(--soft);border-radius:12px;padding:6px 10px;margin:0 0 6px}' +
    '.quotaNote.none{background:light-dark(#fff3d1,#3b3524)}';
  document.head.append(qcss);
  function readQuota() {
    try { const q = JSON.parse(localStorage.getItem('choubi_quota') || 'null'); return q && q.day === new Date().toDateString() ? q : null; }
    catch (e) { return null; }
  }
  function renderQuota() {
    const q = readQuota();
    const text = !q || q.left > 3 ? '' : q.left === 0 ? QT.none : QT.few(q.left);
    [['talk', 'qNoteRoom'], ['dtForm', 'qNoteDesk']].forEach(([formId, noteId]) => {
      const form = el(formId); if (!form) return;
      let n = el(noteId);
      if (!text) { if (n) n.remove(); return; }
      if (!n) { n = document.createElement('div'); n.id = noteId; form.parentNode.insertBefore(n, form); }
      n.className = 'quotaNote' + (q.left === 0 ? ' none' : '');
      if (n.textContent !== text) n.textContent = text;
    });
  }
  window.addEventListener('choubi-quota', renderQuota);
  setInterval(renderQuota, 60000);   // le lendemain, le message disparait tout seul
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderQuota); else renderQuota();
})();

// ---- Mention IA sous chaque zone de discussion ----
(() => {
  const FR = window.CHOUBI_LANG === 'fr';
  const TXT = FR ? 'Choubidoux fonctionne avec une IA et peut se tromper.' : 'Choubidoux runs on AI and can make mistakes.';
  const css = document.createElement('style');
  css.textContent = '.aiNote{font-size:11.5px;line-height:1.3;color:var(--ink);opacity:.55;text-align:center;margin:5px 0 0}';
  document.head.appendChild(css);
  function place() {
    [['talk', 'aiNoteRoom'], ['dtForm', 'aiNoteDesk']].forEach(([formId, noteId]) => {
      const form = document.getElementById(formId);
      if (!form || document.getElementById(noteId)) return;
      const n = document.createElement('div');
      n.id = noteId; n.className = 'aiNote'; n.textContent = TXT;
      form.parentNode.insertBefore(n, form.nextSibling);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', place); else place();
})();

// ---- Croix de la chambre : que faire ? (retenu dans localStorage 'choubi_close') ----
(() => {
  const FR = window.CHOUBI_LANG === 'fr';
  const T = FR ? {
    q: 'Tu fermes la chambre de tes choubidoux. Que veux-tu faire ?',
    desk: '🐾 Les laisser sur mon bureau', deskSub: 'Ils retournent se promener sur ton écran.',
    tray: '🕰️ Réduire près de l\'horloge', traySub: 'Ils t\'attendent, un clic sur leur icône pour revenir.',
    quit: '👋 Quitter Choubidoux', quitSub: 'L\'app s\'arrête complètement. Plus de rappels jusqu\'à la prochaine ouverture.',
    remember: 'Retenir mon choix', cancel: 'Annuler',
    hint: 'On retourne sur ton bureau ! Pour quitter : clic droit sur notre icône près de l\'horloge, puis Quitter.',
    secTitle: 'Quand je ferme la chambre', ask: 'Me demander', deskS: 'Retour sur le bureau', trayS: 'Réduire près de l\'horloge', quitS: 'Quitter',
    secTip: 'La croix en haut à droite de la chambre fera ce choix.'
  } : {
    q: "You're closing your fluffies' room. What would you like to do?",
    desk: '🐾 Leave them on my desktop', deskSub: 'They go back to roaming your screen.',
    tray: '🕰️ Minimize near the clock', traySub: 'They wait for you, click their icon to come back.',
    quit: '👋 Quit Choubidoux', quitSub: 'The app stops completely. No reminders until you open it again.',
    remember: 'Remember my choice', cancel: 'Cancel',
    hint: "We're back on your desktop! To quit: right-click our icon near the clock, then Quit.",
    secTitle: 'When I close the room', ask: 'Ask me', deskS: 'Back to the desktop', trayS: 'Minimize near the clock', quitS: 'Quit',
    secTip: 'The cross at the top right of the room will do this.'
  };
  const KEY = 'choubi_close';
  const get = () => { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } };
  const set = v => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch (e) {} renderSec(); };
  const W = window.choubiWin;

  const API = () => window.CHOUBI_API || {};
  const hasPets = () => { try { return !!API().hasPets && API().hasPets(); } catch (e) { return false; } };
  function act(choice) {
    if (W) W.handled();
    if (choice === 'desk' && hasPets() && API().toDesk) {
      try { localStorage.setItem('choubi_close_hint', '1'); } catch (e) {}
      API().toDesk(); return;
    }
    if (choice === 'quit') { if (W) W.quit(); return; }
    if (W) W.hideToTray();
  }

  const css = document.createElement('style');
  css.textContent = '#closeAsk{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:rgba(40,30,45,.35)}' +
    '#closeAsk .box{background:var(--bg,#fbf7f2);color:var(--ink,#3a2e3f);border-radius:20px;padding:22px;width:min(420px,92vw);box-shadow:0 20px 50px -20px rgba(0,0,0,.5)}' +
    '#closeAsk h3{margin:0 0 14px;font-size:17px;line-height:1.3}' +
    '#closeAsk button.c{display:block;width:100%;text-align:left;margin:0 0 8px;padding:10px 14px;border-radius:14px;border:2px solid var(--soft,#ece4dc);background:transparent;color:inherit;font:inherit;cursor:pointer}' +
    '#closeAsk button.c:hover,#closeAsk button.c:focus-visible{border-color:#ff6b7f;outline:none}' +
    '#closeAsk button.c small{display:block;opacity:.65;font-size:12.5px;margin-top:2px}' +
    '#closeAsk .row{display:flex;justify-content:space-between;align-items:center;margin-top:10px;font-size:13.5px}' +
    '#closeAsk .row button{border:0;background:none;color:inherit;opacity:.7;cursor:pointer;font:inherit}';
  document.head.appendChild(css);

  function ask() {
    if (document.getElementById('closeAsk')) return;
    const ov = document.createElement('div'); ov.id = 'closeAsk';
    const deskBtn = hasPets() ? `<button class="c" data-c="desk">${T.desk}<small>${T.deskSub}</small></button>` : '';
    ov.innerHTML = `<div class="box" role="dialog" aria-modal="true"><h3>${T.q}</h3>${deskBtn}` +
      `<button class="c" data-c="tray">${T.tray}<small>${T.traySub}</small></button>` +
      `<button class="c" data-c="quit">${T.quit}<small>${T.quitSub}</small></button>` +
      `<div class="row"><label><input type="checkbox" id="closeRemember" checked> ${T.remember}</label><button data-c="cancel">${T.cancel}</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => { ov.remove(); if (W) W.handled(); };
    ov.addEventListener('click', e => {
      const b = e.target.closest('[data-c]');
      if (!b) { if (e.target === ov) close(); return; }
      const c = b.dataset.c;
      if (c === 'cancel') { close(); return; }
      if (document.getElementById('closeRemember').checked) set(c);
      ov.remove(); act(c);
    });
    ov.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    const first = ov.querySelector('button.c'); if (first) first.focus();
  }

  if (W) W.onCloseRequested(() => {
    const pref = get();
    if (pref === 'desk' && !hasPets()) { act('tray'); return; }
    if (pref) act(pref); else ask();
  });

  // Apres un retour sur le bureau, petite explication une seule fois
  try {
    if (localStorage.getItem('choubi_close_hint') === '1') {
      localStorage.removeItem('choubi_close_hint');
      if (!localStorage.getItem('choubi_close_hint_seen')) {
        localStorage.setItem('choubi_close_hint_seen', '1');
        setTimeout(() => { try { if (API().hint) API().hint(T.hint); } catch (e) {} }, 3500);
      }
    }
  } catch (e) {}

  // Reglage : Quand je ferme la chambre
  function renderSec() {
    const box = document.getElementById('settings'); if (!box) return;
    let sec = document.getElementById('closeSec');
    if (!sec) {
      sec = document.createElement('div'); sec.id = 'closeSec';
      const anchor = document.getElementById('dndSec');
      if (anchor && anchor.nextSibling) box.insertBefore(sec, anchor.nextSibling); else box.append(sec);
      sec.addEventListener('click', e => { const b = e.target.closest('[data-cl]'); if (b) set(b.dataset.cl); });
    }
    const cur = get();
    const opts = [['', T.ask], ['desk', T.deskS], ['tray', T.trayS], ['quit', T.quitS]]
      .map(([k, l]) => `<button type="button" data-cl="${k}" aria-pressed="${k === cur}">${l}</button>`).join('');
    const html = `<h3>${T.secTitle}</h3><div class="opts">${opts}</div><p class="tip" style="margin:6px 0 0">${T.secTip}</p>`;
    if (sec.innerHTML !== html) sec.innerHTML = html;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(renderSec, 50)); else setTimeout(renderSec, 50);
  setInterval(renderSec, 5000);
})();

// ---- Chambre sur grand ecran : replier / deplier le panneau de discussion (Journal) ----
(() => {
  const FR = window.CHOUBI_LANG === 'fr';
  const KEY = 'choubi_chat_hidden';
  const wide = () => matchMedia('(min-width:961px)').matches;
  const css = document.createElement('style');
  css.textContent = '@media(min-width:961px){' +
    '.app.chatHidden{grid-template-columns:minmax(0,1fr)}' +
    '.app.chatHidden #journal{display:none}' +
    '#jFold{display:grid}#jOpen{display:none}.app.chatHidden #jOpen{display:grid}}' +
    '@media(max-width:960px){#jFold,#jOpen{display:none!important}}';
  document.head.appendChild(css);
  function apply(hidden) {
    const app = document.querySelector('.app'); if (!app) return;
    app.classList.toggle('chatHidden', hidden);
    try { hidden ? localStorage.setItem(KEY, '1') : localStorage.removeItem(KEY); } catch (e) {}
    setTimeout(() => window.dispatchEvent(new Event('resize')), 30);   // la chambre reprend toute la largeur
  }
  function init() {
    const head = document.querySelector('#journal .ph'), close = document.getElementById('jClose');
    if (!head || document.getElementById('jFold')) return;
    const b = document.createElement('button');
    b.className = 'ib'; b.id = 'jFold'; b.type = 'button';
    b.title = FR ? 'Réduire la discussion' : 'Hide the chat';
    b.setAttribute('aria-label', b.title);
    b.innerHTML = '<svg class="i" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    b.addEventListener('click', () => apply(true));
    head.insertBefore(b, close || null);
    // Fleche en haut a droite de la chambre pour derouler la discussion
    const top = document.querySelector('.stage .top') || document.querySelector('.top');
    if (top && !document.getElementById('jOpen')) {
      const o = document.createElement('button');
      o.className = 'ib'; o.id = 'jOpen'; o.type = 'button';
      o.title = FR ? 'Afficher la discussion' : 'Show the chat';
      o.setAttribute('aria-label', o.title);
      o.innerHTML = '<svg class="i" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      o.addEventListener('click', () => apply(false));
      top.appendChild(o);
    }
    let saved = false; try { saved = localStorage.getItem(KEY) === '1'; } catch (e) {}
    if (saved) apply(true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else setTimeout(init, 0);
})();

// ---- Lancer Choubidoux au demarrage de l'ordinateur : question une seule fois + reglage ----
(() => {
  const FR = window.CHOUBI_LANG === 'fr';
  const W = window.choubiWin;
  if (!W || !W.autoStart) return;
  const API = () => window.CHOUBI_API || {};
  const T = FR ? {
    q: 'Tes choubidoux peuvent t\'attendre chaque fois que tu allumes ton ordinateur. On fait comme ça ?',
    yes: '☀️ Oui, lance Choubidoux au démarrage', yesSub: 'Ils apparaissent tout seuls, comme quand tu les as laissés.',
    no: 'Non merci', noSub: 'Tu l\'ouvriras toi-même. Tu pourras changer d\'avis dans les réglages.',
    sec: 'Au démarrage de l\'ordinateur', on: 'Lancer Choubidoux', off: 'Ne pas lancer',
    tip: 'Choubidoux s\'ouvre tout seul quand tu allumes ton PC, pour que tes rappels arrivent à l\'heure.',
    dev: 'Disponible dans la version installée.'
  } : {
    q: 'Your fluffies can be waiting for you every time you turn on your computer. Shall we?',
    yes: '☀️ Yes, start Choubidoux with Windows', yesSub: 'They show up on their own, just as you left them.',
    no: 'No thanks', noSub: 'You\'ll open it yourself. You can change this in settings.',
    sec: 'When my computer starts', on: 'Start Choubidoux', off: 'Don\'t start',
    tip: 'Choubidoux opens by itself when you turn on your PC, so your reminders arrive on time.',
    dev: 'Available in the installed version.'
  };
  let state = { on: false, available: false };
  const refresh = () => W.autoStart().then(r => { state = r || state; render(); }).catch(() => {});
  const setOn = on => W.autoStart(!!on).then(r => { state = r || state; render(); }).catch(() => {});

  const css = document.createElement('style');
  css.textContent = '#autoAsk{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:rgba(40,30,45,.35)}' +
    '#autoAsk .box{background:var(--bg,#fbf7f2);color:var(--ink,#3a2e3f);border-radius:20px;padding:22px;width:min(420px,92vw);box-shadow:0 20px 50px -20px rgba(0,0,0,.5)}' +
    '#autoAsk h3{margin:0 0 14px;font-size:17px;line-height:1.3}' +
    '#autoAsk button{display:block;width:100%;text-align:left;margin:0 0 8px;padding:10px 14px;border-radius:14px;border:2px solid var(--soft,#ece4dc);background:transparent;color:inherit;font:inherit;cursor:pointer}' +
    '#autoAsk button:hover,#autoAsk button:focus-visible{border-color:#ff6b7f;outline:none}' +
    '#autoAsk button small{display:block;opacity:.65;font-size:12.5px;margin-top:2px}';
  document.head.appendChild(css);

  const asked = () => { try { return !!localStorage.getItem('choubi_autostart_asked'); } catch (e) { return true; } };
  const markAsked = () => { try { localStorage.setItem('choubi_autostart_asked', '1'); } catch (e) {} };
  function ask() {
    if (asked() || document.getElementById('autoAsk') || document.getElementById('closeAsk')) return;
    if (!state.available || state.on) { markAsked(); return; }
    const ov = document.createElement('div'); ov.id = 'autoAsk';
    ov.innerHTML = `<div class="box" role="dialog" aria-modal="true"><h3>${T.q}</h3>` +
      `<button data-a="yes">${T.yes}<small>${T.yesSub}</small></button>` +
      `<button data-a="no">${T.no}<small>${T.noSub}</small></button></div>`;
    document.body.appendChild(ov);
    ov.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      markAsked(); ov.remove(); if (b.dataset.a === 'yes') setOn(true);
    });
    const f = ov.querySelector('button'); if (f) f.focus();
  }
  // On pose la question dans la chambre (jamais en mode bureau), une fois qu'il y a un choubidoux eclos
  function tryAsk() {
    if (asked()) return;
    let ok = false; try { ok = API().hasPets && API().hasPets() && !(API().isDesk && API().isDesk()); } catch (e) {}
    const busy = document.querySelector('.ov.on');   // eclosion ou choix de couleur en cours
    if (ok && !busy) ask();
  }

  function render() {
    const box = document.getElementById('settings'); if (!box) return;
    let sec = document.getElementById('autoSec');
    if (!sec) {
      sec = document.createElement('div'); sec.id = 'autoSec';
      const anchor = document.getElementById('closeSec') || document.getElementById('dndSec');
      if (anchor && anchor.nextSibling) box.insertBefore(sec, anchor.nextSibling); else box.append(sec);
      sec.addEventListener('click', e => { const b = e.target.closest('[data-as]'); if (b && state.available) { markAsked(); setOn(b.dataset.as === '1'); } });
    }
    const opts = [['1', T.on, state.on], ['0', T.off, !state.on]]
      .map(([k, l, p]) => `<button type="button" data-as="${k}" aria-pressed="${p}"${state.available ? '' : ' disabled'}>${l}</button>`).join('');
    const html = `<h3>${T.sec}</h3><div class="opts">${opts}</div><p class="tip" style="margin:6px 0 0">${state.available ? T.tip : T.dev}</p>`;
    if (sec.innerHTML !== html) sec.innerHTML = html;
  }
  const start = () => { refresh(); setTimeout(tryAsk, 20000); setInterval(tryAsk, 15000); setInterval(render, 5000); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else setTimeout(start, 0);
})();

// ---- Conversations sur tous mes appareils (accord explicite, 30 jours max sur le serveur) ----
(() => {
  const FR = window.CHOUBI_LANG === 'fr';
  const A = window.choubiAccount;
  if (!A || !A.chatSync) return;
  const T = FR ? {
    title: 'Mes conversations sur tous mes appareils',
    on: 'Activer', off: 'Désactiver',
    tip: 'Pour retrouver tes discussions sur ton téléphone ou un autre ordinateur, elles sont gardées sur nos serveurs 30 jours au maximum, puis effacées. Tes choubidoux, listes et rappels, eux, te suivent déjà partout.',
    tipOn: 'Activé. Les messages de plus de 30 jours sont effacés du serveur chaque nuit. Si tu désactives, tout est effacé du serveur tout de suite (rien ne disparaît de cet appareil).',
    noMail: 'Relie d\'abord ton adresse email (dans « Mon compte ») pour retrouver tes conversations sur ton téléphone.',
    err: 'Ça n\'a pas marché, réessaie dans un instant.'
  } : {
    title: 'My chats on all my devices',
    on: 'Turn on', off: 'Turn off',
    tip: 'To find your chats on your phone or another computer, they are kept on our servers for 30 days at most, then deleted. Your fluffies, lists and reminders already follow you everywhere.',
    tipOn: 'On. Messages older than 30 days are deleted from the server every night. If you turn this off, everything is deleted from the server right away (nothing disappears from this device).',
    noMail: 'Link your email address first (in "My account") to find your chats on your phone.',
    err: 'That didn\'t work, try again in a moment.'
  };
  let st = { on: false, email: false }, msg = '';
  const load = () => A.chatSync().then(r => { if (r) st = r; render(); }).catch(() => {});
  function render() {
    const box = document.getElementById('settings'); if (!box) return;
    let sec = document.getElementById('chatSyncSec');
    if (!sec) {
      sec = document.createElement('div'); sec.id = 'chatSyncSec';
      const anchor = document.getElementById('accSec');
      if (anchor && anchor.nextSibling) box.insertBefore(sec, anchor.nextSibling); else box.append(sec);
      sec.addEventListener('click', e => {
        const b = e.target.closest('[data-cs]'); if (!b || !st.email) return;
        const on = b.dataset.cs === '1'; if (on === st.on) return;
        A.setChatSync(on).then(r => { if (r && r.ok) { st.on = on; msg = ''; } else msg = T.err; render(); }).catch(() => { msg = T.err; render(); });
      });
    }
    const btns = st.email ? `<div class="opts"><button type="button" data-cs="1" aria-pressed="${st.on}">${T.on}</button><button type="button" data-cs="0" aria-pressed="${!st.on}">${T.off}</button></div>` : '';
    const html = `<h3>${T.title}</h3>${btns}<p class="tip" style="margin:6px 0 0">${st.email ? (st.on ? T.tipOn : T.tip) : T.noMail}</p>${msg ? `<p class="tip" style="margin:4px 0 0;color:#c0392b">${msg}</p>` : ''}`;
    if (sec.innerHTML !== html) sec.innerHTML = html;
  }
  const start = () => { load(); setInterval(render, 5000); setInterval(load, 60000); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else setTimeout(start, 0);
})();

// ---- Version web : se deconnecter (telephone partage, changement de compte) ----
(() => {
  if (!window.CHOUBI_WEB || !window.CHOUBI_LOGOUT) return;
  const FR = window.CHOUBI_LANG === 'fr';
  function render() {
    const box = document.getElementById('settings'); if (!box || document.getElementById('webOut')) return;
    const sec = document.createElement('div'); sec.id = 'webOut';
    sec.innerHTML = `<h3>${FR ? 'Sur ce téléphone' : 'On this phone'}</h3><div class="opts"><button type="button">${FR ? 'Me déconnecter' : 'Log out'}</button></div>` +
      `<p class="tip" style="margin:6px 0 0">${FR ? 'Tes choubidoux restent dans ton compte : tu les retrouves en te reconnectant avec ton email.' : 'Your fluffies stay in your account: log back in with your email to find them.'}</p>`;
    sec.querySelector('button').addEventListener('click', () => window.CHOUBI_LOGOUT());
    box.append(sec);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(render, 100)); else setTimeout(render, 100);
})();

// ---- Journal sur petit ecran : les listes, rappels et conversations defilent (pas la chambre derriere) ----
(() => {
  const css = document.createElement('style');
  css.textContent = '#journal{overscroll-behavior:contain}' +
    '#journal #vList:not([hidden]),#journal #vRem:not([hidden]){display:flex;flex-direction:column;flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y}' +
    '#journal .log{touch-action:pan-y;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}' +
    '#journal .rem{overflow:visible}' +
    '@media(max-width:960px){html.jOpen,html.jOpen body{overflow:hidden;height:100%;overscroll-behavior:none}}';
  document.head.appendChild(css);
  function watch() {
    const j = document.getElementById('journal'); if (!j) return;
    const upd = () => document.documentElement.classList.toggle('jOpen', j.classList.contains('on') && matchMedia('(max-width:960px)').matches);
    new MutationObserver(upd).observe(j, { attributes: true, attributeFilter: ['class'] }); upd();
    // iPhone / Android : tant que le Journal est ouvert, un glissement du doigt ne fait defiler
    // que la zone de liste sous le doigt, jamais la chambre
    let y0 = 0;
    const zone = t => t && t.closest && t.closest('#journal .log, #journal #vList, #journal #vRem, #journal .rem, #journal #lists');
    document.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; }, { passive: true });
    document.addEventListener('touchmove', e => {
      if (!document.documentElement.classList.contains('jOpen')) return;
      let z = zone(e.target);
      while (z && z.scrollHeight <= z.clientHeight + 1) z = zone(z.parentElement);
      if (!z) { e.preventDefault(); return; }
      const dy = e.touches[0].clientY - y0;
      if ((dy > 0 && z.scrollTop <= 0) || (dy < 0 && z.scrollTop + z.clientHeight >= z.scrollHeight - 1)) e.preventDefault();
    }, { passive: false });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else setTimeout(watch, 0);
})();

// ---- Fenetre de discussion du bureau : historique compact, deroule seulement sur demande ----
(() => {
  const css = document.createElement('style');
  css.textContent =
    '#dtHist::after{content:" ▾";font-size:11px}#dtHist[aria-pressed=true]::after{content:" ▴"}' +
    '#deskTalk .dtLog{max-height:min(46vh,380px);gap:6px;padding:2px 4px 2px 0;overscroll-behavior:contain}' +
    '#deskTalk .dtLog .m{max-width:88%;font-size:14px;line-height:1.4;padding:6px 11px;margin-left:0}' +
    '#deskTalk .dtLog .m.p{font:700 14px/1.35 "Comic Neue",cursive;border-width:1.5px;border-radius:14px}' +
    '#deskTalk .dtLog .m.p::before,#deskTalk .dtLog .m.p::after{display:none}' +
    '#deskTalk .dtLog .m.sys{font-size:12.5px}';
  document.head.appendChild(css);
})();
