// Choubidoux - section "Mon compte" dans les reglages.
// 1. Ajouter son e-mail : le compte invite devient un vrai compte (on garde tout).
// 2. Retrouver ses Choubidoux sur un autre PC : e-mail + code a 6 chiffres.
(function () {
  const FR = window.CHOUBI_LANG === 'fr';
  const T = FR ? {
    title: 'Mon compte',
    guest: 'Tes Choubidoux sont sauvegardés en ligne, mais liés à ce PC uniquement. Ajoute ton e-mail pour pouvoir les retrouver sur un autre ordinateur.',
    add: 'Ajouter mon e-mail', have: 'J\'ai déjà un compte',
    email: 'ton@email.fr', send: 'Recevoir le code', code: 'Code reçu par e-mail', check: 'Valider', cancel: 'Annuler',
    sentLink: e => `Un code vient d'être envoyé à ${e}. Recopie-le ici (pense à regarder dans les spams).`,
    sentLogin: e => `Si un compte existe avec ${e}, un code vient d'y être envoyé. Recopie-le ici.`,
    warnLogin: '⚠️ Les Choubidoux actuellement sur ce PC seront remplacés par ceux de ton compte.',
    linked: e => `✅ Connecté avec ${e}. Tu peux retrouver tes Choubidoux sur un autre PC avec cette adresse.`,
    pending: e => `Un code a été envoyé à ${e}.`,
    badEmail: 'Cette adresse e-mail ne semble pas valide.',
    error: m => 'Oups : ' + m, wait: 'Un instant…', offline: 'Impossible de joindre le serveur pour l\'instant.',
    tier: { early: '🌟 Profil : Pionnier·e (30 messages de discussion par jour)', plus: '💖 Profil : Choubidoux+', free: '' },
    myId: 'Ton identifiant joueur', copy: 'Copier', copied: 'Copié !',
    idHelp: 'À donner au support si tu as besoin d\'aide.',
    codeBtn: 'J\'ai un code cadeau', codePh: 'CODE-CADEAU', useCode: 'Utiliser le code',
    codeOk: '🎉 Code accepté ! Tu es maintenant Pionnier·e : 30 messages de discussion par jour.',
    codeEgg: '🥚 Code accepté ! Tu peux adopter un choubidoux de plus.',
    codeErr: { invalid: 'Ce code n\'existe pas. Vérifie l\'orthographe.', expired: 'Ce code a expiré.', used_up: 'Ce code a déjà été utilisé autant de fois que prévu.',
               already: 'Tu as déjà utilisé ce code.', too_many: 'Trop d\'essais : réessaie dans une heure.', server: 'Impossible de vérifier le code pour l\'instant.' }
  } : {
    title: 'My account',
    guest: 'Your Choubidoux are saved online, but only linked to this PC. Add your email to find them on another computer.',
    add: 'Add my email', have: 'I already have an account',
    email: 'you@email.com', send: 'Get the code', code: 'Code from the email', check: 'Confirm', cancel: 'Cancel',
    sentLink: e => `A code was just sent to ${e}. Type it here (check your spam folder too).`,
    sentLogin: e => `If an account exists for ${e}, a code was just sent there. Type it here.`,
    warnLogin: '⚠️ The Choubidoux currently on this PC will be replaced by the ones in your account.',
    linked: e => `✅ Signed in as ${e}. You can find your Choubidoux on another PC with this address.`,
    pending: e => `A code was sent to ${e}.`,
    badEmail: 'This email address doesn\'t look right.',
    error: m => 'Oops: ' + m, wait: 'One moment…', offline: 'Can\'t reach the server right now.',
    tier: { early: '🌟 Profile: Pioneer (30 chat messages a day)', plus: '💖 Profile: Choubidoux+', free: '' },
    myId: 'Your player ID', copy: 'Copy', copied: 'Copied!',
    idHelp: 'Give it to support if you need help.',
    codeBtn: 'I have a gift code', codePh: 'GIFT-CODE', useCode: 'Use the code',
    codeOk: '🎉 Code accepted! You are now a Pioneer: 30 chat messages a day.',
    codeEgg: '🥚 Code accepted! You can adopt one more fluffy.',
    codeErr: { invalid: 'This code doesn\'t exist. Check the spelling.', expired: 'This code has expired.', used_up: 'This code has already been used as many times as allowed.',
               already: 'You already used this code.', too_many: 'Too many tries: try again in an hour.', server: 'Can\'t check the code right now.' }
  };
  const A = window.choubiAccount;
  let mode = 'idle';     // idle | linkEmail | linkCode | loginEmail | loginCode
  let email = '';
  let msg = '';
  let promoMsg = '';
  let playerId = '';

  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const okEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

  function section() {
    const box = document.getElementById('settings');
    if (!box) return null;
    let sec = document.getElementById('accSec');
    if (!sec) {
      sec = document.createElement('div'); sec.id = 'accSec';
      const anchor = document.getElementById('dndSec') || document.getElementById('langOpts');
      if (anchor && anchor.nextSibling) box.insertBefore(sec, anchor.nextSibling);
      else { const first = box.querySelector('h3'); first ? box.insertBefore(sec, first) : box.append(sec); }
      sec.addEventListener('click', onClick);
      sec.addEventListener('keydown', e => { if (e.key === 'Enter') { const b = sec.querySelector('[data-acc="send"],[data-acc="check"],[data-acc="redeem"]'); if (b) { e.preventDefault(); b.click(); } } });
    }
    return sec;
  }

  async function render() {
    const sec = section(); if (!sec || !A) return;
    let st = null;
    try { st = await A.status(); } catch (e) {}
    let html = `<h3>${T.title}</h3>`;
    const note = msg ? `<p class="tip" style="margin:6px 0 0">${esc(msg)}</p>` : '';
    if (!st || st.error) {
      html += `<p class="tip" style="margin:0">${T.offline}</p>`;
    } else if (st.email && !st.anonymous && (mode === 'idle' || mode === 'promo')) {
      html += `<p style="margin:0">${esc(T.linked(st.email))}</p>`;
    } else if (mode === 'linkEmail' || mode === 'loginEmail') {
      html += (mode === 'loginEmail' ? `<p class="tip" style="margin:0 0 6px">${T.warnLogin}</p>` : '') +
        `<div class="talk"><input type="text" id="accEmail" placeholder="${T.email}" value="${esc(email)}" autocomplete="email"></div>` +
        `<div class="row" style="justify-content:flex-start;margin-top:8px"><button class="main" data-acc="send">${T.send}</button><button data-acc="cancel">${T.cancel}</button></div>` + note;
    } else if (mode === 'linkCode' || mode === 'loginCode') {
      html += `<p class="tip" style="margin:0 0 6px">${esc(mode === 'linkCode' ? T.sentLink(email) : T.sentLogin(email))}</p>` +
        `<div class="talk"><input type="text" id="accCode" placeholder="${T.code}" inputmode="numeric" maxlength="10" autocomplete="one-time-code"></div>` +
        `<div class="row" style="justify-content:flex-start;margin-top:8px"><button class="main" data-acc="check">${T.check}</button><button data-acc="cancel">${T.cancel}</button></div>` + note;
    } else {
      html += `<p class="tip" style="margin:0 0 8px">${T.guest}</p>` +
        (st.pending ? `<p class="tip" style="margin:0 0 8px">${esc(T.pending(st.pending))}</p>` : '') +
        `<div class="row" style="justify-content:flex-start"><button class="main" data-acc="add">${T.add}</button><button data-acc="have">${T.have}</button></div>` + note;
    }
    if (st && !st.error && (mode === 'idle' || mode === 'promo')) {
      const tierTxt = (T.tier[st.tier] || '');
      html += (tierTxt ? `<p style="margin:10px 0 0"><b>${tierTxt}</b></p>` : '') +
        (mode === 'promo'
          ? `<div class="talk" style="margin-top:10px"><input type="text" id="accPromo" placeholder="${T.codePh}" maxlength="40" style="text-transform:uppercase"></div>` +
            `<div class="row" style="justify-content:flex-start;margin-top:8px"><button class="main" data-acc="redeem">${T.useCode}</button><button data-acc="cancel">${T.cancel}</button></div>`
          : `<div class="row" style="justify-content:flex-start;margin-top:10px"><button data-acc="promo">🎁 ${T.codeBtn}</button></div>`) +
        (promoMsg ? `<p class="tip" style="margin:6px 0 0">${esc(promoMsg)}</p>` : '') +
        `<p class="tip" style="margin:12px 0 2px">${T.myId}</p>` +
        `<div class="sv"><span style="font:600 12px ui-monospace,Consolas,monospace;word-break:break-all">${esc(st.id || '')}</span><button data-acc="copyid">${T.copy}</button></div>` +
        `<p class="tip" style="margin:2px 0 0;opacity:.75">${T.idHelp}</p>`;
      playerId = st.id || '';
    }
    sec.innerHTML = html;
    const f = sec.querySelector('#accEmail, #accCode, #accPromo'); if (f) f.focus();
  }

  async function onClick(e) {
    const b = e.target.closest('[data-acc]'); if (!b) return;
    const act = b.dataset.acc;
    msg = '';
    if (act === 'promo') { mode = 'promo'; promoMsg = ''; return render(); }
    if (act === 'copyid') {
      try { await navigator.clipboard.writeText(playerId); b.textContent = T.copied; }
      catch (x) { const r = document.createRange(); const sp = b.previousElementSibling; r.selectNodeContents(sp); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); }
      return;
    }
    if (act === 'redeem') {
      const code = ((document.getElementById('accPromo') || {}).value || '').trim().toUpperCase();
      if (!code) return;
      b.disabled = true; b.textContent = T.wait;
      const r = await A.redeem(code);
      promoMsg = r && r.ok ? (r.reward === 'egg' ? T.codeEgg : T.codeOk) : (T.codeErr[(r && r.reason) || 'server'] || T.codeErr.server);
      if (r && r.ok) mode = 'idle';
      return render();
    }
    if (act === 'add') { mode = 'linkEmail'; return render(); }
    if (act === 'have') { mode = 'loginEmail'; return render(); }
    if (act === 'cancel') { mode = 'idle'; return render(); }
    if (act === 'send') {
      email = (document.getElementById('accEmail') || {}).value || '';
      email = email.trim().toLowerCase();
      if (!okEmail(email)) { msg = T.badEmail; return render(); }
      b.disabled = true; b.textContent = T.wait;
      const r = mode === 'linkEmail' ? await A.link(email) : await A.sendLogin(email);
      if (r && r.error) { msg = T.error(r.error); return render(); }
      mode = mode === 'linkEmail' ? 'linkCode' : 'loginCode';
      return render();
    }
    if (act === 'check') {
      const code = (document.getElementById('accCode') || {}).value || '';
      b.disabled = true; b.textContent = T.wait;
      const r = mode === 'linkCode' ? await A.verifyLink(email, code) : await A.verifyLogin(email, code);
      if (r && r.error) { msg = T.error(r.error); return render(); }
      mode = 'idle'; return render();
    }
  }

  // La section se met a jour a chaque ouverture des reglages
  function hook() {
    const btn = document.getElementById('bSet');
    if (btn) btn.addEventListener('click', () => { mode = mode.endsWith('Code') ? mode : 'idle'; render(); });
    render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook);
  else hook();
})();
