// LE MONDE DE HAMZA : blanc clinique, noir chromé. Une matière vivante dévore les lettres,
// puis file d'un savoir-faire à l'autre jusqu'au décollage.
{
  const { T, calme, ENCRE, toile, studio, lisser, tracer, pave, boule, tourne, contour, repere, tuyau, lire, loin } = ATELIER;
  const { ETAPES, VISITE } = VOYAGE, FOND = '#EFF0F3';
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 260);
  scene.background = new T.Color(FOND); scene.fog = new T.Fog(FOND, 40, 90); scene.environment = studio;
  scene.add(new T.HemisphereLight('#fff', '#aeb2c0', 2.1)); const soleil = ATELIER.soleil(scene, { f: 1.7 });

  // La matière : des boules qui fusionnent entre elles, avec du relief et des coulures
  const MAX = 52, FIXES = 40, taches = Array.from({ length: MAX }, () => ({ v: new T.Vector4(0, -99, 0, 0), r: 0, vie: 0 }));
  const uS = { value: taches.map(t => t.v) }, uTemps = { value: 0 }, uTete = { value: 0 };
  function devorer(mat, decalage) {
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, { uS, uTemps, uO: { value: decalage } });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;uniform vec3 uO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=position+uO;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vR;uniform vec4 uS[${MAX}];uniform float uTemps;float noir=0.,haut=0.;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        {float d=9.,px=length(fwidth(vR))*.8;
        float n=sin(vR.x*3.7)*sin(vR.y*3.1+1.)*sin(vR.z*3.3)+.5*sin(vR.x*8.+uTemps*.6)*sin(vR.y*7.+vR.z*7.-uTemps*.4);
        float coule=smoothstep(.2,.95,sin(vR.x*8.3+sin(vR.x*2.9)*2.)*.5+.5);
        for(int i=0;i<${MAX};i++){float r=uS[i].w;if(r<.01)continue;vec3 q=vR-uS[i].xyz;if(q.y<0.)q.y*=mix(1.,.36,coule);float e=length(q)-r*(1.+.17*n);if(e>1.)continue;
          float h=clamp(.5+.5*(d-e)/.45,0.,1.);d=mix(d,e,h)-.45*h*(1.-h);}
        noir=1.-smoothstep(-px,px,d);haut=smoothstep(0.,.5,-d)*.2+noir*.035*sin(vR.x*4.+uTemps)*sin(vR.y*5.-uTemps*1.3+vR.z*3.);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.205,.23),noir);}`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.07,noir);')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,1.,noir);')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(haut)*r1+dFdy(haut)*r2));}`);
    };
    return mat;
  }
  const blancMat = dec => devorer(new T.MeshStandardMaterial({ color: '#fff', roughness: .8 }), dec), chrome = () => new T.MeshStandardMaterial({ color: '#7d808a', roughness: .07, metalness: 1 });

  const LETTRES = {
      H: [3, [[0, 0], [1.05, 0], [1.05, 1.55], [1.95, 1.55], [1.95, 0], [3, 0], [3, 4.2], [1.95, 4.2], [1.95, 2.6], [1.05, 2.6], [1.05, 4.2], [0, 4.2]]],
      A: [3.4, [[0, 0], [1.08, 0], [1.3, .85], [2.1, .85], [2.32, 0], [3.4, 0], [2.3, 4.2], [1.1, 4.2]], [[1.13, 1.6], [1.7, 3.5], [2.27, 1.6]]],
      M: [3.9, [[0, 0], [1.05, 0], [1.05, 2.1], [1.95, .75], [2.85, 2.1], [2.85, 0], [3.9, 0], [3.9, 4.2], [2.95, 4.2], [1.95, 2.55], [.95, 4.2], [0, 4.2]]],
      Z: [3, [[0, 0], [3, 0], [3, 1.05], [1.5, 1.05], [3, 3.3], [3, 4.2], [.1, 4.2], [.1, 3.15], [1.45, 3.15], [0, .95]]]
    };
  const lettres = [...'HAMZA'].map(l => {
    const [w, pts, trou] = LETTRES[l], s = tracer(new T.Shape(), pts, .24); if (trou) s.holes.push(tracer(new T.Shape(), trou, .1));
    const g = new T.ExtrudeGeometry(s, { depth: .75, bevelThickness: .3, bevelSize: .15, bevelSegments: 7, curveSegments: 6 }); g.translate(-w / 2, .22, -.375);
    const geo = lisser(g), dec = new T.Vector3(), m = new T.Mesh(geo, blancMat(dec)); m.castShadow = m.receiveShadow = true;
    const o = new T.Group(); o.add(m, contour(geo, .05, '#08080b')); scene.add(o); o.userData = { w, dec, lettre: 1, rx: 0, rz: 0, vx: 0, vz: 0, s: 0, vs: 0 }; m.userData.o = o; return o;
  });
  const sg = new T.PlaneGeometry(600, 700); sg.rotateX(-Math.PI / 2); sg.translate(0, 0, -150);
  const sol = new T.Mesh(sg, new T.MeshBasicMaterial({ color: FOND })), ombre = new T.Mesh(sg, new T.ShadowMaterial({ color: '#12121c', opacity: .3 })); ombre.position.y = .012; ombre.receiveShadow = true; scene.add(sol, ombre);

  // En bas de page, les trois mascottes ouvrent leur monde
  const noms = [...document.querySelectorAll('.perso')], persos = [ATELIER.doudou(2.9), ATELIER.fidou(1.25, '#6D3BFF', 1), ATELIER.lanterne(1)].map((m, i) => { const g = new T.Group(); if (i === 1) { m.position.y = 1.37; m.rotation.z = .14; } g.add(m); g.userData = { i, saut: 0, v: 0 }; g.visible = false; scene.add(g); return g; });

  // ---- Les savoir-faire, en objets géants ----
  const bouts = []; // tout ce qui se laisse dévorer en dehors des lettres
  const blanc = (geo, x, y, z, parent, e = .06) => {
    const dec = new T.Vector3(), m = new T.Mesh(geo, blancMat(dec)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true;
    m.add(contour(geo, e * .85, '#08080b')); m.userData = { dec, base: m.position.clone() }; parent.add(m); bouts.push(m); return m;
  };
    const LIEUX = [[4, -52], [-6, -96], [6, -140], [-4, -184], [2, -226]].map(([x, z]) => new T.Vector3(x, 0, z));
    const stations = LIEUX.map(c => { const g = new T.Group(); g.position.copy(c); scene.add(g); return g; });
    const eclate = []; // pièces qui s'écartent quand on arrive
    { // 1. Téléphone, interface en couches
      const g = stations[0]; g.rotation.y = -.42;
      blanc(pave(4.9, 9.4, .8, .8), 0, 5, 0, g); blanc(pave(4.3, 8.8, .12, .6), 0, 5, .46, g, .035);
      for (const [w, h, x, y, z, r] of [[1.3, .3, 0, 9, 1, .14], [3.7, 2.3, 0, 7.4, 2.2, .35], [1.75, 1.5, -.98, 5.3, 1.6, .3], [1.75, 1.5, .98, 5.3, 2.8, .3], [3.7, .75, 0, 3.95, 1.3, .25], [3.7, .75, 0, 3, 2, .25], [3.9, .95, 0, 1.5, 1.4, .42]]) eclate.push([blanc(pave(w, h, .26, r), x, y, .7, g, .045), .7, z, 0]);
      eclate.push([blanc(boule(.62), 0, 1.65, .9, g, .05), .9, 2.4, 0]);
    }
    const barres = [];
    let anneau;
    { // 2. Tableau de bord
      const g = stations[1]; g.rotation.y = .36;
      blanc(pave(11, 7.6, .6, .5), 0, 4.5, 0, g); eclate.push([blanc(pave(10.6, .9, .3, .3), 0, 7.75, .5, g, .045), .45, 1, 1]);
      [0, 1, 2].forEach(i => eclate.push([blanc(boule(.2), -4.8 + i * .6, 7.75, .8, g, .04), .75, 1.4, 1]));
      eclate.push([blanc(pave(2.2, 5.6, .26, .3), -4.1, 4.2, .5, g, .045), .45, 1.2, 1]);
      [0, 1, 2, 3].forEach(i => eclate.push([blanc(pave(1.6, .5, .22, .2), -4.1, 6.3 - i * .85, .8, g, .035), .75, 1.7, 1]));
      [1.4, 2.2, 1.8, 3, 3.7].forEach((h, i) => { const m = blanc(pave(.72, h, .72, .2), -2 + i * 1.02, 1.6 + h / 2, 1, g, .05); m.userData.h = h; barres.push(m); });
      anneau = blanc(lisser(new T.TorusGeometry(.95, .36, 18, 44)), 4.1, 5.6, 1.3, g); eclate.push([blanc(pave(2.1, 1.5, .26, .3), 4.1, 2.5, .5, g, .045), .45, 2, 1]);
    }
    const voyants = [];
    { // 3. Serveurs et base de données
      const g = stations[2]; g.rotation.y = -.5;
      [0, 1, 2, 3].forEach(i => { const y = 1.15 + i * 2.05, m = blanc(pave(5.4, 1.6, 4, .3), -2, y, 0, g); [0, 1, 2].forEach(k => { const v = new T.Mesh(boule(.19), new T.MeshStandardMaterial({ color: (i + k) % 3 ? '#fff' : '#ff2b3d', roughness: .2 })); v.position.set(-1.9 + k * .62, 0, 2.1); m.add(v); voyants.push(v); }); m.add(new T.Mesh(pave(1.7, .16, .1, .07), new T.MeshBasicMaterial({ color: '#08080b' })).translateX(1.4).translateZ(2.02)); m.userData.flotte = i; });
      const disque = tourne([[0, 0], [1.8, 0], [1.98, .08], [2.05, .25], [2.05, 1.35], [1.98, 1.52], [1.8, 1.6], [0, 1.6]]);
      [0, 1, 2].forEach(i => { const m = blanc(disque, 4, .35 + i * 1.95, .6, g); m.userData.flotte = i + 1.5; });
    }
    const cerveau = new T.Group();
    { // 4. Constellation : l'IA
      const g = stations[3]; cerveau.position.y = 5.2; g.add(cerveau); blanc(boule(1.7), 0, 0, 0, cerveau);
      const pts = Array.from({ length: 24 }, (_, i) => { const y = 1 - (i + .5) / 12, r = Math.sqrt(1 - y * y), a = i * 2.39996; return new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(3.9 + (i % 3) * .3); });
      const encre = new T.MeshBasicMaterial({ color: '#08080b' }), tige = new T.CylinderGeometry(.045, .045, 1, 6), haut = new T.Vector3(0, 1, 0);
      const lier = (a, b) => { const m = new T.Mesh(tige, encre), d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, .5); m.scale.y = d.length(); m.quaternion.setFromUnitVectors(haut, d.normalize()); cerveau.add(m); };
      pts.forEach((p, i) => { blanc(boule(.3 + (i % 4) * .1), p.x, p.y, p.z, cerveau, .05); pts.map((q, k) => [p.distanceTo(q), k]).sort((a, b) => a[0] - b[0]).slice(1, 4).forEach(([, k]) => k > i && lier(p, pts[k])); if (i % 3 === 0) lier(p, new T.Vector3()); });
    }
    const fusee = new T.Group();
    { // 5. Fusée
      stations[4].add(fusee);
      blanc(tourne([[0, 0], [.7, 0], [.9, .1], ...Array.from({ length: 24 }, (_, i) => { const u = i / 23; return [Math.max(0, .95 + .78 * Math.sin(u * 2.1) - 1.63 * u ** 5), .2 + u * 7.5]; })]), 0, 1, 0, fusee, .07);
      const aile = new T.ExtrudeGeometry(tracer(new T.Shape(), [[1.1, 1.2], [1.6, 3.4], [3, 1.7], [3.1, -.2]], .3), { depth: .2, bevelThickness: .1, bevelSize: .1, bevelSegments: 4 }); aile.translate(0, 0, -.1); const ga = lisser(aile);
      [0, 1, 2].forEach(i => { blanc(ga, 0, .8, 0, fusee).rotation.y = i * Math.PI * 2 / 3 + .35; });
      const h = new T.Mesh(new T.TorusGeometry(.62, .14, 14, 36), new T.MeshStandardMaterial({ color: '#9a9da6', roughness: .06, metalness: 1 })), v = new T.Mesh(boule(.6), new T.MeshStandardMaterial({ color: '#43454c', roughness: .04, metalness: 1 })); h.position.set(0, 5.2, 1.6); v.position.set(0, 5.2, 1.42); v.scale.z = .4; h.rotation.x = v.rotation.x = -.14; fusee.add(h, v);
    }


  // ---- La rivière noire : sept brins inégaux, et des filaments qui s'accrochent aux lettres ----
  let W = 1, H = 1, portrait, brins = [], courbe, NB = 1, iHero = 0, iStation = [], iSol = 0, cles = [];
  const SEG = 22, v3 = new T.Vector3(), base = new T.Vector3(), regard = new T.Vector3(), u = { tete: uTete, temps: uTemps };
  function creuser() {
    brins.forEach(b => { scene.remove(b); b.geometry.dispose(); }); brins = [];
      const nom = portrait
        ? [[-13, 6, -9], [-7.5, 9.5, -3], [-3, 11, -2], [2.5, 10.4, -2], [6.6, 6, -1.6], [6.4, 1, 1.5], [2.5, .6, 3.6], [-2.6, .6, 4], [-6.6, .8, 1.5], [-8, 1.5, -6], [-3, 1, -16]]
        : [[-20, 2, -9], [-11, 5.2, -3], [-5.5, 6.1, -1.9], [-.6, 5.5, -1.9], [3.6, 2.6, -2.1], [8.4, .9, -1.5], [10, .7, 1.9], [5.6, .6, 4.1], [0, .6, 4.5], [-5.6, .6, 4.2], [-10.4, .8, 1.6], [-11, 1.4, -6], [-4, 1, -18]];
      const pts = [...nom]; iHero = pts.length - 3.4; iStation = [];
      LIEUX.forEach((c, i) => {
        const s = i % 2 ? 1 : -1, a = p => pts.push([c.x + p[0] * s, p[1], c.z + p[2]]);
        if (i < 4) { [[6, .7, 13], [7.5, .7, 4], [4, .7, -4], [-3, 4.5, -5], [-7.4, 7.5, -1.5], [-6.6, 2, 4], [-1, .6, 5.6], [5, .6, 4.5]].forEach(a); iStation.push(pts.length - 1); a([9, 1, -6]); a([5, 1.2, -17]); }
        else { [[7, .7, 12], [7, .7, 3], [2, .6, -5], [-5.5, .6, -2], [-4.5, .6, 4.5], [0, .7, 3.6], [.15, 1, .6]].forEach(a); iStation.push(pts.length - 1); iSol = pts.length - 1; [[0, 6, 0], [0, 14, 0], [0, 24, 0], [0, 36, 0], [0, 50, 0], [0, 66, 0]].forEach(a); }
      });
      courbe = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'centripetal'); NB = pts.length - 1;
    const n = NB * SEG, C = Array.from({ length: n + 1 }, (_, i) => courbe.getPoint(i / n)), [N, B] = repere(C), t = portrait ? .8 : 1;
    for (const [r, dist, tours, ph] of [[.62, .14, .6, 0], [.5, .42, .8, 2], [.42, .5, .8, 4.1], [.2, .85, 1.3, 1], [.11, 1.05, -1.1, 3], [.07, 1.2, 1.6, 5]]) {
      const cc = C.map((c, i) => { const a = ph + i / SEG * tours, d = dist * t * (1 + .35 * Math.sin(i / SEG * 1.7 + ph)); return c.clone().addScaledVector(N[i], Math.cos(a) * d).addScaledVector(B[i], Math.sin(a) * d); });
      const m = tuyau(cc, N, B, i => r * t * (1 + .24 * Math.sin(i / SEG * 2.3 + ph) + .14 * Math.sin(i / SEG * 5.7 + ph * 2)), i => i / SEG + ph * .05, chrome(), u, r > .3 ? 18 : 10); scene.add(m); brins.push(m);
    }
    // Filaments collants : épais aux deux bouts, fins au milieu
    const accroche = x => { let m = C[0], e = 1e9; for (let i = 0; i < SEG * 6; i++) { const d = Math.abs(C[i].x - x) + (C[i].z > -1 ? 50 : 0); if (d < e) { e = d; m = C[i]; } } return m.clone(); };
    lettres.forEach((l, k) => { for (let j = 0; j < 5; j++) {
      const p = l.position, w = l.userData.w, x = p.x + (j / 4 - .5) * w * .95, haut = j % 2 === 0, a = new T.Vector3(x, p.y + (haut ? 4 - (j % 3) * .5 : .5 + j * .3), haut ? -.1 : .7), q = haut ? accroche(x + Math.sin(k * 3 + j) * 1.5) : new T.Vector3(x + Math.sin(k + j * 2) * 1.8, .3, 3.9);
      if (!haut && portrait && k < 3) continue;
      const m = a.clone().lerp(q, .5); m.y += haut ? -.35 : -.5; m.x += Math.sin(j * 5 + k) * .4;
      const cc = Array.from({ length: 41 }, (_, i) => { const s = i / 40; return a.clone().multiplyScalar((1 - s) ** 2).addScaledVector(m, 2 * s * (1 - s)).addScaledVector(q, s * s); }), [nn, bb] = repere(cc);
      const f = tuyau(cc, nn, bb, i => { const s = Math.abs(i / 40 - .5) * 2; return (.028 + .17 * s ** 4) * Math.sqrt(Math.max(0, 1 - s ** 14)); }, i => 6 + k * .3 + (1 - i / 40) * 2, chrome(), u, 10); f.userData.filament = 1; scene.add(f); brins.push(f);
    } });
  }
  function taille(w, h) {
    W = w; H = h; cam.aspect = W / H; portrait = W / H < .95;
    (portrait ? [[0, 1, 2], [3, 4]] : [[0, 1, 2, 3, 4]]).forEach((rg, k) => { const tot = rg.reduce((s, i) => s + lettres[i].userData.w + .28, -.28); let x = -tot / 2 + (portrait && k ? -1.9 : 0); for (const i of rg) { const o = lettres[i], l = o.userData.w; o.position.set(x + l / 2, portrait && !k ? 4.62 : 0, 0); o.userData.dec.copy(o.position); x += l + .28; } });
    const pl = portrait ? [[3.7, .1], [-3.6, 3.4], [.6, 3.5]] : [[-4.75, 2.9], [.35, 3], [7.3, 2.7]]; persos.forEach((p, i) => { p.position.set(pl[i][0], 0, pl[i][1]); p.scale.setScalar(portrait ? (i ? .95 : 1.25) : [.84, .8, .85][i]); });
    cam.fov = portrait ? 38 : 30; const d0 = portrait ? loin(cam, 13.4, 19.5) : loin(cam, 22.6, 11.6); regard.set(0, portrait ? 1.9 : .8, 0); base.set(0, regard.y + d0 * .24, d0 * .97);
    creuser();
    const A = lettres[1].position, ox = A.x, oy = A.y + 2.42, d = portrait ? loin(cam, 13.5, 25.5) : loin(cam, 22, 12.4), b = { pos: base.toArray(), oeil: regard.toArray(), dec: [0, 0], u: [iHero], arret: 1 };
    cles = [{ s: 0, ...b }, { s: .14, ...b }, { s: .74, pos: [ox, oy, 5], oeil: [ox, oy, -4], dec: [0, 0], u: [iHero + 1.4] }, { s: .92, pos: [ox, oy, -1.6], oeil: [ox * .7, oy, -16], dec: [0, 0], u: [iHero + 2.6] }];
    LIEUX.forEach((c, i) => { for (const e of [-.2, .2]) cles.push({ s: ETAPES[i] + e, pos: [c.x + (i % 2 ? -1 : 1) * (e < 0 ? -2.5 : 2.5), 5.6 + d * .1, c.z + d], oeil: [c.x, i === 3 ? 4.9 : 4.4, c.z], dec: portrait ? [0, -.2] : [(i % 2 ? -1 : 1) * .22, 0], u: [iStation[i] - (e < 0 ? 1.2 : 0)], arret: 1 }); });
    const c = LIEUX[4]; cles.push({ s: VISITE + .75, pos: [c.x + 1, 46, c.z + d * .9], oeil: [c.x, 53, c.z], dec: [0, 0], u: [NB], arret: 1 });
    scene.updateMatrixWorld(true); bouts.forEach(m => m.getWorldPosition(m.userData.dec));
  }
  const salves = [[1, 2, 4, 7, 9], [0, 2, 5, 3, 12, 10, 14], [0, 2, 1, 4, 5, 6], [0, 6, 12, 18, 9, 0, 20], [0, 1, 2, 0]], fait = [];
  const parStation = stations.map(g => bouts.filter(m => { let o = m; while (o && o !== g) o = o.parent; return o; }));

  // ---- Éclaboussures ----
  let suivant = 0, trait = FIXES;
  function tacher(p, r, fugace) {
    let t; if (fugace) { t = taches[trait]; trait = trait + 1 < MAX ? trait + 1 : FIXES; }
    else if (suivant < FIXES) t = taches[suivant++]; else { for (let i = 0; i < FIXES - 1; i++) { taches[i].v.copy(taches[i + 1].v); taches[i].r = taches[i + 1].r; } t = taches[FIXES - 1]; }
    t.v.set(p.x, p.y, p.z, calme ? r : .02); t.r = r; t.vie = fugace ? 2.8 : 0;
  }
  const billes = [], gouttes = [], gb = boule(1, 20), mb = chrome(), bille = r => { const m = new T.Mesh(gb, mb); m.scale.setScalar(r); m.castShadow = true; scene.add(m); return m; };
  const repos = (p, o) => o ? o.worldToLocal(p.clone()).add(o.userData.dec) : p;
  function lancer(but, o, rayon, delai = 0, clic) {
    if (calme) return tacher(repos(but, o), rayon);
    const m = bille(.3); m.visible = !delai; billes.push({ m, de: new T.Vector3(cam.position.x + (but.x - cam.position.x) * .4 + (Math.random() - .5) * 6, cam.position.y - 6, but.z + (cam.position.z - but.z) * .7), but: but.clone(), o, rayon, t: -delai, clic });
  }
  function eclater(b) {
    tacher(repos(b.but, b.o), b.rayon); if (b.clic) jouer('ploc');
    if (b.o?.userData.lettre) { const e = b.o.userData; e.vx -= 2.2; e.vz += (b.o.position.x - b.but.x) * 1.4; e.vs -= 2.4; }
    for (let i = 0; i < 10; i++) { const m = bille(.05 + Math.random() * .13); m.position.copy(b.but); gouttes.push({ m, v: new T.Vector3((Math.random() - .5) * 8, 2 + Math.random() * 6, 1 + Math.random() * 5) }); }
  }
  document.getElementById('blanc').onclick = () => { suivant = 0; taches.forEach(t => { t.r = 0; if (calme) t.v.w = 0; }); THEATRE.reveil(); };

  let naissance = 0, decalX = 0, decalY = 0, pied = false; const derniere = new T.Vector3(99, 0, 0);
  const proprio = h => h.object.userData.o || (h.object.userData.dec ? h.object : null);
  function image(t, dt, y, oeil, bas) {
    pied = bas; if (bas) y = 0; const tps = calme ? 0 : t;
    for (const s of taches) { if (s.vie > 0 && (s.vie -= dt) <= 0) s.r = 0; if (!calme) s.v.w += (s.r - s.v.w) * (s.r ? .16 : .07); }
    for (const o of lettres) { const e = o.userData; e.vx += (-e.rx * 130 - e.vx * 7) * dt; e.vz += (-e.rz * 130 - e.vz * 7) * dt; e.vs += (-e.s * 190 - e.vs * 9) * dt; e.rx += e.vx * dt; e.rz += e.vz * dt * .4; e.s += e.vs * dt; o.rotation.set(e.rx, 0, e.rz); o.scale.set(1 - e.s * .5, 1 + e.s, 1 - e.s * .5); }
    for (const p of persos) { const e = p.userData; if (e.v || e.saut) { e.saut += e.v * dt; e.v -= 26 * dt; if (e.saut <= 0) e.saut = e.v = 0; } p.position.y = e.saut; p.rotation.z = Math.sin(tps * 1.1 + e.i * 2) * .035; }
    for (let i = billes.length; i--;) { const b = billes[i]; b.t += dt; if (b.t < 0) continue; b.m.visible = true; const k = Math.min(1, b.t / .42); b.m.position.lerpVectors(b.de, b.but, k); b.m.position.y += Math.sin(k * Math.PI) * 2.2; if (k === 1) { eclater(b); scene.remove(b.m); billes.splice(i, 1); } }
    for (let i = gouttes.length; i--;) { const g = gouttes[i]; g.v.y -= 22 * dt; g.m.position.addScaledVector(g.v, dt); if (g.m.position.y < 0) { scene.remove(g.m); gouttes.splice(i, 1); } }
    naissance = calme ? 1 : Math.min(1, naissance + dt / 2.6);
    let tete = bas ? 5.2 : lire(cles, y, 'u')[0]; const vol = Math.max(0, tete - iSol); if (naissance < 1) tete *= 1 - (1 - naissance) ** 3;
    uTete.value = tete; uTemps.value = tps; const i0 = Math.max(0, Math.floor((tete - 24) * SEG)), i1 = Math.min(NB * SEG, Math.ceil(tete * SEG) + 1);
    for (const b of brins) if (b.userData.filament) b.visible = y < 1.2 && !bas; else b.geometry.setDrawRange(i0 * b.userData.pas, (i1 - i0) * b.userData.pas);
    const P = lire(cles, y, 'pos'), O = lire(cles, y, 'oeil'), D = lire(cles, y, 'dec');
    lettres.forEach(o => o.visible = y < 1.5); persos.forEach(o => o.visible = bas);
    stations.forEach((g, i) => { g.visible = !bas && Math.abs(y - ETAPES[i]) < .95; if (!g.visible || fait[i] || y < ETAPES[i] - .3) return; fait[i] = 1; g.updateMatrixWorld(true); salves[i].forEach((m, k) => { const o = parStation[i][m]; if (o) lancer(o.getWorldPosition(new T.Vector3()).add(v3.set((k % 2 - .5) * 1.2, (k % 3 - 1) * .8 + (i === 4 ? 3 : 0), [.5, .8, 2, 1.4, 1.4][i])), o, (i === 3 ? 1.9 : 1.3) + (k % 3) * .3, k * .12); }); });
      const ouvert = i => { const e = Math.min(1, Math.max(0, 1 - Math.abs(y - ETAPES[i]) / .75)); return e * e * (3 - 2 * e); };
      const e0 = ouvert(0), e1 = ouvert(1);
      eclate.forEach(([m, a, b, i], k) => { m.position.z = a + (b - a) * (i ? e1 : e0) + Math.sin(tps * 1.3 + k) * .07; });
      barres.forEach((m, i) => { const e = Math.max(.08, Math.min(1, e1 * 1.7 - i * .14)) * (1 + Math.sin(tps * 1.6 + i) * .05); m.scale.y = e; m.position.y = 1.6 + m.userData.h * e / 2; });
      anneau.rotation.set(Math.sin(tps * .7) * .5, tps * .8, 0);
      for (const m of parStation[2]) if (m.userData.flotte !== undefined) m.position.y = m.userData.base.y + Math.sin(tps * 1.2 + m.userData.flotte * 1.1) * .12;
      voyants.forEach((v, i) => v.scale.setScalar(.75 + .45 * Math.max(0, Math.sin(tps * 5 + i * 2.1))));
      cerveau.rotation.y = tps * .22; cerveau.position.y = 5.2 + Math.sin(tps * .9) * .2;
      if (vol > 0) { courbe.getPoint(Math.min(1, tete / NB), v3); fusee.position.y = Math.max(0, v3.y - .9); } else fusee.position.y = 0;
    fusee.position.x = vol > 0 && vol < 5 ? Math.sin(tps * 40) * .04 : 0; fusee.rotation.y = vol * .35;
    const libre = Math.min(1, Math.max(0, 1 - y / .55) + Math.min(1, Math.max(0, (y - 1) / .5))), am = calme ? 1 : 1 - Math.exp(-dt * 3.5); decalX += (oeil.x - decalX) * am; decalY += (oeil.y - decalY) * am;
    cam.position.set(P[0] + decalX * 2.4 * libre, P[1] + decalY * 1.1 * libre, P[2]); v3.set(...O); cam.lookAt(v3);
    if (D[0] || D[1]) cam.setViewOffset(W, H, -D[0] * W, -D[1] * H, W, H); else cam.clearViewOffset();
    const dist = cam.position.distanceTo(v3); scene.fog.near = Math.max(24, dist * 1.2); scene.fog.far = portrait ? Math.max(50, dist * 1.75) : Math.max(62, dist * 2.3);
    soleil.position.set(O[0] - 7, O[1] + 14, O[2] + 11); soleil.target.position.set(O[0], O[1] - 1, O[2]);
    if (bas) persos.forEach((p, i) => { v3.set(p.position.x, -.1, p.position.z + .5).project(cam); noms[i].style.transform = `translate(${((v3.x + 1) / 2 * W).toFixed(1)}px,${((1 - v3.y) / 2 * H + 4).toFixed(1)}px) translateX(-50%)`; });
  }
  const viser = ray => ray.intersectObjects([...lettres, sol, ...stations.filter(g => g.visible), ...(pied ? persos : [])], true).find(h => h.object.material.side !== T.BackSide);
  const groupe = h => { let o = h.object; while (o && !persos.includes(o)) o = o.parent; return o; };
  MONDES.push({ scene, cam, taille, image,
    clic(ray) { const h = viser(ray); if (!h) return; const p = groupe(h); if (p) return noms[p.userData.i].click(); if (h.object === sol) h.point.y = .1; lancer(h.point, proprio(h), 1 + Math.random() * .5, 0, 1); },
    survol(ray) { const h = viser(ray); if (!h) return ''; const p = groupe(h); if (p) { if (!p.userData.saut) p.userData.v = 5; return 'pointer'; } if (!calme && h.object !== sol && h.point.distanceTo(derniere) > .4) { derniere.copy(h.point); tacher(repos(h.point, proprio(h)), .3 + Math.random() * .16, 1); } return 'crosshair'; },
    depart() { scene.updateMatrixWorld(true); [[0, -.7, 4.1, 1.3], [0, 1, 1.9, .9], [1, 0, 4.2, 1.05], [1, 1.2, .8, .9], [2, -1.4, 3.9, 1.35], [2, 1.4, .8, .8], [3, .8, 4.1, 1.05], [4, .2, 3.9, 1.35], [4, -1.2, .7, .8]].forEach(([l, x, y, r], i) => { const o = lettres[l]; lancer(new T.Vector3(o.position.x + x, o.position.y + y, .7), o, r, .3 + i * .13); }); }
  });
}
