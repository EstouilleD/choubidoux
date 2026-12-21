// Choubidoux - mode Ne pas deranger.
// Quand il est actif : pas de notification Windows pour les rappels, et les fluffies
// ne passent pas devant les autres fenetres. Les rappels restent visibles dans l'app.
// L'etat est garde sur ce PC (localStorage 'choubi_dnd') : { until: horodatage } ou { until: 0 } = jusqu'a nouvel ordre.
(function () {
  const FR = window.CHOUBI_LANG === 'fr';
  const T = FR ? {
    title: 'Ne pas déranger',
    off: 'Désactivé', h1: '1 heure', h3: '3 heures', morning: 'Jusqu\'à demain matin', manual: 'Jusqu\'à ce que je le désactive',
    warn: '⚠️ Pendant ce mode, tes rappels ne s\'afficheront pas en notification et tes fluffies ne passeront pas devant tes fenêtres. Tu ne les verras que si tu regardes Choubidoux.',
    onUntil: t => '🌙 Activé jusqu\'à ' + t + '.', onManual: '🌙 Activé jusqu\'à ce que tu le désactives.',
    auto: 'Le mode Ne pas déranger de Windows est aussi respecté pour les notifications.'
  } : {
    title: 'Do not disturb',
    off: 'Off', h1: '1 hour', h3: '3 hours', morning: 'Until tomorrow morning', manual: 'Until I turn it off',
    warn: '⚠️ While this is on, reminders won\'t show as notifications and your fluffies won\'t pop in front of your windows. You\'ll only see them if you look at Choubidoux.',
    onUntil: t => '🌙 On until ' + t + '.', onManual: '🌙 On until you turn it off.',
    auto: 'Windows\' own Do not disturb is respected for notifications too.'
  };

  const KEY = 'choubi_dnd';
  function get() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function active() { const d = get(); return !!d && (d.until === 0 || Date.now() < d.until); }
  function set(v) {
    try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch (e) {}
    window.dispatchEvent(new Event('choubi-dnd'));
  }
  function choose(k) {
    const now = new Date();
    if (k === 'off') return set(null);
    if (k === 'h1') return set({ k, until: Date.now() + 3600e3 });
    if (k === 'h3') return set({ k, until: Date.now() + 3 * 3600e3 });
    if (k === 'morning') {
      const d = new Date(now); d.setDate(d.getDate() + (now.getHours() < 5 ? 0 : 1)); d.setHours(8, 0, 0, 0);
      return set({ k, until: d.getTime() });
    }
    if (k === 'manual') return set({ k, until: 0 });
  }
  window.CHOUBI_DND = { active, choose };

  function current() { const d = get(); return active() ? (d.k || 'manual') : 'off'; }
  function fmt(t) {
    return new Date(t).toLocaleString(FR ? 'fr-FR' : 'en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' });
  }

  function render() {
    const box = document.getElementById('settings');
    if (!box) return;
    let sec = document.getElementById('dndSec');
    if (!sec) {
      sec = document.createElement('div');
      sec.id = 'dndSec';
      const anchor = document.getElementById('langOpts');
      if (anchor && anchor.nextSibling) box.insertBefore(sec, anchor.nextSibling);
      else { const first = box.querySelector('h3'); first ? box.insertBefore(sec, first) : box.append(sec); }
      sec.addEventListener('click', e => { const b = e.target.closest('[data-dnd]'); if (b) choose(b.dataset.dnd); });
    }
    const cur = current(), d = get();
    const opts = [['off', T.off], ['h1', T.h1], ['h3', T.h3], ['morning', T.morning], ['manual', T.manual]]
      .map(([k, l]) => `<button type="button" data-dnd="${k}" aria-pressed="${k === cur}">${l}</button>`).join('');
    const status = cur === 'off' ? '' : `<p class="tip" style="margin:6px 0 0"><b>${d && d.until ? T.onUntil(fmt(d.until)) : T.onManual}</b></p>`;
    const html = `<h3>${T.title}</h3><div class="opts">${opts}</div>${status}<p class="tip" style="margin:6px 0 0">${T.warn}</p><p class="tip" style="margin:4px 0 0;opacity:.75">${T.auto}</p>`;
    if (sec.innerHTML !== html) sec.innerHTML = html;
  }

  // Fin automatique du mode a l'heure prevue
  setInterval(() => { const d = get(); if (d && d.until && Date.now() >= d.until) set(null); else render(); }, 30000);
  window.addEventListener('choubi-dnd', render);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
})();
