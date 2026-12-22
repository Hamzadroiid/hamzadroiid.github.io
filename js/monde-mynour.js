// LE MONDE DE MYNOUR : une cour de palais, la nuit. On traverse les arches une lanterne à la main ; le sol reflète le ciel.
{
  const { T, calme, clair, mat, poser, boule, repere, tuyau, lire, loin, image: peindre } = ATELIER, NUIT = '#06140F';
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .1, 400); scene.background = new T.Color(NUIT); scene.fog = new T.Fog('#0a2a22', 30, 150); scene.environment = clair; scene.environmentIntensity = .05;
  scene.add(new T.HemisphereLight('#7fb8c9', '#0a1f18', .5));
  // Ciel en dégradé, étoiles, lune
  const ciel = new T.Mesh(new T.SphereGeometry(300, 32, 24), new T.MeshBasicMaterial({ side: T.BackSide, fog: false, map: peindre(8, 512, (x, l, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#020a12'); g.addColorStop(.3, '#04202a'); g.addColorStop(.47, '#0f5147'); g.addColorStop(.5, '#2c7a5f'); g.addColorStop(.53, '#0b2a22'); g.addColorStop(1, '#041009'); x.fillStyle = g; x.fillRect(0, 0, l, h); }) })); scene.add(ciel);
  const halo = peindre(128, 128, (x, l) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,240,205,.55)'); g.addColorStop(.5, 'rgba(255,205,120,.14)'); g.addColorStop(1, 'rgba(255,190,90,0)'); x.fillStyle = g; x.fillRect(0, 0, l, l); });
  const nuee = (n, placer, taille, c, o = 1) => { const p = []; for (let i = 0; i < n; i++) p.push(...placer(i)); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const m = new T.Points(g, new T.PointsMaterial({ map: halo, size: taille, color: c, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, fog: false })); m.frustumCulled = false; scene.add(m); return m; };
  const al = i => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
  const etoiles = [0, 1, 2].map(k => nuee(420, i => { const a = al(i + k * 999) * 6.283, h = al(i * 3 + 7 + k * 99) ** 1.3 * 1.35 + .03, R = 280; return [Math.cos(a) * Math.cos(h) * R, Math.sin(h) * R, Math.sin(a) * Math.cos(h) * R]; }, [2.6, 3.8, 6][k], ['#cfe6ff', '#fff3d6', '#ffffff'][k]));
  const FIN = -92, lune = new T.Mesh(boule(11, 48), new T.MeshBasicMaterial({ fog: false, color: '#fff', map: peindre(512, 256, (x, l, h) => { x.fillStyle = '#FFF3D2'; x.fillRect(0, 0, l, h); for (let i = 0; i < 46; i++) { x.fillStyle = `rgba(206,184,132,${.12 + al(i) * .22})`; x.beginPath(); x.ellipse(al(i * 2 + 1) * l, al(i * 5 + 2) * h, 8 + al(i * 7) * 34, 6 + al(i * 7) * 22, 0, 0, 7); x.fill(); } }) })); lune.position.set(26, 62, -250); scene.add(lune);
  const lueur = (s, x, y, z, o, c = '#fff') => { const m = new T.Sprite(new T.SpriteMaterial({ map: halo, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, fog: false, color: c })); m.scale.setScalar(s); m.position.set(x, y, z); return m; }; scene.add(lueur(95, 26, 62, -249, .55));
  const clairLune = new T.DirectionalLight('#bcd9ff', .9); clairLune.position.set(20, 45, -60); scene.add(clairLune); const face = new T.DirectionalLight('#9fd3c4', .35); face.position.set(-8, 14, 30); scene.add(face);

  // Le treillis d'étoiles à huit branches, gravé et doré
  const etoile = (x, cx, cy, R) => { x.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + Math.PI / 8, r = i % 2 ? R : R * .765; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); };
  const motif = (fond, trait, fin) => { const t = peindre(256, 256, (x, l) => { x.fillStyle = fond; x.fillRect(0, 0, l, l); x.strokeStyle = trait; x.lineJoin = 'round'; for (const [a, b, R] of [[128, 128, 92], [0, 0, 46], [256, 0, 46], [0, 256, 46], [256, 256, 46]]) { x.lineWidth = 9; etoile(x, a, b, R); x.stroke(); x.lineWidth = 3.5; etoile(x, a, b, R * .72); x.stroke(); } x.lineWidth = 7; x.beginPath(); for (const [a, b, c, d] of [[128, 0, 128, 36], [128, 220, 128, 256], [0, 128, 36, 128], [220, 128, 256, 128]]) { x.moveTo(a, b); x.lineTo(c, d); } x.stroke(); if (fin) { x.fillStyle = trait; etoile(x, 128, 128, 26); x.fill(); } }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(.24, .24); return t; };
  const mur = new T.MeshStandardMaterial({ map: motif('#124538', '#c9a458', 1), bumpMap: motif('#777', '#fff'), bumpScale: 5, roughnessMap: motif('#bbb', '#444'), roughness: .8, metalness: .15 }), uni = mat('#174b3c', .7), or = mat('#E9C678', .22, { metalness: .85 });
  // Une arche : un mur percé d'un arc persan, bordé d'or
  const arc = (l, h, c) => { const p = [], b = (a, q, r, s) => { for (let i = 0; i <= 18; i++) { const t = i / 18, u = 1 - t; p.push(new T.Vector2(u ** 3 * a[0] + 3 * u * u * t * q[0] + 3 * u * t * t * r[0] + t ** 3 * s[0], u ** 3 * a[1] + 3 * u * u * t * q[1] + 3 * u * t * t * r[1] + t ** 3 * s[1])); } }; p.push(new T.Vector2(-l, 0)); b([-l, h - c], [-l, h - c * .5], [-l * .4, h - c * .12], [0, h]); b([0, h], [l * .4, h - c * .12], [l, h - c * .5], [l, h - c]); p.push(new T.Vector2(l, 0)); return p; };
  const arches = [6, -20, -46, -72, FIN].map((z, i) => {
    const l = 7, h = 15.5, v = p => new T.Vector2(...p), s = new T.Shape([v([-46, 0]), ...arc(l, h, 8.5), v([46, 0]), v([46, 34]), v([-46, 34])]);
    const g = new T.ExtrudeGeometry(s, { depth: 2.2, bevelEnabled: false }), m = new T.Mesh(g, [mur, uni]); m.position.set(0, 0, z - 1.1); scene.add(m);
    for (const [k, e] of [[.05, .17], [.95, .08]]) for (const cote of [1.16, -1.16]) { const C = arc(l + k, h + k * 1.2, 8.5).map(p => new T.Vector3(p.x, p.y, z + cote)), [N, B] = repere(C); const o = tuyau(C, N, B, () => e, () => -9, or.clone(), { tete: { value: 9 }, temps: { value: 0 } }, 8); o.castShadow = false; scene.add(o); }
    return m;
  });
  for (const z of [-7, -33, -59, -82]) for (const x of [-16, 16]) { poser(scene, new T.CylinderGeometry(.75, .85, 17, 20), uni, x, 8.5, z); poser(scene, new T.CylinderGeometry(1.3, .8, 1.4, 20), or, x, 17, z); poser(scene, new T.CylinderGeometry(1, 1.2, .8, 20), or, x, .4, z); }
  // Sol miroir
  const eau = new T.Reflector(new T.PlaneGeometry(400, 500), { textureWidth: 1024, textureHeight: 1024, color: '#5f8f80', clipBias: .003, multisample: 4 }); eau.rotation.x = -Math.PI / 2; eau.position.z = -110; scene.add(eau);
  const dalle = motif('#0a241c', '#4d7a63'); dalle.repeat.set(66, 82); const voile = new T.Mesh(new T.PlaneGeometry(400, 500), new T.MeshBasicMaterial({ map: dalle, transparent: true, opacity: .34, depthWrite: false })); voile.rotation.x = -Math.PI / 2; voile.position.set(0, .02, -110); scene.add(voile);

  // Les sept lanternes de la semaine, et celle qu'on porte
  const chaine = new T.CylinderGeometry(.03, .03, 1, 6);
  const pendre = (x, y, z, s) => { const g = new T.Group(), l = ATELIER.lanterne(); g.position.set(x, y + 12, z); l.scale.setScalar(s); l.position.y = -12; const c = new T.Mesh(chaine, or); c.scale.y = 12 - 3 * s; c.position.y = -c.scale.y / 2; const h = lueur(s * 8, 0, -12 + 1.1 * s, 0, 0, '#ffd48a'); g.add(l, c, h); scene.add(g); return { g, l, h, feu: 0, but: 0, froid: new T.Color('#16352b'), chaud: new T.Color('#FFE9AE') }; };
  const lanternes = [[-4.2, 8.6, -7, 1.1], [4.4, 7.2, -14, 1.2], [-4.6, 6.6, -31, 1.25], [4.2, 9, -38, 1.1], [-4.4, 8.4, -57, 1.2], [4.6, 7, -62, 1.25], [-4.7, 8.2, -82, 1.1]].map(p => pendre(...p)); [0, 1, 2].forEach(i => lanternes[i].but = 1);
  const feux = [0, 1, 2].map(() => { const l = new T.PointLight('#FFB84F', 0, 46, 1.5); scene.add(l); return l; });
  const main = ATELIER.lanterne(), mainH = lueur(6, 0, 1.1, 0, .75, '#ffd48a'), mainF = new T.PointLight('#FFC163', 240, 48, 1.6); main.add(mainH); main.scale.setScalar(.62); scene.add(main, mainF);
  const poussiere = nuee(160, i => [(al(i) - .5) * 26, al(i * 3) * 14 + .5, 10 - al(i * 7) * 105], .32, '#ffd890', .8);
  // Quand tout est allumé : une envolée de lumières
  const envol = nuee(420, i => [(al(i * 2 + 5) - .5) * 150, 0, FIN - 12 - al(i * 9 + 1) * 130], 5.5, '#ffc56b', 0), depart = Array.from({ length: 420 }, (_, i) => -al(i * 13) * 34); let fete = 0;

  const etat = document.querySelector('#m-mynour .etat'), bouton = document.getElementById('allumer');
  const compter = () => { const n = lanternes.filter(l => l.but).length; etat.textContent = n === 7 ? 'Sept lanternes allumées. Regarde le ciel.' : `${n} lanterne${n > 1 ? 's' : ''} allumée${n > 1 ? 's' : ''} sur 7`; bouton.textContent = n === 7 ? 'Tout éteindre' : 'Allumer une lanterne'; fete = n === 7 ? Math.max(fete, .001) : 0; window.THEATRE?.reveil(); };
  bouton.onclick = () => { const l = lanternes.filter(l => !l.but).sort((a, b) => Math.abs(a.g.position.z - cam.position.z + 22) - Math.abs(b.g.position.z - cam.position.z + 22))[0]; if (l) l.but = 1; else lanternes.forEach(l => l.but = 0); jouer('lumiere'); compter(); }; compter();

  let W, H, portrait, cles = [], dx = 0, dy = 0; const v3 = new T.Vector3(), dir = new T.Vector3();
  function taille(w, h) { W = w; H = h; cam.aspect = w / h; portrait = w / h < .95; cam.fov = portrait ? 56 : 36; const d = portrait ? 24 : 27;
    cles = [{ s: 0, pos: [0, 5, 6 + d + 16], oeil: [0, 8, -20], dec: [0, 0], arret: 1 }, { s: 1.2, pos: [portrait ? 0 : -3, 5, 6 + d], oeil: [portrait ? 0 : -1, 7.6, -20], dec: portrait ? [0, .14] : [.17, 0], arret: 1 }, { s: 1.5, pos: [portrait ? 0 : -2, 5, 6 + d - 2], oeil: [0, 7.6, -20], dec: portrait ? [0, .14] : [.17, 0], arret: 1 }, { s: 2.05, pos: [0, 5.2, -26], oeil: [0, 8, -90], dec: [0, 0] }, { s: 2.6, pos: [0, 5.6, FIN + (portrait ? 21 : 24)], oeil: [0, 10.5, FIN - 30], dec: [0, 0], arret: 1 }, { s: 3.4, pos: [0, 6, FIN + 15], oeil: [0, 14, FIN - 30], dec: [0, 0], arret: 1 }]; }
  function image(t, dt, s, oeil) {
    const am = calme ? 1 : 1 - Math.exp(-dt * 2.6); dx += (oeil.x - dx) * am; dy += (oeil.y - dy) * am; const P = lire(cles, s, 'pos'), O = lire(cles, s, 'oeil'), D = lire(cles, s, 'dec');
    cam.position.set(P[0] + dx * .9, P[1] + dy * .5, P[2]); cam.lookAt(v3.set(...O)); cam.setViewOffset(W, H, -D[0] * W, -D[1] * H, W, H); cam.updateMatrixWorld();
    // La lanterne portée suit la souris
    v3.set(calme ? .5 : dx * .72, calme ? -.4 : dy * .55 - .12, .5).unproject(cam); dir.copy(v3).sub(cam.position).normalize(); main.position.copy(cam.position).addScaledVector(dir, 9); main.position.y = Math.max(.6, main.position.y - 1); main.rotation.z = (oeil.x - dx) * .5 + Math.sin(t * 1.3) * .04; mainF.position.copy(main.position).y += .7; mainF.position.z -= 1; mainF.intensity = 210 + 22 * Math.sin(t * 9) * Math.sin(t * 3.7); const vu = 1 - Math.min(1, Math.max(0, (s - 2.05) / .35)); main.visible = vu > .02; main.scale.setScalar(.62 * Math.max(.01, vu)); mainH.material.opacity = .75 * vu;
    lanternes.forEach((l, i) => { l.feu += (l.but - l.feu) * (calme ? 1 : Math.min(1, dt * 2.6)); l.l.verre.color.copy(l.froid).lerp(l.chaud, l.feu); l.h.material.opacity = l.feu * (.62 + .06 * Math.sin(t * 7 + i * 3)); l.g.rotation.z = Math.sin(t * .8 + i * 1.7) * .035; });
    const pres = [...lanternes].sort((a, b) => Math.abs(a.g.position.z - cam.position.z + 16) - Math.abs(b.g.position.z - cam.position.z + 16)); feux.forEach((f, i) => { const l = pres[i]; f.position.set(l.g.position.x, l.g.position.y - 11, l.g.position.z + .4); f.intensity = 260 * l.feu; });
    etoiles.forEach((e, i) => e.material.opacity = .75 + .25 * Math.sin(t * (.9 + i * .5) + i * 2)); poussiere.position.y = Math.sin(t * .3) * .6; poussiere.position.x = Math.sin(t * .17);
    if (fete) { fete += dt; const p = envol.geometry.attributes.position; for (let i = 0; i < 420; i++) { const y = (calme ? 40 : fete * (3.2 + al(i) * 3)) + depart[i]; p.array[i * 3 + 1] = y < 0 ? -5 : y % 95; } p.needsUpdate = true; } envol.material.opacity += ((fete ? .95 : 0) - envol.material.opacity) * (calme ? 1 : .03); envol.visible = envol.material.opacity > .01;
  }
  MONDES.push({ scene, cam, taille, image, survol: () => 'pointer', clic: () => bouton.click() });
}
