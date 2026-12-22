// Le défilement adouci : une seule valeur, y (en hauteurs d'écran), pilote les mondes 3D et les textes.
// Les mondes sont lus dans la page, dans l'ordre. En ajouter un ne demande rien ici.
{
  const $ = s => document.querySelector(s), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const voyage = $('#voyage'), ecran = $('#ecran'), mondes = [...document.querySelectorAll('.monde')], articles = [...document.querySelectorAll('.etapes article')], intro = $('#m-accueil .intro');
  const VISITE = 6.4, PAS = 3, DUREE = 1.05, ETAPES = [1.75, 2.85, 3.95, 5.05, 5.95];
  const debut = mondes.map((_, i) => i ? VISITE + (i - 1) * PAS : 0), total = debut.at(-1) + 2.75, ARRETS = [0, ...ETAPES, ...debut.slice(1).flatMap(d => [d + 1.4, d + 2.55])];
  voyage.style.height = (total + 1) * 100 + 'svh';
  const ancre = (id, haut) => { const a = document.createElement('span'); a.className = 'ancre'; a.id = id; a.style.top = haut * 100 + 'svh'; voyage.prepend(a); };
  mondes.forEach((m, i) => ancre(m.dataset.ancre, i ? debut[i] + 1.4 : 0)); ancre('savoir-faire', ETAPES[0]);
  const menu = $('nav div');
  menu.innerHTML = [['accueil', 'Hamza'], ['savoir-faire', 'Savoir-faire'], ...mondes.slice(1).map(m => [m.dataset.ancre, m.dataset.nom]), ['contact', 'Contact']].map(([h, n]) => `<a href="#${h}">${n}</a>`).join('');
  $('.paliers').innerHTML = [3, 7, 14, 30, 60].map(j => `<i>${j} j</i>`).join('');

  const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), doux = x => { x = borne(x); return x * x * (3 - 2 * x); };
  const textes = mondes.map(m => [...m.querySelectorAll('[data-de]')].map(el => ({ el, de: +el.dataset.de, a: +el.dataset.a })));
  const montrer = (el, o, tr) => { el.style.opacity = o.toFixed(3); el.style.visibility = o > .01 ? 'visible' : 'hidden'; if (tr !== undefined) el.style.transform = tr; el.inert = o < .5; };
  const etat = window.VOYAGE = { y: 0, calme, ETAPES, VISITE, DUREE, debut, actif: 0 };
  function placer() {
    const y = etat.y; let k = 0; debut.forEach((d, i) => { if (y >= d + DUREE * .5) k = i; }); etat.actif = k;
    mondes.forEach((m, i) => m.style.visibility = Math.abs(i - k) < 2 ? 'visible' : 'hidden');
    const a = 1 - doux((y - .12) / .38); montrer(intro, a, `translateY(${((1 - a) * -50).toFixed(1)}px)`);
    articles.forEach((el, i) => { const d = y - ETAPES[i]; montrer(el, 1 - doux((Math.abs(d) - .25) / .2), innerWidth > 820 ? `translateY(calc(-50% - ${(d * 130).toFixed(1)}px))` : `translateY(${(-d * 50).toFixed(1)}px)`); });
    textes.forEach((l, i) => l.forEach(({ el, de, a }) => { const s = y - debut[i], v = doux((s - de) / .25) * (1 - doux((s - a) / .22)); montrer(el, v, `translateY(${((s < (de + a) / 2 ? 1 : -1) * (1 - v) * 46).toFixed(1)}px)`); }));
  }
  const liens = [...menu.children]; let actif = -1;
  function reperer() {
    const y = scrollY + innerHeight * .5; let k = 0; liens.forEach((a, i) => { const t = document.querySelector(a.hash).getBoundingClientRect().top + scrollY - (a.hash === '#contact' ? 0 : innerHeight * .6); if (y >= t) k = i; });
    if (k < liens.length - 1 && scrollY > voyage.offsetTop + voyage.offsetHeight - innerHeight * .4) k = -1;
    if (k === actif) return; actif = k; liens.forEach((a, i) => i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    if (k >= 0) menu.scrollTo({ left: liens[k].offsetLeft - menu.clientWidth / 2 + liens[k].offsetWidth / 2, behavior: calme ? 'auto' : 'smooth' });
  }
  const brut = () => borne(-voyage.getBoundingClientRect().top / ecran.clientHeight, 0, total);
  // Mouvement réduit : on saute d'un arrêt à l'autre, sans vol de caméra
  const cible = () => { const b = brut(); return calme ? ARRETS.reduce((m, a) => Math.abs(a - b) < Math.abs(m - b) ? a : m) : b; };
  if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  etat.y = cible(); placer();
  let posee; etat.avancer = dt => { const c = cible(), e = c - etat.y; etat.y = calme || Math.abs(e) < .0004 ? c : etat.y + e * (1 - Math.exp(-dt * 6)); const cle = etat.y + '|' + scrollY + '|' + innerWidth; if (cle !== posee) { posee = cle; placer(); reperer(); return true; } };
}
