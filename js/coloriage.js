// Le coloriage de DoodleMe, posé sur le chevalet 3D. Zones fermées calculées une fois, remplissage par simple recherche.
{
  const { calme } = ATELIER, $ = s => document.querySelector(s);
  const teintes = [['Violet', '#7B5CF6'], ['Rose', '#FF6E9A'], ['Bleu', '#4DB6FF'], ['Jaune', '#FECE0E'], ['Vert', '#35C98B'], ['Orange', '#FF9142']], pots = $('.pots'), cles = Object.keys(IMAGES.art);
  const toile = document.createElement('canvas'), bas = document.createElement('canvas'), haut = document.createElement('canvas'), ct = toile.getContext('2d'), cb = bas.getContext('2d'), ch = haut.getContext('2d', { willReadFrequently: true });
  let choix = 0, dessin = 0, W, H, zones, listes, img, px, tour = 0;
  const api = window.COLORIAGE = { toile, version: 0, ratio: .716 };
  const rgba = h => (255 << 24 | parseInt(h.slice(5, 7), 16) << 16 | parseInt(h.slice(3, 5), 16) << 8 | parseInt(h.slice(1, 3), 16)) >>> 0;
  const montrer = () => { cb.putImageData(img, 0, 0); ct.fillStyle = '#fff'; ct.fillRect(0, 0, W, H); ct.drawImage(bas, 0, 0); ct.drawImage(haut, 0, 0); api.version++; window.THEATRE?.reveil(); };
  pots.innerHTML = teintes.map(([n, c], i) => `<button style="--c:${c}" aria-label="${n}" aria-pressed="${!i}"></button>`).join('');
  pots.onclick = e => { const i = [...pots.children].indexOf(e.target); if (i < 0) return; choix = i; [...pots.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); };
  function analyser(d) {
    const n = W * H, trait = new Uint8Array(n); for (let i = 0; i < n; i++) trait[i] = d[i * 4] < 150 ? 1 : 0;
    zones = new Int32Array(n); listes = [null]; const pile = new Int32Array(n);
    for (let s = 0; s < n; s++) {
      if (trait[s] || zones[s]) continue;
      const id = listes.length, l = []; let h = 1; pile[0] = s; zones[s] = id;
      const voir = q => { if (!trait[q] && !zones[q]) { zones[q] = id; pile[h++] = q; } };
      while (h) { const p = pile[--h], x = p % W; l.push(p); if (x) voir(p - 1); if (x < W - 1) voir(p + 1); if (p >= W) voir(p - W); if (p < n - W) voir(p + W); }
      listes.push(l);
    }
    // Les zones se prolongent sous les traits, pour éviter les liserés blancs.
    let bord = []; for (let i = 0; i < n; i++) if (zones[i]) bord.push(i);
    for (let k = 0; k < 4; k++) { const suite = []; for (const p of bord) for (const q of [p - 1, p + 1, p - W, p + W]) if (q >= 0 && q < n && !zones[q]) { zones[q] = zones[p]; listes[zones[p]].push(q); suite.push(q); } bord = suite; }
  }
  function remplir(p, couleur, direct) {
    const l = listes[zones[p]]; if (!l) return; const x0 = p % W, y0 = p / W | 0, c = rgba(couleur), t = tour;
    if (direct || calme) { for (const q of l) px[q] = c; montrer(); return; }
    const dist = l.map(q => [Math.hypot(q % W - x0, (q / W | 0) - y0) + Math.sin(q % W * .09) * 7 + Math.sin((q / W | 0) * .11) * 7, q]).sort((a, b) => a[0] - b[0]); let i = 0, r = 0;
    const pas = () => { if (t !== tour) return; r = r * 1.09 + 7; while (i < dist.length && dist[i][0] < r) px[dist[i++][1]] = c; montrer(); if (i < dist.length) requestAnimationFrame(pas); }; pas();
  }
  function charger(k) {
    const im = new Image(), t = ++tour; im.onload = () => {
      if (t !== tour) return; W = im.width; H = im.height; for (const c of [toile, bas, haut]) { c.width = W; c.height = H; } api.ratio = W / H;
      ch.drawImage(im, 0, 0); const d = ch.getImageData(0, 0, W, H); analyser(d.data);
      for (let i = 0; i < d.data.length; i += 4) { d.data[i + 3] = 255 - d.data[i]; d.data[i] = 36; d.data[i + 1] = 16; d.data[i + 2] = 61; }
      ch.putImageData(d, 0, 0); img = cb.createImageData(W, H); px = new Uint32Array(img.data.buffer);
      listes.map((l, i) => [l ? l.length : 0, i]).sort((a, b) => b[0] - a[0]).slice(1, 6).forEach(([, id], i) => remplir(listes[id][listes[id].length >> 1], teintes[[0, 3, 1, 2, 4][i]][1], true));
    }; im.src = IMAGES.art[cles[k]].src;
  }
  api.toucher = (u, v) => { if (!zones) return; const p = Math.min(H - 1, (1 - v) * H | 0) * W + Math.min(W - 1, u * W | 0); if (zones[p]) { remplir(p, teintes[choix][1]); jouer('ploc'); } };
  $('#autre').onclick = () => charger(dessin = (dessin + 1) % cles.length);
  charger(0);
}
