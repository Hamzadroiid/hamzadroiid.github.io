// Boîte à outils commune aux quatre mondes : moteur, formes, matières, personnages.
{
  const T = THREE, calme = matchMedia('(prefers-reduced-motion: reduce)').matches, ENCRE = '#14123A';
  const toile = document.querySelector('#scene canvas'), rendu = new T.WebGLRenderer({ canvas: toile, antialias: true, powerPreference: 'high-performance' });
  rendu.shadowMap.enabled = true; rendu.shadowMap.type = T.PCFSoftShadowMap;
  const pmrem = new T.PMREMGenerator(rendu), clair = pmrem.fromScene(new T.RoomEnvironment(), .04).texture;
  // Studio photo : noir, avec de longues bandes blanches. C'est lui qui fait le chrome.
  const studio = (() => {
    const s = new T.Scene(), m = v => new T.MeshBasicMaterial({ color: new T.Color(v, v, v * 1.06), side: T.DoubleSide });
    s.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), m(.05)));
    for (const [x, y, z, w, h, v] of [[0, 14, 2, 22, 3, 9], [-14, 4, 6, 2, 16, 7], [14, 3, 4, 3, 14, 5], [4, 6, 15, 14, 1.2, 6], [-6, -8, 12, 16, 3, 1.4], [0, 3, -15, 20, 5, 3]]) { const p = new T.Mesh(new T.PlaneGeometry(w, h), m(v)); p.position.set(x, y, z); p.lookAt(0, 0, 0); s.add(p); }
    return pmrem.fromScene(s, .015).texture;
  })();

  const lisser = g => { g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = T.mergeVertices(g, .002); g.computeVertexNormals(); return g; };
  function tracer(forme, pts, r) {
    const n = pts.length, v = pts.map(p => new T.Vector2(...p));
    v.forEach((p, i) => { const a = v[(i + n - 1) % n].clone().sub(p), b = v[(i + 1) % n].clone().sub(p), k = Math.min(r, a.length() * .45, b.length() * .45); a.setLength(k).add(p); b.setLength(k).add(p); i ? forme.lineTo(a.x, a.y) : forme.moveTo(a.x, a.y); forme.quadraticCurveTo(p.x, p.y, b.x, b.y); });
    forme.closePath(); return forme;
  }
  const pave = (w, h, d, r = .3) => { const b = Math.min(.12, d * .35), s = tracer(new T.Shape(), [[-w / 2 + b, -h / 2 + b], [w / 2 - b, -h / 2 + b], [w / 2 - b, h / 2 - b], [-w / 2 + b, h / 2 - b]], r), g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 6 }); g.translate(0, 0, -d / 2 + b); return lisser(g); };
  const boule = (r, n = 28) => new T.SphereGeometry(r, n, n * .7 | 0);
  const tourne = (pts, n = 40) => lisser(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n));
  // Contour à l'encre : la même forme, gonflée et retournée
  const contour = (geo, e = .06, c = ENCRE) => { const m = new T.MeshBasicMaterial({ color: c, side: T.BackSide }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=position+normalize(normal)*${e.toFixed(3)};`); }; m.customProgramCacheKey = () => 'encre' + e; return new T.Mesh(geo, m); };

  // Repère transporté le long d'une ligne de points, sans torsion brusque
  function repere(C) {
    const n = C.length - 1, N = [], B = [];
    for (let i = 0; i <= n; i++) { const t = C[Math.min(n, i + 1)].clone().sub(C[Math.max(0, i - 1)]).normalize(), k = N[i - 1]?.clone() || (Math.abs(t.y) > .9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0)); k.addScaledVector(t, -k.dot(t)).normalize(); N.push(k); B.push(t.cross(k)); }
    return [N, B];
  }
  // Tuyau vivant : il pousse (tete) et palpite (temps)
  function tuyau(C, N, B, rayon, uDe, mat, u, K = 10) {
    const pos = [], nor = [], aN = [], aU = [], idx = [], n = C.length - 1;
    for (let i = 0; i <= n; i++) for (let k = 0; k <= K; k++) {
      const q = k / K * Math.PI * 2, x = Math.cos(q), y = Math.sin(q), r = rayon(i); pos.push(C[i].x, C[i].y, C[i].z); aU.push(uDe(i));
      for (const c of ['x', 'y', 'z']) { const d = N[i][c] * x + B[i][c] * y; nor.push(d); aN.push(d * r); }
      if (i < n && k < K) { const p = i * (K + 1) + k; idx.push(p, p + 1, p + K + 1, p + 1, p + K + 2, p + K + 1); }
    }
    const g = new T.BufferGeometry(); g.setIndex(idx); for (const [nom, a, t] of [['position', pos, 3], ['normal', nor, 3], ['aN', aN, 3], ['aU', aU, 1]]) g.setAttribute(nom, new T.Float32BufferAttribute(a, t));
    const couler = s => { s.uniforms.uTete = u.tete; s.uniforms.uTemps = u.temps; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aN;attribute float aU;uniform float uTete,uTemps;').replace('#include <begin_vertex>', 'float gr=sqrt(clamp((uTete-aU)*4.,0.,1.));vec3 transformed=position+aN*gr*(1.+.22*sin(aU*5.-uTemps*3.)+.12*sin(aU*13.+uTemps*2.));'); };
    const prof = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }); mat.onBeforeCompile = prof.onBeforeCompile = couler; mat.side = T.DoubleSide;
    const m = new T.Mesh(g, mat); m.customDepthMaterial = prof; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.pas = K * 6; return m;
  }

  // Trajet de caméra : interpolation d'Hermite, arrêt en douceur aux clés « arret »
  const lire = (cles, s, champ) => {
    let i = 0; while (i < cles.length - 2 && s > cles[i + 1].s) i++;
    const a = cles[i], b = cles[i + 1], L = b.s - a.s, t = Math.min(1, Math.max(0, (s - a.s) / L)), t2 = t * t, t3 = t2 * t;
    const pente = (k, j) => cles[k].arret || !k || k === cles.length - 1 ? 0 : (cles[k + 1][champ][j] - cles[k - 1][champ][j]) / (cles[k + 1].s - cles[k - 1].s);
    return a[champ].map((x, j) => (2 * t3 - 3 * t2 + 1) * x + (t3 - 2 * t2 + t) * L * pente(i, j) + (3 * t2 - 2 * t3) * b[champ][j] + (t3 - t2) * L * pente(i + 1, j));
  };
  const loin = (cam, w, h) => { const th = Math.tan(cam.fov * Math.PI / 360); return Math.max(w / 2 / (th * cam.aspect), h / 2 / th); };
  function soleil(scene, o = {}) {
    const l = new T.DirectionalLight(o.c || '#fff', o.f || 1.8); l.position.set(-7, 15, 11); l.castShadow = true; l.shadow.mapSize.set(2048, 2048);
    const e = o.e || 14; Object.assign(l.shadow.camera, { left: -e, right: e, top: e, bottom: -e * .8, near: 1, far: 60 }); l.shadow.radius = 5; l.shadow.bias = -.0006; l.shadow.normalBias = .04; scene.add(l, l.target); return l;
  }
  const image = (l, h, dessin) => { const c = document.createElement('canvas'); c.width = l; c.height = h; const x = c.getContext('2d'); dessin(x, l, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { x, redessiner: () => { x.clearRect(0, 0, l, h); dessin(x, l, h); t.needsUpdate = true; } }; return t; };
  const mat = (c, r = .45, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, ...o });
  const poser = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };

  // Doudou : l'image officielle, jamais redessinée
  let texDoudou; function doudou(h) {
    texDoudou ??= new T.TextureLoader().load(IMAGES.doudou, () => window.THEATRE?.reveil()); texDoudou.colorSpace = T.SRGBColorSpace; texDoudou.anisotropy = 8;
    const g = new T.PlaneGeometry(h * .95, h); g.translate(0, h / 2, 0); const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: texDoudou, alphaTest: .5, side: T.DoubleSide, fog: false })); m.castShadow = true; return m;
  }
  // Fidou : la mascotte officielle, en jeton
  function visageFidou(x, l, fond) {
    x.save(); x.scale(l / 120, l / 120); if (fond) { x.fillStyle = fond; x.beginPath(); x.arc(60, 60, 60, 0, 7); x.fill(); }
    const el = (a, b, rx, ry, c, op = 1) => { x.globalAlpha = op; x.fillStyle = c; x.beginPath(); x.ellipse(a, b, rx, ry, 0, 0, 7); x.fill(); x.globalAlpha = 1; };
    x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 2.5; x.setLineDash([5, 6]); x.beginPath(); x.arc(60, 60, 50, 0, 7); x.stroke(); x.setLineDash([]);
    el(44, 54, 9, 11, '#fff'); el(76, 54, 9, 11, '#fff'); el(46, 56, 5, 5, ENCRE); el(78, 56, 5, 5, ENCRE); el(34, 72, 7, 4, '#FF6B5A', .7); el(86, 72, 7, 4, '#FF6B5A', .7);
    x.strokeStyle = ENCRE; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(48, 76); x.quadraticCurveTo(60, 88, 72, 76); x.stroke(); x.restore();
  }
  const jetons = {};
  function fidou(r, c = '#6D3BFF', trait) {
    const t = jetons[c] ??= image(512, 512, (x, l) => visageFidou(x, l, c)), cote = mat(c, .3), face = mat('#fff', .3, { map: t }), o = new T.Group();
    const m = new T.Mesh(new T.CylinderGeometry(r, r, r * .36, 48), [cote, face, cote]); m.rotation.set(Math.PI / 2, Math.PI / 2, 0); m.castShadow = true; o.add(m);
    if (trait) { const e = new T.Mesh(new T.CylinderGeometry(r * 1.05, r * 1.05, r * .46, 48), new T.MeshBasicMaterial({ color: ENCRE, side: T.BackSide })); e.rotation.x = Math.PI / 2; o.add(e); }
    return o;
  }
  // Lanterne de MYNOUR. o.verre est la matière à allumer.
  function lanterne(trait) {
    const or = mat('#E3BE68', .28, { metalness: .6 }), verre = new T.MeshBasicMaterial({ color: '#FFEFB8' }), o = new T.Group(); or.side = verre.side = T.DoubleSide;
    const tour = (pts, m) => poser(o, new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), 8), m);
    tour([[0, 0], [.42, 0], [.5, .22], [.62, .3], [.62, .42], [0, .42]], or); tour([[.5, .42], [.8, 1.15], [.52, 1.85]], verre).castShadow = false; tour([[.6, 1.85], [.72, 1.92], [.6, 2.02], [.52, 2.28], [.24, 2.52], [.08, 2.66], [0, 2.68]], or);
    for (let i = 0; i < 8; i++) for (const [y, a] of [[.785, .42], [1.5, -.39]]) { const p = new T.Group(), b = poser(p, new T.CylinderGeometry(.045, .045, .79, 6), or, .655, y, 0); b.rotation.z = -a; p.rotation.y = i * Math.PI / 4; o.add(p); }
    poser(o, new T.TorusGeometry(.2, .05, 8, 24), or, 0, 2.86);
    if (trait) o.add(new T.Mesh(new T.LatheGeometry([[0, -.05], [.5, -.05], [.6, .25], [.7, .3], [.6, .45], [.88, 1.15], [.66, 1.8], [.8, 1.92], [.66, 2.08], [.58, 2.34], [.26, 2.6], [0, 2.75]].map(p => new T.Vector2(...p)), 8), new T.MeshBasicMaterial({ color: ENCRE, side: T.BackSide })));
    o.verre = verre; return o;
  }
  window.ATELIER = { T, calme, ENCRE, toile, rendu, clair, studio, lisser, tracer, pave, boule, tourne, contour, repere, tuyau, lire, loin, soleil, image, mat, poser, doudou, fidou, visageFidou, lanterne };
  window.MONDES = [];
}
