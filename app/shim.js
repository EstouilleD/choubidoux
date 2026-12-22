// Choubidoux dans le navigateur (version telephone).
// Remplace la partie Electron (main.js) : meme serveur Supabase, connexion obligatoire par email.
// Ce fichier est assemble avec preload.js par web/build.py : ne pas le charger seul.
(function () {
const SUPABASE_URL = 'https://okzaigfsjhazkfwoczdm.supabase.co';
const SUPABASE_KEY = 'sb_publishable_tOn0iXFr0jXOA6_vgMwJbw_sxMDH5k-'; // cle publique
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'choubi-web-auth' }
});
const supa = () => sb;
const WEB_VERSION = '0.4.2.12221204';

// ---- Connexion : obligatoire sur le web (on retrouve ses choubidoux avec son email) ----
let readyResolve; const ready = new Promise(r => { readyResolve = r; });
let session = null;
async function ensureSession() {
  if (session) {
    const { data } = await sb.auth.getSession();
    if (data && data.session) { session = data.session; return session; }
  }
  return ready;
}
const L = /^fr\b/i.test(navigator.language || '') || localStorage.getItem('choubi_lang') === 'fr';
const LT = L ? {
  hello: 'Retrouve tes choubidoux', sub: 'Entre ton adresse email : on t\'envoie un code à 6 chiffres. Si tu joues déjà sur ton ordinateur, utilise l\'adresse reliée à ton compte.',
  email: 'ton@email.fr', send: 'Recevoir mon code', code: 'Code à 6 chiffres', go: 'Entrer', back: 'Changer d\'adresse',
  sent: 'Code envoyé ! Regarde dans ta boîte mail (et dans les indésirables).', bad: 'Ce code ne marche pas. Vérifie-le ou demande-en un nouveau.',
  badMail: 'Cette adresse ne semble pas valide.', wait: 'Un instant…', err: 'Oups, le serveur ne répond pas. Réessaie dans un moment.',
  legal: 'En continuant, tu acceptes les <a href="../conditions.html" target="_blank">conditions</a> et la <a href="../confidentialite.html" target="_blank">politique de confidentialité</a>. Réservé aux 18 ans et plus.'
} : {
  hello: 'Find your fluffies', sub: 'Enter your email address: we\'ll send you a 6-digit code. If you already play on your computer, use the address linked to your account.',
  email: 'you@email.com', send: 'Get my code', code: '6-digit code', go: 'Enter', back: 'Change address',
  sent: 'Code sent! Check your inbox (and spam).', bad: 'This code doesn\'t work. Check it or ask for a new one.',
  badMail: 'This address doesn\'t look valid.', wait: 'One moment…', err: 'Oops, the server isn\'t answering. Try again in a moment.',
  legal: 'By continuing, you accept the <a href="../conditions.html" target="_blank">terms</a> and the <a href="../confidentialite.html" target="_blank">privacy policy</a>. For ages 18 and over.'
};
// Tant que la sauvegarde du compte n'est pas arrivee, on cache la chambre
// (sinon on voit un instant l'ecran du nouveau joueur avant ses choubidoux)
let loader = null;
function showLoader() {
  if (loader) return;
  loader = document.createElement('div');
  loader.id = 'webLoad';
  loader.style.cssText = 'position:fixed;inset:0;z-index:99999;display:grid;place-items:center;background:#fbf7f2;font-family:Figtree,system-ui,sans-serif;color:#3a2e3f;transition:opacity .35s';
  loader.innerHTML = '<div style="text-align:center"><img src="icon.png" alt="" style="width:88px;height:88px;object-fit:contain;animation:wlb 1.2s ease-in-out infinite"><p style="margin:10px 0 0;opacity:.75">' +
    (L ? 'Tes choubidoux arrivent…' : 'Your fluffies are on their way…') + '</p></div><style>@keyframes wlb{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}</style>';
  const mount = () => document.body.appendChild(loader);
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  setTimeout(hideLoader, 12000);   // filet de securite
}
function hideLoader() {
  if (!loader) return;
  const l = loader; loader = null;
  l.style.opacity = '0'; setTimeout(() => l.remove(), 400);
}
function showLogin() {
  const css = document.createElement('style');
  css.textContent = '#webLogin{position:fixed;inset:0;z-index:100000;display:grid;place-items:center;padding:20px;background:#fbf7f2;font-family:Figtree,system-ui,sans-serif;color:#3a2e3f}' +
    '#webLogin .box{width:min(380px,100%);text-align:center}' +
    '#webLogin img{width:96px;height:96px;object-fit:contain}' +
    '#webLogin h1{font-family:Fredoka,system-ui,sans-serif;font-weight:600;font-size:26px;margin:8px 0 6px}' +
    '#webLogin p{font-size:15px;line-height:1.45;margin:0 0 16px;opacity:.85}' +
    '#webLogin input{width:100%;box-sizing:border-box;font:inherit;font-size:17px;padding:14px 16px;border-radius:16px;border:2px solid #ece4dc;background:#fff;color:inherit;margin-bottom:10px;text-align:center}' +
    '#webLogin input:focus{outline:none;border-color:#ff6b7f}' +
    '#webLogin button{width:100%;font:inherit;font-weight:600;font-size:17px;padding:14px;border-radius:16px;border:0;background:#ff6b7f;color:#fff;cursor:pointer}' +
    '#webLogin button[disabled]{opacity:.6}' +
    '#webLogin .link{background:none;color:inherit;font-weight:400;font-size:14px;opacity:.7;margin-top:6px}' +
    '#webLogin .msg{min-height:20px;font-size:14px;margin:10px 0 0}' +
    '#webLogin .legal{font-size:12.5px;opacity:.65;margin-top:18px}#webLogin .legal a{color:inherit}';
  document.head.appendChild(css);
  const ov = document.createElement('div'); ov.id = 'webLogin';
  ov.innerHTML = `<div class="box"><img src="icon.png" alt=""><h1>${LT.hello}</h1><p>${LT.sub}</p>` +
    `<form id="wlMail"><input id="wlEmail" type="email" inputmode="email" autocomplete="email" placeholder="${LT.email}" required><button>${LT.send}</button></form>` +
    `<form id="wlCode" hidden><input id="wlNum" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="${LT.code}" required><button>${LT.go}</button><button type="button" class="link" id="wlBack">${LT.back}</button></form>` +
    `<p class="msg" id="wlMsg"></p><p class="legal">${LT.legal}</p></div>`;
  const mount = () => document.body.appendChild(ov);
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  const $ = id => ov.querySelector('#' + id);
  let email = '';
  const busy = (f, on) => { const b = f.querySelector('button'); b.disabled = on; if (on) $('wlMsg').textContent = LT.wait; };
  ov.addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target;
    if (f.id === 'wlMail') {
      email = $('wlEmail').value.trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { $('wlMsg').textContent = LT.badMail; return; }
      busy(f, true);
      const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
      busy(f, false);
      if (error) { $('wlMsg').textContent = /rate|seconds/i.test(error.message) ? error.message : LT.err; return; }
      $('wlMail').hidden = true; $('wlCode').hidden = false; $('wlMsg').textContent = LT.sent; $('wlNum').focus();
    } else {
      busy(f, true);
      const { data, error } = await sb.auth.verifyOtp({ email, token: $('wlNum').value.replace(/\D/g, ''), type: 'email' });
      busy(f, false);
      if (error || !data || !data.session) { $('wlMsg').textContent = LT.bad; return; }
      session = data.session; showLoader(); ov.remove(); readyResolve(session);
    }
  });
  ov.addEventListener('click', e => { if (e.target.id === 'wlBack') { $('wlCode').hidden = true; $('wlMail').hidden = false; $('wlMsg').textContent = ''; } });
}
sb.auth.getSession().then(({ data }) => {
  const s = data && data.session;
  if (s && !s.user.is_anonymous) { session = s; showLoader(); readyResolve(s); } else showLogin();
}).catch(showLogin);

// ---- Reponses du serveur (meme logique que main.js) ----
function extractJson(text) {
  let t = String(text || '').trim();
  t = t.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  try { return JSON.parse(t); } catch (e) {}
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch (e) {} }
  const m = t.match(/"reply"\s*:\s*"((?:[^"\\]|\\.)*)/);
  if (m) { let r = m[1]; try { r = JSON.parse('"' + r + '"'); } catch (e) { r = r.replace(/\\"/g, '"').replace(/\\n/g, ' '); } return { reply: r }; }
  return { reply: t.slice(0, 600) };
}
async function track(type, data) {
  try { await ensureSession(); await sb.from('events').insert({ type, data: Object.assign({ platform: 'web' }, data || {}) }); } catch (e) {}
}
let seenAt = null, opened = false;
const cleanEmail = e => String(e || '').trim().toLowerCase().slice(0, 200);
const cleanCode = c => String(c || '').replace(/\D/g, '').slice(0, 10);

const H = {
  'ai:json': async (prompt) => {
    try { await ensureSession(); } catch (err) { return { error: 'auth', message: 'auth' }; }
    try {
      const { data, error } = await sb.functions.invoke('chat', { body: { prompt: String(prompt) } });
      if (error) {
        let status = 0, b = {};
        try { status = error.context.status; b = await error.context.clone().json(); } catch (x) {}
        const code = b.error || '';
        if (code === 'quota') return { quota: true, chat_limit: b.chat_limit || 0 };
        if (code === 'moderated' || code === 'blocked') return { blocked: code, until: b.until || null, category: b.category || '' };
        if (code === 'rate_limited' || status === 429) return { error: 'rate_limited', message: 'rate_limited' };
        return { error: code || ('http_' + status), message: (code || 'http_' + status) + (b.detail ? ' ' + String(b.detail).slice(0, 120) : '') };
      }
      return { data: extractJson(data && data.text), chat_left: data && data.chat_left, chat_limit: data && data.chat_limit };
    } catch (err) { return { error: 'network', message: 'network: ' + String(err && err.message || err).slice(0, 100) }; }
  },
  'db:user': async () => { const s = await ensureSession(); return s.user.id; },
  'db:get': async () => {
    const s = await ensureSession();
    const { data, error } = await sb.from('player_state').select('state, updated_at').eq('user_id', s.user.id).maybeSingle();
    if (error) throw new Error(error.message);
    seenAt = data ? data.updated_at : null;
    if (!opened) { opened = true; track('app_open', { lang: navigator.language, version: WEB_VERSION }); }
    setTimeout(hideLoader, 1200);   // le temps que la page fusionne et affiche la sauvegarde
    return data ? data.state : null;
  },
  'db:set': async (state) => {
    const s = await ensureSession();
    const now = new Date().toISOString();
    if (seenAt) {
      const r = await sb.from('player_state').update({ state, updated_at: now, updated_by: 'web' }).eq('user_id', s.user.id).eq('updated_at', seenAt).select('updated_at');
      if (r.error) throw new Error(r.error.message);
      if (r.data && r.data.length) { seenAt = r.data[0].updated_at; return true; }
      const chk = await sb.from('player_state').select('updated_at').eq('user_id', s.user.id).maybeSingle();
      if (chk.data) return { conflict: true };
    }
    const r = await sb.from('player_state').upsert({ user_id: s.user.id, state, updated_at: now, updated_by: 'web' }).select('updated_at');
    if (r.error) throw new Error(r.error.message);
    if (r.data && r.data[0]) seenAt = r.data[0].updated_at;
    return true;
  },
  'db:delete': async () => {
    const s = await ensureSession();
    try { await sb.from('player_chats').delete().eq('user_id', s.user.id); } catch (x) {}
    const { error } = await sb.from('player_state').delete().eq('user_id', s.user.id);
    if (error) throw new Error(error.message);
    return true;
  },
  'chats:status': async () => {
    try { const s = await ensureSession(); const { data } = await sb.from('player_profile').select('chat_sync').eq('user_id', s.user.id).maybeSingle(); return { on: !!(data && data.chat_sync), email: !s.user.is_anonymous }; }
    catch (e) { return { on: false, email: false }; }
  },
  'chats:setSync': async (on) => { try { await ensureSession(); const { error } = await sb.rpc('set_chat_sync', { p_on: !!on }); return error ? { error: error.message } : { ok: true }; } catch (e) { return { error: 'server' }; } },
  'chats:get': async () => { try { const s = await ensureSession(); const { data } = await sb.from('player_chats').select('chats').eq('user_id', s.user.id).maybeSingle(); return data ? data.chats : null; } catch (e) { return null; } },
  'chats:save': async (chats) => { try { await ensureSession(); const { data, error } = await sb.rpc('save_chats', { p_chats: chats || {} }); return error ? { error: error.message } : { ok: !!data }; } catch (e) { return { error: 'server' }; } },
  'auth:status': async () => {
    try {
      const s = await ensureSession(); const u = s.user; let tier = null;
      try { const pr = await sb.from('player_profile').select('tier').eq('user_id', u.id).maybeSingle(); tier = pr.data ? pr.data.tier : null; } catch (x) {}
      return { id: u.id, email: u.email || null, pending: u.new_email || null, anonymous: !!u.is_anonymous, tier, web: true };
    } catch (e) { return { error: String(e && e.message || e) }; }
  },
  'auth:link': async (email) => { await ensureSession(); const { error } = await sb.auth.updateUser({ email: cleanEmail(email) }); return error ? { error: error.message } : { ok: true }; },
  'auth:verifyLink': async (email, code) => { const { error } = await sb.auth.verifyOtp({ email: cleanEmail(email), token: cleanCode(code), type: 'email_change' }); return error ? { error: error.message } : { ok: true }; },
  'auth:sendLogin': async (email) => { const { error } = await sb.auth.signInWithOtp({ email: cleanEmail(email), options: { shouldCreateUser: false } }); return error ? { error: error.message } : { ok: true }; },
  'auth:verifyLogin': async (email, code) => {
    const { data, error } = await sb.auth.verifyOtp({ email: cleanEmail(email), token: cleanCode(code), type: 'email' });
    if (error) return { error: error.message };
    session = data.session; seenAt = null; opened = false; track('account_login', {});
    return { ok: true };
  },
  'promo:redeem': async (code) => {
    try { await ensureSession(); const { data, error } = await sb.rpc('redeem_code', { p_code: String(code || '').slice(0, 40) }); if (error) return { ok: false, reason: 'server' }; if (data && data.ok) track('promo_redeemed', { reward: data.reward }); return data; }
    catch (e) { return { ok: false, reason: 'server' }; }
  },
  'pets:slots': async () => { try { await ensureSession(); const { data, error } = await sb.rpc('pet_slots'); return error ? { error: error.message } : { slots: data }; } catch (e) { return { error: 'server' }; } }
};
// Remplace ipcRenderer d'Electron
const ipcRenderer = {
  invoke: async (ch, ...args) => { const f = H[ch]; return f ? f(...args) : null; },
  send: () => {},
  on: () => {}
};
const contextBridge = { exposeInMainWorld: (name, obj) => { window[name] = obj; } };
window.CHOUBI_WEB = true;
window.CHOUBI_LOGOUT = async () => { try { await sb.auth.signOut(); } catch (e) {} try { ['proto3', 'proto', 'choubi_chats'].forEach(k => localStorage.removeItem(k)); } catch (e) {} location.reload(); };

// ---- preload.js (adapte au navigateur) ----
// Pont entre la page Choubidoux et Electron.
// Imite les services de Claude (claude.use) pour que le code de l'app fonctionne tel quel.


const trayCallbacks = new Map();
const shortcutCallbacks = new Map();
ipcRenderer.on('tray:click', (e, id) => { const f = trayCallbacks.get(id); if (f) f(); });
ipcRenderer.on('shortcut:fired', (e, acc) => { const f = shortcutCallbacks.get(acc); if (f) f(); });

// Traduction du menu de l'icone et des notifications (le reste est dans app/i18n.js)
let FR = /^fr\b/i.test(navigator.language || '');
try { const l = localStorage.getItem('choubi_lang'); if (l === 'fr') FR = true; else if (l === 'en') FR = false; } catch (e) {}
const TRAY_FR = {
  'Show my fluffies': 'Afficher mes fluffies', 'On my desktop': 'Sur mon bureau', 'Back to the room': 'Retour à la chambre',
  'Keep on top: on': 'Toujours devant : oui', 'Keep on top: off': 'Toujours devant : non', 'Corner widget': 'Widget dans le coin',
  'Black background? Try fix': 'Fond noir ? Essayer de corriger', 'Show window': 'Afficher la fenêtre',
  'Everyone to bed': 'Tout le monde au lit', 'Your fluffies': 'Tes fluffies'
};
const trT = s => (FR && TRAY_FR[s]) || s;
const trNotif = s => FR ? String(s || '').replace("Psst! Don't forget: ", "Psst ! N'oublie pas : ") : s;

// Mode Ne pas deranger choisi dans l'app (voir app/dnd.js)
const DND_KEY = 'choubi_dnd';
function dndActive() {
  try { const d = JSON.parse(localStorage.getItem(DND_KEY) || 'null'); return !!d && (d.until === 0 || Date.now() < d.until); }
  catch (e) { return false; }
}
function dndToggle() {
  try {
    if (dndActive()) localStorage.removeItem(DND_KEY);
    else localStorage.setItem(DND_KEY, JSON.stringify({ k: 'manual', until: 0 }));
  } catch (e) {}
  window.dispatchEvent(new Event('choubi-dnd'));
}
let lastTray = null;

const PERMS = ['overlay', 'notifications', 'menu-bar', 'shortcuts'];
const allGranted = () => Object.fromEntries(PERMS.map(p => [p, 'granted']));

const desktop = {
  window: {
    getOptions: () => ipcRenderer.invoke('win:getOptions'),
    setOptions: (o) => ipcRenderer.invoke('win:setOptions', o),
    getBounds: () => ipcRenderer.invoke('win:getBounds'),
    setBounds: (b) => ipcRenderer.invoke('win:setBounds', b),
    place: (p) => ipcRenderer.invoke('win:place', p),
    show: () => ipcRenderer.invoke('win:show'),
    setIgnoreMouseEvents: (v, opt) => ipcRenderer.invoke('win:ignore', v, opt)
  },
  screen: {
    getAllDisplays: () => ipcRenderer.invoke('screen:all')
  },
  permissions: {
    state: async (k) => (typeof k === 'string' ? 'granted' : allGranted()),
    request: async () => allGranted()
  },
  tray: {
    set: (cfg) => {
      lastTray = cfg;
      trayCallbacks.clear();
      const menu = ((cfg && cfg.menu) || []).map((m, i) => {
        const id = 'm' + i;
        if (typeof m.click === 'function') trayCallbacks.set(id, m.click);
        return { id, label: trT(String(m.label || '')) };
      });
      // Interrupteur Ne pas deranger, en tete du menu
      const on = dndActive();
      trayCallbacks.set('dnd', () => { dndToggle(); if (lastTray) desktop.tray.set(lastTray); });
      menu.unshift({ id: 'dnd', label: FR ? (on ? '🌙 Ne pas déranger : activé' : 'Ne pas déranger : désactivé') : (on ? '🌙 Do not disturb: on' : 'Do not disturb: off') });
      return ipcRenderer.invoke('tray:set', { icon: cfg && cfg.icon, toolTip: trT(cfg && cfg.toolTip), menu });
    }
  },
  notification: {
    show: async (n) => {
      if (dndActive()) return; // Ne pas deranger : le rappel reste visible dans l'app seulement
      return ipcRenderer.invoke('notify', { title: n && n.title, body: trNotif(n && n.body) });
    }
  },
  globalShortcut: {
    register: async (acc, cb) => { shortcutCallbacks.set(acc, cb); return ipcRenderer.invoke('shortcut:register', acc); }
  },
  app: {
    dock: { setIcon: (url) => ipcRenderer.invoke('app:setIcon', url) }
  },
  install: {
    state: async () => 'installed',
    request: async () => {}
  }
};

// IA : la page demande une reponse JSON, la fenetre principale appelle Claude.
// Messages de discussion restants aujourd'hui : gardes sur ce PC pour l'affichage (app/ui-extras.js)
function saveQuota(left, limit) {
  try { localStorage.setItem('choubi_quota', JSON.stringify({ left, limit, day: new Date().toDateString() })); } catch (e) {}
  window.dispatchEvent(new Event('choubi-quota'));
}
const sample = {
  json: async (prompt) => {
    const r = await ipcRenderer.invoke('ai:json', String(prompt));
    if (r && r.quota) {
      saveQuota(0, r.chat_limit || 0);
      // Message clair : il s'agit des messages du jour, pas de la fatigue du fluffy
      return { reply: FR
        ? "On a bien papoté aujourd'hui ! 💬 Nos messages se rechargent demain matin ☀️ D'ici là, je suis toujours là pour tes listes et tes rappels 📝"
        : "We had a lovely chat today! 💬 Our messages recharge tomorrow morning ☀️ Until then, I'm still here for your lists and reminders 📝" };
    }
    if (r && r.blocked) {
      // Message interdit, ou discussion en pause / bloquee sur ce compte
      const t = r.until && r.until !== 'infinity' ? new Date(r.until) : null;
      const long = !t || (t.getTime() - Date.now()) > 24 * 3600 * 1000;
      const when = t ? (long
        ? t.toLocaleDateString(FR ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long' })
        : t.toLocaleTimeString(FR ? 'fr-FR' : 'en-GB', { hour: '2-digit', minute: '2-digit' })) : '';
      const back = t && !long ? (FR ? ` On se retrouve vers ${when}.` : ` See you around ${when}.`) : (FR ? ' On se retrouve un peu plus tard.' : ' See you a bit later.');
      if (r.blocked === 'moderated' && r.category === 'threat') return { reply: (FR
        ? "Je ne peux pas continuer cette conversation. Si tu sens que tu pourrais faire du mal à quelqu'un, éloigne-toi un moment et parles-en à quelqu'un. En cas d'urgence, appelle le 112."
        : "I can't continue this conversation. If you feel you might hurt someone, step away for a moment and talk to someone. In an emergency, call 112 (or your local emergency number).")
        + (FR ? ' Nos discussions sont en pause.' : ' Our chats are on pause.') + back };
      if (r.blocked === 'moderated') return { reply: (FR
        ? "Je préfère qu'on se parle avec douceur 🌿 On fait une petite pause dans nos discussions, d'accord ?"
        : "I'd rather we speak gently to each other 🌿 Let's take a little break from chatting, okay?") + back };
      if (!long) return { reply: FR
        ? `On fait une petite pause dans nos discussions 🌿 On se retrouve vers ${when}. En attendant, je suis toujours là pour les câlins et les jeux !`
        : `We're taking a little break from chatting 🌿 See you around ${when}. Meanwhile, I'm still here for cuddles and games!` };
      return { reply: FR
        ? (t ? `Les discussions sont suspendues sur ce compte jusqu'au ${when}.` : 'Les discussions sont suspendues sur ce compte.') + ' Pour en savoir plus : contact@dwv-studio.com'
        : (t ? `Chatting is suspended on this account until ${when}.` : 'Chatting is suspended on this account.') + ' To find out more: contact@dwv-studio.com' };
    }
    if (r && r.error && r.error !== 'rate_limited') {
      return { reply: (FR ? 'Oups, je ne capte pas le serveur… (' : 'Oops, I can\'t reach the server… (') + String(r.message || r.error).slice(0, 160) + ')' };
    }
    if (r && r.error) { const err = new Error(r.error); err.name = r.error; throw err; }
    if (r && typeof r.chat_left === 'number') saveQuota(r.chat_left, r.chat_limit);
    return r ? r.data : null;
  }
};

window.addEventListener('choubi-dnd', () => { if (lastTray) desktop.tray.set(lastTray); });

// ---- Sauvegarde en ligne ----
// Les conversations (et les mots dits a l'oeuf) restent sur ce PC : elles ne partent pas sur le serveur.
const CHATS_KEY = 'choubi_chats';
function readChats() { try { return JSON.parse(localStorage.getItem(CHATS_KEY) || '{}'); } catch (e) { return {}; } }
function stripChats(state) {
  const st = JSON.parse(JSON.stringify(state || {}));
  const chats = readChats();
  (st.pets || []).forEach(p => {
    chats[p.id] = { chat: p.chat || [], eggTalk: p.eggTalk || [] };
    delete p.chat; delete p.eggTalk;
  });
  if (st.egg && st.egg.talk) { chats._egg = st.egg.talk; delete st.egg.talk; }
  try { localStorage.setItem(CHATS_KEY, JSON.stringify(chats)); } catch (e) {}
  return st;
}
function addChats(st) {
  if (!st) return st;
  const chats = readChats();
  (st.pets || []).forEach(p => { const c = chats[p.id] || {}; p.chat = c.chat || []; p.eggTalk = c.eggTalk || []; });
  if (st.egg) st.egg.talk = chats._egg || [];
  return st;
}
// Conversations sur le telephone aussi : seulement avec l'accord du joueur, 30 jours max (voir 012_version_web.sql)
let chatSync = false, lastUp = '';
const MONTH = 30 * 864e5;
const ckey = c => (c.at || 0) + '|' + c.r + '|' + c.t;
function mergeChats(local, remote) {
  if (!remote) return local;
  const out = Object.assign({}, local);
  Object.keys(remote).forEach(id => {
    if (id[0] === '_' || !remote[id] || !Array.isArray(remote[id].chat)) return;
    const l = (out[id] && out[id].chat) || [], seen = new Set(l.map(ckey));
    const all = l.concat(remote[id].chat.filter(c => c && !seen.has(ckey(c))));
    all.sort((x, y) => (x.at || 0) - (y.at || 0));
    out[id] = Object.assign({}, out[id] || {}, { chat: all.slice(-40) });
  });
  return out;
}
function uploadChats() {
  if (!chatSync) return;
  const chats = readChats(), up = {};
  Object.keys(chats).forEach(id => {
    if (id[0] === '_') return;
    const c = ((chats[id] && chats[id].chat) || []).filter(m => m && m.at && Date.now() - m.at < MONTH);
    if (c.length) up[id] = { chat: c };
  });
  const s = JSON.stringify(up);
  if (s === lastUp) return;
  lastUp = s;
  ipcRenderer.invoke('chats:save', up).catch(() => {});
}
async function refreshChatSync() {
  try { const st = await ipcRenderer.invoke('chats:status'); chatSync = !!(st && st.on && st.email); } catch (e) { chatSync = false; }
  return chatSync;
}
const stateDoc = {
  get: async () => {
    const st = await ipcRenderer.invoke('db:get');
    if (await refreshChatSync()) {
      try {
        const remote = await ipcRenderer.invoke('chats:get');
        if (remote) localStorage.setItem(CHATS_KEY, JSON.stringify(mergeChats(readChats(), remote)));
      } catch (e) {}
    }
    return { data: addChats(st) };
  },
  set: async (obj) => {
    const r = await ipcRenderer.invoke('db:set', stripChats(obj));
    uploadChats();
    // Le telephone a sauvegarde entre-temps : on relance une synchronisation (fusion) un peu plus tard
    if (r && r.conflict) setTimeout(() => window.dispatchEvent(new Event('focus')), 800);
  },
  delete: async () => { await ipcRenderer.invoke('db:delete'); try { localStorage.removeItem(CHATS_KEY); } catch (e) {} }
};
// Amis, visites et cadeaux : prevus pour une prochaine version
const off = async () => { throw new Error('friends_later'); };
const offDoc = { get: off, set: off, delete: off };
const offQuery = { get: off, limit: () => offQuery, where: () => offQuery };
const db = {
  collection: (path) => ({
    doc: () => (String(path).startsWith('data/users/') ? stateDoc : offDoc),
    where: () => offQuery, limit: () => offQuery, get: off
  }),
  doc: () => offDoc
};
const user = { id: () => ipcRenderer.invoke('db:user') };

contextBridge.exposeInMainWorld('claude', {
  use: async (name) => {
    if (name === 'desktop') return null;
    if (name === 'sample') return sample;
    if (name === 'db') return db;
    if (name === 'user') return user;
    return null;
  }
});

// ---- Compte (voir app/account.js) ----
// ---- Fermeture de la chambre (voir ui-extras.js) ----


// ---- Icones du bureau (positions envoyees par main.js) ----

contextBridge.exposeInMainWorld('choubiAccount', {
  status: () => ipcRenderer.invoke('auth:status'),
  chatSync: async () => { const st = await ipcRenderer.invoke('chats:status'); chatSync = !!(st && st.on && st.email); return st; },
  setChatSync: async (on) => {
    const r = await ipcRenderer.invoke('chats:setSync', !!on);
    if (r && r.ok) { chatSync = !!on; lastUp = ''; if (on) uploadChats(); }
    return r;
  },
  link: (email) => ipcRenderer.invoke('auth:link', email),
  verifyLink: (email, code) => ipcRenderer.invoke('auth:verifyLink', email, code),
  sendLogin: (email) => ipcRenderer.invoke('auth:sendLogin', email),
  redeem: (code) => ipcRenderer.invoke('promo:redeem', code),
  slots: () => ipcRenderer.invoke('pets:slots'),
  verifyLogin: async (email, code) => {
    const r = await ipcRenderer.invoke('auth:verifyLogin', email, code);
    if (r && r.ok) {
      // Les Choubidoux de ce PC sont remplaces par ceux du compte : on vide la copie locale et on recharge
      try { localStorage.removeItem('proto3'); localStorage.removeItem('proto'); } catch (e) {}
      setTimeout(() => location.reload(), 300);
    }
    return r;
  }
});


})();
