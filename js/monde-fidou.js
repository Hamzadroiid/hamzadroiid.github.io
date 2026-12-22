// LE MONDE DE FIDOU : un café façon jouets. Les clients font la queue, tendent leur téléphone, la carte prend un tampon.
{
  const { T, calme, clair, pave, boule, tourne, mat, poser, image: peindre, visageFidou, lire, loin } = ATELIER, CORAIL = '#FF7A66';
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 160); scene.background = new T.Color(CORAIL); scene.environment = clair; scene.environmentIntensity = .5;
  scene.add(new T.HemisphereLight('#fff', '#ffb39c', .95)); const soleil = ATELIER.soleil(scene, { f: 1.5, e: 18, c: '#fff1dc' }); soleil.position.set(-9, 19, 15);
  const VIOLET = mat('#6D3BFF', .35), CREME = mat('#FFF3E0', .5), BOIS = mat('#C9794A', .55), NUIT = mat('#14123A', .3), OR = mat('#FFC94D', .3), VERT = mat('#19C6B4', .35), CHROME = mat('#d9dbe6', .12, { metalness: 1 });
  // La salle
  const damier = peindre(512, 512, (x, l) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#FFE3CF' : '#FFF6EA'; x.fillRect(i * l / 4, j * l / 4, l / 4, l / 4); } }); damier.wrapS = damier.wrapT = T.RepeatWrapping; damier.repeat.set(14, 7);
  const sg = new T.PlaneGeometry(110, 55); sg.rotateX(-Math.PI / 2); poser(scene, sg, mat('#fff', .5, { map: damier }), 0, 0, 20).castShadow = false;
  poser(scene, new T.PlaneGeometry(110, 44), mat(CORAIL, .9), 0, 20, -7.5).castShadow = false; poser(scene, new T.BoxGeometry(110, 3.4, .3), mat('#F0533F', .7), 0, 1.7, -7.4); poser(scene, new T.BoxGeometry(110, .3, .6), CREME, 0, 3.5, -7.3);
  // Comptoir
  poser(scene, pave(3, 3.1, 8.4, .3), VIOLET, 3.4, 1.55, -2); poser(scene, pave(3.7, .4, 9.1, .15), BOIS, 3.4, 3.25, -2); for (let i = 0; i < 6; i++) poser(scene, pave(.12, 2.4, .85, .05), mat('#8F66FF', .35), 1.86, 1.55, -5.4 + i * 1.3);
  { const f = ATELIER.fidou(.85, '#FFC94D'); f.position.set(3.4, 1.7, 2.3); scene.add(f); }
  // Machine à café
  { const g = new T.Group(); g.position.set(3.6, 3.45, -4.2); g.rotation.y = -.5; scene.add(g); poser(g, pave(3, 2.6, 2, .35), mat('#FF4F3F', .25), 0, 1.4, 0); poser(g, pave(3.2, .35, 2.2, .15), CHROME, 0, 2.8, 0); poser(g, pave(2.7, .2, 1.6, .1), CHROME, 0, .15, .6); poser(g, pave(2.4, 1.1, .3, .15), NUIT, 0, 1.1, .95); for (const x of [-.7, .7]) { poser(g, new T.CylinderGeometry(.22, .18, .5, 16), CHROME, x, 1.35, 1.25); poser(g, tourne([[0, 0], [.2, 0], [.28, .42], [.24, .42], [.18, .06], [0, .06]], 20), CREME, x, .28, 1.2); } for (const x of [-.8, 0, .8]) poser(g, tourne([[0, 0], [.25, 0], [.33, .4], [.27, .4], [.2, .08], [0, .08]], 18), CREME, x, 2.98, 0); }
  // Vitrine à gâteaux et étagères
  { const c = new T.TorusGeometry(.32, .16, 12, 22, 4.2), dore = mat('#E9A04B', .45); for (let i = 0; i < 4; i++) { poser(scene, c, dore, 2.6 + (i % 2) * .9, 3.75, -.3 - (i >> 1) * .9).rotation.set(Math.PI / 2, 0, i); } poser(scene, tourne([[0, 0], [1.25, 0], [1.3, .1], [0, .12]]), CREME, 3, 3.48, -.75); }
  for (const y of [6.2, 8.6]) { poser(scene, pave(9, .25, 1.4, .08), BOIS, 9.6, y, -6.6); for (let i = 0; i < 8; i++) { const m = [CREME, VERT, OR, VIOLET][(i * 3 + y | 0) % 4]; if ((i + (y | 0)) % 3) poser(scene, tourne([[0, 0], [.3, 0], [.4, .7], [.33, .7], [.26, .1], [0, .1]], 20), m, 5.9 + i * 1.05, y + .13, -6.6); else poser(scene, tourne([[0, 0], [.36, 0], [.4, .2], [.4, 1.1], [.25, 1.35], [.25, 1.5], [0, 1.5]], 20), m, 5.9 + i * 1.05, y + .13, -6.6); } }
  // Enseigne, ardoise, lampes, plante, table
  const enseigne = peindre(1024, 256, (x, l, h) => { x.fillStyle = '#14123A'; x.beginPath(); x.roundRect(0, 0, l, h, 70); x.fill(); x.fillStyle = '#FFC94D'; x.font = '800 118px "Bricolage Grotesque","Rethink Sans",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Café Lumière', l / 2, h / 2 + 8); }); poser(scene, pave(8.4, 2.1, .4, .55), NUIT, 3.2, 12.2, -7.1); { const m = new T.Mesh(new T.PlaneGeometry(8.2, 2.05), new T.MeshBasicMaterial({ map: enseigne, transparent: true })); m.position.set(3.2, 12.2, -6.86); scene.add(m); }
  const menu = peindre(512, 640, (x, l, h) => { x.fillStyle = '#14123A'; x.fillRect(0, 0, l, h); x.fillStyle = '#fff'; x.font = '800 54px "Bricolage Grotesque","Rethink Sans",sans-serif'; x.fillText('10 passages', 50, 100); x.fillStyle = '#FFC94D'; x.fillText('= 1 café offert', 50, 168); for (let i = 0; i < 10; i++) { x.save(); x.translate(50 + (i % 4) * 106, 230 + (i >> 2) * 118); visageFidou(x, 92, i === 9 ? '#FFC94D' : '#19C6B4'); x.restore(); } }); poser(scene, pave(4.4, 5.4, .3, .2), BOIS, 2.4, 7.8, -7.2); { const m = new T.Mesh(new T.PlaneGeometry(4, 5), new T.MeshBasicMaterial({ map: menu })); m.position.set(2.4, 7.8, -7.02); scene.add(m); }
  const lampes = [-1, 5.2, 11.4].map((x, i) => { const g = new T.Group(); g.position.set(x, 19, -1.5); poser(g, new T.CylinderGeometry(.05, .05, 8, 6), NUIT, 0, -4, 0); poser(g, tourne([[.2, 0], [.35, -.1], [1.3, -1.2], [1.2, -1.2], [.2, -.2]]), [OR, VIOLET, VERT][i], 0, -8, 0); const b = new T.Mesh(boule(.42), new T.MeshBasicMaterial({ color: '#FFF4CF' })); b.position.y = -9.1; g.add(b); scene.add(g); return g; });
  { const g = new T.Group(); g.position.set(12, 0, -3.4); scene.add(g); poser(g, tourne([[0, 0], [.8, 0], [1.1, 1.6], [.9, 1.6], [0, 1.4]]), CREME); for (let i = 0; i < 9; i++) { const f = poser(g, boule(.8, 16), mat(i % 2 ? '#19C6B4' : '#0E8F82', .5), Math.cos(i * 2.4) * .9, 2.8 + i * .28, Math.sin(i * 2.4) * .8); f.scale.set(.45, 1.35, .3); f.rotation.set(Math.sin(i) * .5, i, Math.cos(i * 2.4) * -.7); } }
  { const g = new T.Group(); g.position.set(-14.5, 0, -3); scene.add(g); poser(g, tourne([[0, 2.9], [2, 2.9], [2.05, 3.05], [0, 3.1]]), BOIS); poser(g, new T.CylinderGeometry(.15, .15, 2.9, 12), NUIT, 0, 1.45); poser(g, new T.CylinderGeometry(1, 1.1, .15, 24), NUIT, 0, .1); poser(g, tourne([[0, 0], [.3, 0], [.4, .5], [.33, .5], [.26, .08], [0, .08]], 20), CREME, .4, 3.1, .3); }

  // ---- Les gens ----
  const PEAUX = ['#F3C6A5', '#8D5A3C', '#E0A77E', '#5F3B28', '#F6D3BA'];
  function personne(o) {
    const g = new T.Group(), corps = new T.Group(), peau = mat(o.peau, .5), haut = mat(o.haut, .55), bas = mat(o.bas, .6), cheveux = mat(o.cheveux, .6); g.add(corps);
    poser(corps, tourne([[0, 0], [.72, 0], [.86, .3], [.8, 1.3], [.56, 2], [.25, 2.25], [0, 2.3]], 28), haut, 0, 1.35, 0); poser(corps, new T.CylinderGeometry(.22, .24, .4, 14), peau, 0, 3.65, 0);
    const tete = new T.Group(); tete.position.y = 4.42; corps.add(tete); poser(tete, boule(.8), peau);
    for (const x of [-.27, .27]) { poser(tete, boule(.095, 12), NUIT, x, .06, .76); const j = poser(tete, boule(.13, 10), mat('#FF6B5A', .6), x * 1.75, -.17, .66); j.scale.z = .3; } poser(tete, new T.TorusGeometry(.19, .035, 8, 16, Math.PI), NUIT, 0, -.16, .76).rotation.z = Math.PI;
    if (o.coiffe === 'foulard') { const f = poser(tete, new T.SphereGeometry(.93, 28, 20, 0, 6.3, 0, 2.5), cheveux, 0, -.02, -.12); f.rotation.x = -.62; poser(corps, tourne([[.45, 0], [.95, -.5], [.8, .25], [.62, .55], [.4, .5]], 24), cheveux, 0, 3.5, 0); }
    else { const c = poser(tete, new T.SphereGeometry(.87, 28, 16, 0, 6.3, 0, 1.5), cheveux, 0, .04, -.05); c.rotation.x = -.5; if (o.coiffe === 'chignon') poser(tete, boule(.36), cheveux, 0, .95, -.35); if (o.coiffe === 'long') { const l = poser(tete, boule(.8), cheveux, 0, -.45, -.32); l.scale.set(1.05, 1.15, .7); } if (o.coiffe === 'boucles') for (let i = 0; i < 9; i++) poser(tete, boule(.32, 14), cheveux, Math.cos(i * .7) * .66, .52 + Math.sin(i * 2) * .14, Math.sin(i * .7) * .55 - .22); if (o.coiffe === 'casquette') { poser(tete, new T.SphereGeometry(.9, 28, 14, 0, 6.3, 0, 1.45), VIOLET, 0, .1, 0).rotation.x = -.12; const v = poser(tete, new T.CylinderGeometry(.62, .62, .1, 24), VIOLET, 0, .28, .62); v.scale.x = 1.1; } }
    if (o.tablier) { const t = poser(corps, tourne([[.9, .1], [.84, 1.3], [.64, 1.85]], 28), mat(o.tablier, .5, { side: T.DoubleSide }), 0, 1.35, 0); t.scale.set(1, 1, 1.03); const f = ATELIER.fidou(.3, '#FFC94D'); f.position.set(0, 2.5, .86); corps.add(f); }
    const membre = (geo, m, x, y) => { const p = new T.Group(); p.position.set(x, y, 0); g.add(p); return [p, geo, m]; };
    const bras = [-1, 1].map(c => { const [p] = membre(0, 0, c * .74, 3.15); corps.add(p); poser(p, new T.CapsuleGeometry(.2, .95, 6, 14), haut, 0, -.55, 0); poser(p, boule(.23, 14), peau, 0, -1.28, 0); p.rotation.z = c * .16; return p; });
    const jambes = [-1, 1].map(c => { const [p] = membre(0, 0, c * .36, 1.5); poser(p, new T.CapsuleGeometry(.26, .8, 6, 14), bas, 0, -.65, 0); const s = poser(p, boule(.32, 16), mat(o.pieds || '#fff', .4), 0, -1.28, .14); s.scale.set(.9, .65, 1.35); return p; });
    Object.assign(g.userData, { corps, tete, bras, jambes, pas: Math.random() * 6, taille: o.t || 1 }); g.scale.setScalar(o.t || 1); scene.add(g); return g;
  }
  const carteTex = c => peindre(300, 560, (x, l, h) => {
    x.fillStyle = '#14123A'; x.fillRect(0, 0, l, h); x.fillStyle = '#6D3BFF'; x.beginPath(); x.roundRect(18, 60, l - 36, 400, 26); x.fill(); x.fillStyle = '#fff'; x.font = '700 30px "Rethink Sans",sans-serif'; x.fillText(c.nom, 40, 112);
    for (let i = 0; i < 10; i++) { const a = 40 + (i % 3) * 77, b = 136 + (i / 3 | 0) * 77; if (i < c.n) { x.save(); x.translate(a, b); visageFidou(x, 68, i === 9 ? '#FFC94D' : '#19C6B4'); x.restore(); } else { x.strokeStyle = '#b99fff'; x.lineWidth = 4; x.setLineDash([9, 8]); x.beginPath(); x.arc(a + 34, b + 34, 31, 0, 7); x.stroke(); x.setLineDash([]); } } });
  const clients = [['Léa', 6, 'chignon', '#FFC94D', '#14123A', '#6b3a1e', 0, 1], ['Karim', 9, 'boucles', '#19C6B4', '#3b3470', '#1b1420', 1, 1.06], ['Inès', 3, 'foulard', '#FF9FB6', '#5A2BE6', '#5A2BE6', 2, .97], ['Moussa', 8, 'casquette', '#fff', '#0E8F82', '#1b1420', 3, 1.1], ['Jules', 5, 'court', '#5A2BE6', '#C9794A', '#D98B3F', 4, 1.02]].map(([nom, n, coiffe, haut, bas, cheveux, p, t], i) => {
    const g = personne({ peau: PEAUX[p], haut, bas, cheveux, coiffe, t }), u = g.userData; Object.assign(u, { nom, n, rang: i, etat: 'file' }); u.tex = carteTex(u);
    const tel = new T.Group(); poser(tel, pave(.86, 1.6, .12, .14), NUIT); const e = new T.Mesh(new T.PlaneGeometry(.78, 1.46), new T.MeshBasicMaterial({ map: u.tex })); e.position.z = .07; tel.add(e); tel.up.set(0, 0, 1); tel.lookAt(-1, .15, 0); tel.scale.setScalar(1.35); tel.position.set(-.1, -1.6, .55); u.bras[0].add(tel); u.tel = tel;
    const tasse = new T.Group(); poser(tasse, tourne([[0, 0], [.24, 0], [.34, .8], [0, .82]], 20), CREME); poser(tasse, new T.CylinderGeometry(.37, .37, .12, 20), VIOLET, 0, .84); tasse.position.set(0, -1.45, .3); tasse.rotation.x = Math.PI / 2; tasse.visible = false; u.bras[1].add(tasse); u.tasse = tasse;
    g.position.set(.2 - i * 3.1, 0, .4); return g; });
  const barista = personne({ peau: PEAUX[2], haut: '#FFF3E0', bas: '#14123A', cheveux: '#3a2018', coiffe: 'long', tablier: '#6D3BFF' }); barista.position.set(6.6, .5, .2); barista.rotation.y = -1.05;
  { const l = new T.Group(); poser(l, pave(.8, 1.5, .2, .14), NUIT); poser(l, pave(.62, .3, .1, .1), VERT, 0, .45, -.1); l.position.set(0, -1.4, .1); l.rotation.x = Math.PI / 2; barista.userData.bras[0].add(l); }
  // Le faisceau, le jeton qui surgit, l'onde
  const rayon = new T.Mesh(new T.ConeGeometry ? new T.ConeGeometry(.75, 2, 24, 1, true) : new T.CylinderGeometry(.08, .75, 2, 24, 1, true), new T.MeshBasicMaterial({ color: '#19F0D8', transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })); scene.add(rayon);
  const jeton = { vert: ATELIER.fidou(.95, '#19C6B4'), or: ATELIER.fidou(1.3, '#FFC94D') }; for (const k in jeton) { jeton[k].visible = false; scene.add(jeton[k]); }
  const onde = new T.Mesh(new T.TorusGeometry(1, .09, 10, 48), new T.MeshBasicMaterial({ color: '#fff', transparent: true })); onde.visible = false; scene.add(onde);

  const bulle = document.querySelector('#m-fidou .bulle'), pluie = []; let phase = 0, horloge = 0, presse = 0, vus = 0;
  const premier = () => clients.find(c => c.userData.etat === 'file' && c.userData.rang === 0);
  const dire = (a, b) => { bulle.innerHTML = `<b></b><span></span>`; bulle.children[0].textContent = a; bulle.children[1].textContent = b; };
  function scanner() {
    const c = premier(), u = c.userData; u.n = Math.min(10, u.n + 1); u.tex.userData.redessiner(); const plein = u.n === 10; dire(`Carte de ${u.nom}`, plein ? 'Dixième passage : café offert !' : `Tampon ajouté, ${u.n} sur 10.`);
    if (VOYAGE.actif === 2) jouer(plein ? 'bravo' : 'tampon');
    if (plein && !calme) for (let i = 0; i < 40; i++) { const f = ATELIER.fidou(.22 + Math.random() * .2, ['#19C6B4', '#FFC94D', '#6D3BFF', '#FF9FB6'][i % 4]); f.position.set(c.position.x + 1, 5.5, .6); scene.add(f); pluie.push({ f, v: new T.Vector3((Math.random() - .5) * 13, 6 + Math.random() * 9, (Math.random() - .3) * 8) }); }
    u.fete = plein ? 1.5 : 0; if (calme) avancer(c);
  }
  function avancer(c) { const u = c.userData; u.etat = 'sort'; u.route = [[1.2, 4.4], [9, 6.2], [24, 7]]; u.tasse.visible = true; clients.forEach(k => { if (k !== c && k.userData.etat === 'file') k.userData.rang--; }); if (calme) { ranger(c); clients.forEach(k => k.position.x = .2 - k.userData.rang * 3.1); } }
  function ranger(c) { const u = c.userData; u.etat = 'file'; u.rang = Math.max(-1, ...clients.filter(k => k !== c && k.userData.etat === 'file').map(k => k.userData.rang)) + 1; u.tasse.visible = false; if (u.n === 10) { u.n = 2 + (vus++ % 6); u.tex.userData.redessiner(); } c.position.set(-20, 0, .4); }
  document.getElementById('scanner').onclick = () => { if (calme) { scanner(); THEATRE.reveil(); } else presse = Math.min(3, presse + 1); };
  dire('Café Lumière', 'Café d’exemple. Les clients arrivent.');

  let W, H, portrait, cles = [], dx = 0, dy = 0; const v3 = new T.Vector3(), a3 = new T.Vector3(), b3 = new T.Vector3();
  function taille(w, h) {
    W = w; H = h; cam.aspect = w / h; portrait = w / h < .95; cam.fov = portrait ? 38 : 30; lampes.forEach(l => l.visible = !portrait); const d = portrait ? loin(cam, 13, 25) : loin(cam, 27, 16), e = portrait ? loin(cam, 7.4, 13) : loin(cam, 13, 8);
    cles = [{ s: 0, pos: [-14, 9, d + 9], oeil: [-3, 6, 0], dec: [0, 0], arret: 1 }, { s: 1.3, pos: [portrait ? 1 : -4.5, 7.4, d], oeil: [portrait ? 1 : -1.4, 5.6, 0], dec: [0, portrait ? .1 : .04], arret: 1 }, { s: 1.65, pos: [portrait ? 1 : -3, 7.4, d], oeil: [portrait ? 1 : -1, 5.6, 0], dec: [0, portrait ? .1 : .04], arret: 1 },
      { s: 2.45, pos: [portrait ? 1 : -1.5, 5.6, e], oeil: [portrait ? 2.4 : 2.6, 4, .3], dec: [0, portrait ? .02 : 0], arret: 1 }, { s: 3.4, pos: [1, 4.6, e * .7], oeil: [2.4, 3.9, 0], dec: [0, 0], arret: 1 }];
  }
  function marcher(c, x, z, v, dt) { const a = x - c.position.x, b = z - c.position.z, d = Math.hypot(a, b), u = c.userData; if (d < .06) { u.va = 0; return true; } const k = Math.min(d, v * dt); c.position.x += a / d * k; c.position.z += b / d * k; u.va = 1; u.cap = Math.atan2(a, b); return false; }
  function image(t, dt, s, oeil) {
    if (!calme) {
      const c = premier(); let pret = false;
      for (const k of clients) {
        const u = k.userData; u.va = 0;
        if (u.etat === 'file') { const la = marcher(k, .2 - u.rang * 3.1, .4, 5.2, dt); if (la) u.cap = 1.2; if (k === c) pret = la; }
        else if (marcher(k, ...u.route[0], 5.4, dt)) { u.route.shift(); if (!u.route.length) ranger(k); }
        k.rotation.y += Math.atan2(Math.sin(u.cap - k.rotation.y), Math.cos(u.cap - k.rotation.y)) * Math.min(1, dt * 8);
        u.pas += dt * (u.va ? 11 : 2); const m = u.va ? .62 : 0; u.jambes.forEach((j, i) => j.rotation.x += (Math.sin(u.pas + i * Math.PI) * m - j.rotation.x) * .3);
        u.fete = Math.max(0, (u.fete || 0) - dt); u.corps.position.y = u.va ? Math.abs(Math.sin(u.pas)) * .12 : Math.sin(u.pas) * .03; k.position.y = u.fete ? Math.abs(Math.sin(u.fete * 8)) * 1.1 : 0;
        const tend = k === c && pret && phase < 3; u.bras[0].rotation.x += ((tend ? -1.72 : u.va ? -.6 + Math.sin(u.pas) * .3 : -.95) - u.bras[0].rotation.x) * .14; u.bras[1].rotation.x += ((u.fete ? -2.9 : u.tasse.visible ? -1.1 : u.va ? -Math.sin(u.pas) * .5 : 0) - u.bras[1].rotation.x) * .14; u.tete.rotation.z = Math.sin(t * 1.1 + u.pas * .1) * .05;
      }
      // 0 attendre, 1 viser, 2 tampon, 3 au revoir
      if (pret || phase) horloge += dt; if (!pret && !phase) horloge = 0;
      if (phase === 0 && pret && horloge > (presse ? .25 : .9)) { phase = 1; horloge = 0; } else if (phase === 1 && horloge > .75) { phase = 2; horloge = 0; presse = Math.max(0, presse - 1); scanner(); } else if (phase === 2 && horloge > (presse ? .8 : 1.7)) { phase = 3; horloge = 0; avancer(c); } else if (phase === 3 && horloge > .2) { phase = 0; horloge = 0; }
      const b = barista.userData; b.pas += dt * 2; b.corps.position.y = Math.sin(b.pas) * .03; b.bras[0].rotation.x += ((phase === 1 || phase === 2 ? -1.45 : -.7) - b.bras[0].rotation.x) * .14; b.bras[1].rotation.x = -.25 + Math.sin(b.pas * .7) * .08;
      if (c) { c.userData.tel.getWorldPosition(b3); barista.userData.bras[0].localToWorld(a3.set(0, -1.6, 0)); rayon.position.copy(a3).lerp(b3, .5); rayon.scale.set(1, a3.distanceTo(b3) / 2, 1); rayon.quaternion.setFromUnitVectors(v3.set(0, 1, 0), a3.clone().sub(b3).normalize()); }
      rayon.material.opacity += ((phase === 1 ? .5 + .2 * Math.sin(t * 30) : 0) - rayon.material.opacity) * .25;
      const or = c?.userData.n === 10, j = or ? jeton.or : jeton.vert, autre = or ? jeton.vert : jeton.or; autre.visible = false; j.visible = onde.visible = phase === 2;
      if (phase === 2) { const k = Math.min(1, horloge / .45), r = 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2, fin = Math.max(0, 1 - Math.max(0, horloge - 1.3) / .4); j.position.set(b3.x + .3, b3.y + 1.2 + r * 1.3, b3.z + .5); j.scale.setScalar(Math.max(.01, r * fin)); j.rotation.set(0, (1 - k) * 9, -.14); onde.position.copy(j.position); onde.scale.setScalar(.5 + horloge * 5); onde.material.opacity = Math.max(0, 1 - horloge * 1.6); }
      for (let i = pluie.length; i--;) { const p = pluie[i]; p.v.y -= 17 * dt; p.f.position.addScaledVector(p.v, dt); p.f.rotation.z += dt * p.v.x; p.f.rotation.y += dt * 5; if (p.f.position.y < -1) { scene.remove(p.f); pluie.splice(i, 1); } }
      lampes.forEach((l, i) => l.rotation.z = Math.sin(t * .8 + i) * .025);
    } else clients.forEach(c => { c.rotation.y = 1.2; c.userData.bras[0].rotation.x = c.userData.rang ? -.95 : -1.72; });
    const am = 1 - Math.exp(-dt * 3); dx += (oeil.x - dx) * am; dy += (oeil.y - dy) * am; const P = lire(cles, s, 'pos'), O = lire(cles, s, 'oeil'), D = lire(cles, s, 'dec');
    cam.position.set(P[0] + dx * 1.7, P[1] + dy * .8, P[2]); cam.lookAt(v3.set(...O)); cam.setViewOffset(W, H, -D[0] * W, -D[1] * H, W, H);
  }
  MONDES.push({ scene, cam, taille, image, survol: () => 'pointer', clic: () => document.getElementById('scanner').click() });
}
