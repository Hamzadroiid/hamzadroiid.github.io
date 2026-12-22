// LE MONDE DE DOODLEME : un pays de papier, blanc et cerné à l'encre. Doudou s'y balade et la couleur pousse sur ses pas.
{
  const { T, calme, clair, pave, boule, tourne, contour, repere, tuyau, lire, loin, tracer, lisser } = ATELIER, CIEL = '#86D2FF';
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 200); scene.background = new T.Color(CIEL); scene.fog = new T.Fog(CIEL, 48, 105); scene.environment = clair; scene.environmentIntensity = .45;
  scene.add(new T.HemisphereLight('#fff', '#cfd6ff', 1.15)); const soleil = ATELIER.soleil(scene, { f: 1.55, e: 24 }); soleil.position.set(-12, 26, 18);
  const MAX = 44, zones = Array.from({ length: MAX }, () => ({ v: new T.Vector4(0, -99, 0, 0), r: 0 })), uZ = { value: zones.map(z => z.v) }; let nz = 0;
  function colorier(m) {
    m.onBeforeCompile = s => { s.uniforms.uZ = uZ;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vM;uniform vec4 uZ[${MAX}];float peint=0.;`).replace('#include <color_fragment>', `#include <color_fragment>
        {float px=length(fwidth(vM)),n=sin(vM.x*2.1)*sin(vM.z*1.9+vM.y)+.5*sin(vM.x*5.+vM.y*4.)*sin(vM.z*4.6);for(int i=0;i<${MAX};i++){float r=uZ[i].w;if(r<.01)continue;vec3 q=vM-uZ[i].xyz;q.y*=.55;peint=max(peint,1.-smoothstep(-px,px,length(q)-r*(1.+.13*n)));}
        diffuseColor.rgb=mix(vec3(.97),diffuseColor.rgb,peint);}`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(.95,roughnessFactor,peint);'); };
    m.customProgramCacheKey = () => 'papier'; return m;
  }
  const papier = (c, r = .4) => colorier(new T.MeshStandardMaterial({ color: c, roughness: r }));
  const mis = (g, geo, c, x, y, z, e = .06) => { const m = ATELIER.poser(g, geo, papier(c), x, y, z); if (e) m.add(contour(geo, e)); return m; };
  const groupe = (x, z, s = 1, ry = 0) => { const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); g.rotation.y = ry; scene.add(g); return g; };

  const sg = new T.CircleGeometry(120, 48); sg.rotateX(-Math.PI / 2); const sol = ATELIER.poser(scene, sg, papier('#8BE070', .9)); sol.castShadow = false;
  for (const [x, z, r, c] of [[-26, -26, 15, '#5CCB7A'], [-6, -36, 19, '#7ED957'], [20, -30, 16, '#4FC08D'], [40, -34, 20, '#7ED957'], [-44, -32, 18, '#8BE070']]) { const h = mis(scene, boule(r, 48), c, x, -r * .42, z, .1); h.castShadow = false; }
  // Arbres, fleurs, champignons, crayons géants, maison
  const arbre = (x, z, s, c) => { const g = groupe(x, z, s); mis(g, tourne([[0, 0], [.75, 0], [.5, .8], [.42, 2.6], [0, 2.7]], 20), '#A8683C', 0, 0, 0); mis(g, boule(1.7), c, 0, 3.9, 0); mis(g, boule(1.15), c, -1.3, 3.1, .3); mis(g, boule(1.2), c, 1.35, 3.2, .2); return g; };
  const arbres = [arbre(-24, -9, 1.2, '#35C98B'), arbre(-19, -4, .9, '#FF9142'), arbre(20, -14, 1.7, '#FF6E9A'), arbre(19, -8, 1.5, '#35C98B'), arbre(24, 0, 1.2, '#FECE0E')];
  const petale = boule(.34, 16); const fleurs = [[-7, 3, '#FF6E9A'], [-3.6, 5.5, '#FECE0E'], [-13, 4, '#7B5CF6'], [2.8, 6.4, '#FF6E9A'], [14.5, 4.6, '#7B5CF6'], [17.5, 2, '#FF9142'], [-9.5, 7, '#FF9142'], [5, -7, '#FECE0E'], [-5, -4, '#4DB6FF']].map(([x, z, c], i) => { const g = groupe(x, z, 1.05, i); mis(g, new T.CylinderGeometry(.09, .09, 1.6, 8), '#35C98B', 0, .8, 0, .045); const t = new T.Group(); t.position.y = 1.75; t.rotation.x = .5; g.add(t); for (let k = 0; k < 5; k++) mis(t, petale, c, Math.cos(k * 1.257) * .44, Math.sin(k * 1.257) * .44, 0, .045); mis(t, boule(.3, 16), c === '#FECE0E' ? '#FF9142' : '#FECE0E', 0, 0, .14, .045); return g; });
  for (const [x, z, s] of [[-2, -1.5, 1], [-1, -2.6, .65], [16.5, -3, 1.1]]) { const g = groupe(x, z, s); mis(g, tourne([[0, 0], [.42, 0], [.32, .5], [.36, 1.1], [0, 1.15]], 20), '#FFE6C9', 0, 0, 0); mis(g, tourne([[0, .9], [1.05, .95], [1.1, 1.15], [.75, 1.75], [0, 2.05]], 28), '#FF4F6D', 0, 0, 0); for (const [a, b, c] of [[0, 1.75, .72], [-.62, 1.4, .72], [.62, 1.35, .74]]) mis(g, boule(.17, 12), '#fff', a, b, c, 0); }
  [['#FF6E9A', -29, -9, 7.5, .1], ['#4DB6FF', -27.2, -10, 9, -.05], ['#FECE0E', 26.2, -11.6, 6.6, .06], ['#7B5CF6', 28, -11, 9, -.08], ['#35C98B', 29.9, -10.2, 7, .07]].forEach(([c, x, z, h, a]) => { const g = groupe(x, z); g.rotation.z = a; mis(g, new T.CylinderGeometry(.85, .85, h, 6), c, 0, h / 2, 0); mis(g, new T.CylinderGeometry(.2, .85, 1.6, 6), '#FFE6C9', 0, h + .8, 0); mis(g, new T.CylinderGeometry(.01, .2, .5, 6), c, 0, h + 1.85, 0, .04); });
  { const g = groupe(1.2, -9, 1.05, .3); mis(g, pave(5, 3.8, 4, .25), '#FFD9A8', 0, 1.9, 0); const f = new T.ExtrudeGeometry(tracer(new T.Shape(), [[-3.2, 0], [3.2, 0], [0, 2.9]], .3), { depth: 4.5, bevelThickness: .15, bevelSize: .15, bevelSegments: 3 }); f.translate(0, 3.7, -2.25); mis(g, lisser(f), '#FF4F6D', 0, 0, 0); mis(g, pave(1.2, 2.2, .3, .5), '#7B5CF6', 0, 1.15, 2, .05); for (const x of [-1.6, 1.6]) mis(g, pave(.95, .95, .25, .2), '#4DB6FF', x, 2.2, 2, .05); mis(g, pave(.8, 1.9, .8, .1), '#A8683C', 1.7, 6, -.6); }
  // Le noir est devenu arc-en-ciel
  const uA = { tete: { value: 9 }, temps: { value: 0 } }; ['#FF4F6D', '#FF9142', '#FECE0E', '#35C98B', '#4DB6FF', '#7B5CF6'].forEach((c, k) => { const R = 23 - k * 1.2, C = Array.from({ length: 81 }, (_, i) => { const a = Math.PI * (1 - i / 80); return new T.Vector3(22 + Math.cos(a) * R * 1.15, Math.sin(a) * R * .8 - 2, -24); }), [N, B] = repere(C); const m = tuyau(C, N, B, () => .68, i => i / 80 * 8 + k * .12, new T.MeshStandardMaterial({ color: c, roughness: .22 }), uA, 12); m.castShadow = false; m.material.fog = false; scene.add(m); });
  const nuages = [[-20, 17, -20, 1.3], [9, 21, -26, 1.7], [30, 15, -18, 1.2], [-38, 22, -30, 1.8]].map(([x, y, z, s]) => { const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); for (const [a, b, r] of [[0, 0, 1.6], [-1.8, -.4, 1.1], [1.8, -.3, 1.25], [.7, .7, 1.2]]) { const geo = boule(r); const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: '#fff', roughness: 1, fog: false })); m.position.set(a, b, 0); const e = contour(geo, .08); e.material.fog = false; e.position.set(a, b, -.6); g.add(m, e); } scene.add(g); return g; });
  // Le chevalet et sa vraie feuille à colorier
  const chevalet = groupe(9, -2, 1, -.12), tex = new T.CanvasTexture(COLORIAGE.toile); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const feuille = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tex, fog: false })), cadre = ATELIER.poser(chevalet, pave(6.2, 8.3, .3, .3), new T.MeshStandardMaterial({ color: '#fff', roughness: .8 }), 0, 5.6, 0); cadre.add(contour(cadre.geometry)); feuille.position.set(0, 5.6, .17); chevalet.add(feuille);
  for (const [x, a] of [[-2.1, .1], [2.1, -.1]]) { const p = mis(chevalet, new T.CylinderGeometry(.2, .2, 11, 10), '#C98A4B', x, 5.2, -.5); p.rotation.z = -a; } mis(chevalet, new T.CylinderGeometry(.2, .2, 10.5, 10), '#C98A4B', 0, 5, -2.2).rotation.x = .3; mis(chevalet, pave(7, .4, 1, .1), '#C98A4B', 0, 1.3, .2);

  const doudou = ATELIER.doudou(3.9); doudou.position.set(-6, 0, 2); scene.add(doudou);
  const ronde = [[-6, 2], [-11, 0], [-8, -4.5], [-1, -6], [3.6, -3.4], [3.4, 3], [13.5, 5.2], [15.5, -.5], [13, 4.4], [3.6, 3.6], [-3, 3], [-9, 5.4]]; let etape = 1, but = null, pas = 0, vitesse = 0, colorX = 99, colorZ = 99;
  function zone(x, y, z, r) { for (const k of zones) if (k.r >= r * .9 && Math.hypot(k.v.x - x, k.v.z - z) < r * .42 && Math.abs(k.v.y - y) < 2) return; const k = zones[nz++ % MAX]; k.v.set(x, y, z, calme ? r : .05); k.r = r; }
  document.getElementById('gomme').onclick = () => { zones.forEach(z => { z.r = 0; if (calme) z.v.w = 0; }); nz = 0; colorX = 99; THEATRE.reveil(); };

  const balles = [], gb = boule(1, 16), TEINTES = ['#7B5CF6', '#FF6E9A', '#4DB6FF', '#FECE0E', '#FF9142', '#35C98B'].map(c => new T.MeshStandardMaterial({ color: c, roughness: .2 }));
  const eclabousser = (p, n = 14) => { for (let i = 0; i < n && !calme; i++) { const m = new T.Mesh(gb, TEINTES[i % 6]); m.scale.setScalar(.1 + Math.random() * .2); m.position.copy(p); m.castShadow = true; scene.add(m); balles.push({ m, v: new T.Vector3((Math.random() - .5) * 10, 5 + Math.random() * 7, (Math.random() - .5) * 8) }); } };
  let W, H, portrait, cles = [], ver = -1, dx = 0, dy = 0; const v3 = new T.Vector3();
  function taille(w, h) {
    W = w; H = h; cam.aspect = w / h; portrait = w / h < .95; cam.fov = portrait ? 40 : 32; const d = portrait ? loin(cam, 15, 26) : loin(cam, 30, 17), e = portrait ? loin(cam, 8.6, 17) : loin(cam, 15, 11.8);
    cles = [{ s: 0, pos: [-10, 15, d + 14], oeil: [0, 9, -6], dec: [0, 0], arret: 1 }, { s: 1.3, pos: [portrait ? -3.5 : -3, 6.5 + d * .12, d], oeil: [portrait ? -3.5 : 1, 5.4, 0], dec: [0, portrait ? .13 : .1], arret: 1 }, { s: 1.65, pos: [portrait ? -3 : -2, 6.5 + d * .12, d], oeil: [portrait ? -3 : 1.5, 5.4, 0], dec: [0, portrait ? .13 : .1], arret: 1 },
      { s: 2.45, pos: [portrait ? 8.4 : 7, 6.2, -2 + e], oeil: [portrait ? 9 : 8, 5, -2], dec: [0, portrait ? .02 : -.03], arret: 1 }, { s: 3.4, pos: [8, 7, e * .72], oeil: [9, 5.4, -2], dec: [0, 0], arret: 1 }];
  }
  function image(t, dt, s, oeil) {
    if (ver !== COLORIAGE.version) { const r = COLORIAGE.ratio, l = Math.min(5.6, 7.7 * r); if (tex.image.width !== tex.userData.w) { tex.dispose(); tex.userData.w = tex.image.width; } ver = COLORIAGE.version; tex.needsUpdate = true; feuille.scale.set(l, l / r, 1); }
    // Doudou : il suit sa ronde, ou court là où on clique
    const [bx, bz] = but || ronde[etape], x = bx - doudou.position.x, z = bz - doudou.position.z, d = Math.hypot(x, z);
    if (!calme) { vitesse += ((d > .3 ? (but ? 7.5 : 3.4) : 0) - vitesse) * Math.min(1, dt * 6); if (d > .3) { doudou.position.x += x / d * Math.min(d, vitesse * dt); doudou.position.z += z / d * Math.min(d, vitesse * dt); } else if (but) { but = null; eclabousser(v3.copy(doudou.position).setY(2), 10); } else etape = (etape + 1) % ronde.length; }
    pas += dt * (2 + vitesse * 1.5); const saut = Math.abs(Math.sin(pas)); doudou.position.y = calme ? 0 : saut * (.12 + vitesse * .11); doudou.rotation.set(0, Math.atan2(cam.position.x - doudou.position.x, cam.position.z - doudou.position.z) * .8, calme ? 0 : Math.sin(pas) * .06 - x / (d || 1) * vitesse * .012); doudou.scale.y = 1 + (saut - .5) * .05;
    if (Math.hypot(doudou.position.x - colorX, doudou.position.z - colorZ) > 2.2 || calme) { colorX = doudou.position.x; colorZ = doudou.position.z; zone(colorX, 1, colorZ, 4.6); }
    for (const k of zones) if (!calme) k.v.w += (k.r - k.v.w) * Math.min(1, dt * 3.2);
    for (let i = balles.length; i--;) { const b = balles[i]; b.v.y -= 22 * dt; b.m.position.addScaledVector(b.v, dt); if (b.m.position.y < 0) { scene.remove(b.m); balles.splice(i, 1); } }
    uA.tete.value = calme ? 9 : Math.max(0, (s - .55) * 13); uA.temps.value = 0;
    arbres.forEach((a, i) => a.rotation.z = Math.sin(t * 1.1 + i * 2) * .025); fleurs.forEach((f, i) => f.rotation.z = Math.sin(t * 1.7 + i) * .09); nuages.forEach((n, i) => n.position.x += dt * .35 * (1 + i * .2) - (n.position.x > 50 ? 100 : 0));
    const am = 1 - Math.exp(-dt * 3); dx += (oeil.x - dx) * am; dy += (oeil.y - dy) * am; const P = lire(cles, s, 'pos'), O = lire(cles, s, 'oeil'), D = lire(cles, s, 'dec');
    cam.position.set(P[0] + dx * 1.8, P[1] + dy * .9, P[2]); cam.lookAt(v3.set(...O)); cam.setViewOffset(W, H, -D[0] * W, -D[1] * H, W, H);
  }
  [[-6, 2, 5], [9, 1, 5], [1, -7, 6]].forEach(([x, z, r]) => zone(x, 1, z, r));
  const viser = ray => ray.intersectObjects([feuille, cadre, sol, ...scene.children.filter(o => o.isGroup)], true).find(h => h.object.material.side !== T.BackSide);
  MONDES.push({ scene, cam, taille, image, survol: ray => viser(ray) ? 'pointer' : '',
    clic(ray) { const h = viser(ray); if (!h) return; if (h.object === feuille) { COLORIAGE.toucher(h.uv.x, h.uv.y); return; } eclabousser(h.point); jouer('ploc'); zone(h.point.x, Math.min(h.point.y, 6), h.point.z, 4.4); const x = h.point.x, z = h.point.z; if (z > -16 && z < 12 && Math.abs(x) < 26) but = [x, z + (h.object === sol ? 0 : 2)]; } });
}
