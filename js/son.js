// Petits sons fabriqués à la volée, coupés par défaut.
{
  let ctx, actif = false;
  const b = document.getElementById('son');
  b.onclick = () => { actif = !actif; b.setAttribute('aria-pressed', actif); jouer('lumiere'); };
  const notes = { ploc: [340, 90, .16, 'sine'], tampon: [130, 45, .22, 'triangle'], lumiere: [880, 874, .9, 'sine'], bravo: [523, 1046, .6, 'triangle'] };
  function jouer(nom) {
    if (!actif) return;
    ctx ??= new AudioContext();
    ctx.resume().catch(() => {});
    const [f, g, d, type] = notes[nom], t = ctx.currentTime, o = ctx.createOscillator(), v = ctx.createGain(), k = nom === 'ploc' ? .8 + Math.random() * .6 : 1;
    o.type = type; o.frequency.setValueAtTime(f * k, t); o.frequency.exponentialRampToValueAtTime(g * k, t + d);
    v.gain.setValueAtTime(.22, t); v.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(v).connect(ctx.destination); o.start(t); o.stop(t + d);
  }
  window.jouer = jouer;
}
