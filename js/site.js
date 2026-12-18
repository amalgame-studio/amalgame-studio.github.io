/* Amalgame : visionneuse d'images, copie de l'adresse de contact, ambiance sonore (chargée seulement au clic). */
(() => {
  const lb = document.getElementById('lb');
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-full]');
    if (b) { lb.querySelector('img').src = b.dataset.full; lb.querySelector('p').textContent = b.dataset.cap || ''; lb.classList.add('on'); return; }
    if (e.target === lb || e.target.id === 'lbx') lb.classList.remove('on');
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') lb.classList.remove('on'); });

  const cp = document.getElementById('cp');
  if (cp) cp.onclick = async () => {
    try { await navigator.clipboard.writeText(cp.dataset.copy); cp.textContent = 'Adresse copiée'; }
    catch (e) { cp.textContent = "Sélectionnez l'adresse"; }
  };

  let a = null, on = false, fade = null;
  const VOL = 0.55;
  function ramp(to, ms, done) {
    clearInterval(fade); const from = a.volume, t0 = performance.now();
    fade = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); a.volume = Math.max(0, Math.min(1, from + (to - from) * k)); if (k >= 1) { clearInterval(fade); if (done) done(); } }, 40);
  }
  async function start() {
    if (!a) { a = new Audio('audio/ambiance.mp3'); a.loop = true; a.preload = 'auto'; a.volume = 0; }
    try { await a.play(); } catch (e) { a = null; return false; }
    on = true; ramp(VOL, 1500); return true;
  }
  function stop() { on = false; if (a) ramp(0, 600, () => { if (!on) a.pause(); }); }
  document.addEventListener('visibilitychange', () => { if (!a) return; if (document.hidden) a.pause(); else if (on) a.play().catch(() => { }); });

  const btn = document.getElementById('snd');
  const set = v => { btn.setAttribute('aria-pressed', v ? 'true' : 'false'); btn.setAttribute('aria-label', v ? "Couper l'ambiance sonore" : "Activer l'ambiance sonore"); btn.querySelector('span').textContent = v ? 'Son activé' : 'Ambiance'; };
  const save = v => { try { localStorage.setItem('amg.snd', v ? '1' : '0'); } catch (e) { } };
  btn.onclick = async () => {
    if (on) { stop(); set(false); save(false); return; }
    const ok = await start(); set(ok); save(ok);
    if (!ok) { btn.querySelector('span').textContent = 'Son indisponible'; setTimeout(() => set(false), 2500); }
  };
  // le son reprend sur une autre page si le visiteur l'avait activé, dès son premier geste
  let want = false; try { want = localStorage.getItem('amg.snd') === '1'; } catch (e) { }
  if (want) {
    const once = async e => {
      removeEventListener('pointerdown', once); removeEventListener('keydown', once);
      if (e.target && e.target.closest && e.target.closest('#snd')) return;
      if (!on && await start().catch(() => false)) set(true);
    };
    addEventListener('pointerdown', once); addEventListener('keydown', once);
  }
})();
/* sur téléphone, la barre de navigation défile : on amène la page en cours dans le champ */
(() => { const a = document.querySelector('nav a[aria-current]'); if (a && a.parentElement.scrollWidth > a.parentElement.clientWidth) a.parentElement.scrollLeft = a.offsetLeft - 18; })();
