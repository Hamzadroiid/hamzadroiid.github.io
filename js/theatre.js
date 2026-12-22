// Le théâtre : un seul moteur affiche le monde courant, et mélange deux mondes à travers un liquide pendant les passages.
{
  const { T, rendu, toile, calme } = ATELIER, { debut, DUREE } = VOYAGE, boite = document.getElementById('scene'), pied = document.querySelector('footer'), porteBas = pied.querySelector('.porte3d'), porteHaut = boite.parentElement;
  let W = 1, H = 1, bas = false, avant = 0; const cibles = [0, 1].map(() => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }));
  const u = { A: { value: cibles[0].texture }, B: { value: cibles[1].texture }, p: { value: 0 }, t: { value: 0 }, genre: { value: 0 }, r: { value: 1 } };
  const ecran = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, depthTest: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `
    varying vec2 v;uniform sampler2D A,B;uniform float p,t,r;uniform int genre;
    float vague(vec2 q){return sin(q.x*3.1+t*.7)*sin(q.y*2.7-t*.5)+.5*sin(q.x*6.3-t*.9+q.y*4.)+.25*sin(q.y*11.+t*1.3+q.x*7.);}
    // Distance (approchée) au front du liquide : positive là où il est passé
    float front(vec2 q){float b=.42;
      if(genre==0){float x=q.x*r,c=pow(.5+.5*sin(x*7.+sin(x*2.3)*2.2),3.)*.34+pow(.5+.5*sin(x*17.+1.),4.)*.1;return mix(-.55,1.+b+.12,p)-(1.-q.y)+c*sin(min(1.,p*1.1)*3.1416)*1.15+vague(q*2.)*.018;}
      vec2 c=(q-vec2(.5,genre==1?.46:.0))*vec2(r,1.);
      if(genre==1)return mix(-.08,.62*sqrt(r*r+1.)+b,p*p*(1.6-.6*p))-length(c)+vague(q*vec2(r,1.)*1.6)*.05*min(1.,p*3.);
      float s=mix(.001,2.1*max(1.,r),p*p*(2.-p));c/=s;c.x=abs(c.x);float a=c.y<.52?c.x-.3:length(c-vec2(-.26,.52))-.56;return -a*s-.02+b*.0+(p-1.)*.02;}
    vec3 studio(vec3 n){float b=smoothstep(.25,.42,n.y)*(1.-smoothstep(.5,.72,n.y)),c=smoothstep(.55,.7,n.x)*(1.-smoothstep(.78,.92,n.x)),d=smoothstep(.35,.8,-n.x)*smoothstep(.0,.3,n.y);return vec3(1.)*(b*1.15+c*.7+d*.35);}
    vec3 arc(float h){return pow(clamp(.5+.5*cos(6.2832*(h+vec3(0.,.33,.67))),0.,1.),vec3(.75));}
    void main(){float b=.42,f=front(v),e=.004;vec2 g=vec2(front(v+vec2(e,0.))-f,front(v+vec2(0.,e))-f)/e;
      float k=clamp(f/b,0.,1.),px=fwidth(f);
      float o=vague(v*vec2(r,1.)*2.2+f*2.);vec2 go=vec2(vague((v+vec2(e,0.))*vec2(r,1.)*2.2+f*2.)-o,vague((v+vec2(0.,e))*vec2(r,1.)*2.2+f*2.)-o)/e;
      float pente=pow(1.-min(1.,k*3.2),2.);vec3 n=normalize(vec3(-g*pente*1.7-go*.10*(1.-k*.5),1.));vec3 l=studio(n);
      vec3 noir=vec3(.012,.012,.016)+l*.95,liq;
      if(genre==0){vec3 c=arc(v.x*r*.55+f*1.1+o*.06+.05);c=c*c;liq=mix(noir,c*(.75+.3*n.y)+l*.55,smoothstep(.16,.5,k));}
      else if(genre==1){vec3 c=mix(vec3(.153,.044,1.),vec3(1.,.58,.075),smoothstep(.3,.62,k+o*.03));liq=c*(.85+.25*n.y)+l*.5;}
      else{vec3 c=mix(vec3(.80,.55,.18),vec3(.004,.025,.018),smoothstep(.1,.42,k+o*.02));liq=c*(.7+.5*n.y)+l*vec3(1.,.8,.42)*.55;}
      vec3 a=texture2D(A,v+g*.02*smoothstep(-.12,0.,f)*(f<0.?1.:0.)).rgb;a*=1.-.35*smoothstep(-.09,0.,f);
      vec3 m=texture2D(B,v+n.xy*.05*(1.-smoothstep(.8,1.,k))).rgb;
      vec3 c=mix(a,liq,smoothstep(0.,px*1.5,f));c=mix(c,m,smoothstep(.72,1.,k));gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }` })); ecran.frustumCulled = false; const plan = new T.Scene(), oc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); plan.add(ecran);

  function taille() {
    const r = boite.getBoundingClientRect(), w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height)); if (w === W && h === H) return; W = w; H = h;
    const d = Math.min(devicePixelRatio, W < 821 ? 1.5 : 1.75); rendu.setPixelRatio(d); rendu.setSize(W, H, false); cibles.forEach(c => c.setSize(W * d * .8, H * d * .8)); u.r.value = W / H; MONDES.forEach(m => { m.taille(W, H); m.cam.updateProjectionMatrix(); }); reveil();
  }
  const souris = new T.Vector2(), oeil = new T.Vector2(), ray = new T.Raycaster(), courant = () => bas ? 0 : VOYAGE.actif;
  const viser = e => { const r = toile.getBoundingClientRect(); souris.set((e.clientX - r.x) / r.width * 2 - 1, 1 - (e.clientY - r.y) / r.height * 2); const m = MONDES[courant()]; ray.setFromCamera(souris, m.cam); return m; };
  toile.addEventListener('click', e => { viser(e).clic(ray); reveil(); });
  let bouge = null; addEventListener('pointermove', e => { if (e.pointerType === 'mouse') bouge = e; }, { passive: true });
  // Au doigt aussi, la lanterne et la caméra suivent
  toile.addEventListener('touchmove', e => { const t = e.touches[0], r = toile.getBoundingClientRect(); oeil.set((t.clientX - r.x) / r.width * 2 - 1, 1 - (t.clientY - r.y) / r.height * 2); }, { passive: true });

  function demenager() { const b = pied.getBoundingClientRect().top < innerHeight * 1.2; if (b === bas) return; bas = b; (bas ? porteBas : porteHaut).append(boite); taille(); }
  function dessiner(ms) {
    const dt = Math.min(.034, (ms - avant) / 1000 || .016), t = calme ? 0 : ms / 1000; avant = ms; demenager(); VOYAGE.avancer(dt);
    if (!bas && boite.getBoundingClientRect().bottom < 0) return;
    if (bas && pied.getBoundingClientRect().top > innerHeight) return;
    if (bouge) { const m = viser(bouge); oeil.copy(souris); toile.style.cursor = bouge.target === toile ? m.survol(ray) : ''; bouge = null; }
    if (bas) { MONDES[0].image(t, dt, 0, oeil, true); rendu.render(MONDES[0].scene, MONDES[0].cam); return; }
    const y = VOYAGE.y; let i = 0; debut.forEach((d, k) => { if (k && y >= d) i = k; }); const p = i ? (y - debut[i]) / DUREE : 1;
    MONDES[i].image(t, dt, y - debut[i], oeil, false);
    if (p < 1) {
      MONDES[i - 1].image(t, dt, y - debut[i - 1], oeil, false);
      [i - 1, i].forEach((k, n) => { rendu.setRenderTarget(cibles[n]); rendu.render(MONDES[k].scene, MONDES[k].cam); }); rendu.setRenderTarget(null);
      u.p.value = Math.max(0, p); u.t.value = t; u.genre.value = (i - 1) % 3; rendu.render(plan, oc);
    } else rendu.render(MONDES[i].scene, MONDES[i].cam);
  }
  let prevu = false; function reveil() { if (!calme || prevu) return; prevu = true; requestAnimationFrame(ms => { prevu = false; dessiner(ms); }); }
  window.THEATRE = { reveil };
  taille(); demenager(); const ro = new ResizeObserver(taille); ro.observe(boite);
  // Tout préparer avant le départ, pour éviter les saccades en route
  MONDES.forEach((m, i) => { m.image(0, .016, i ? 1.4 : 0, oeil, false); const vus = [], libres = []; m.scene.traverse(o => { if (!o.visible) { vus.push(o); o.visible = true; } if (o.isMesh && o.frustumCulled) { libres.push(o); o.frustumCulled = false; } }); for (const c of [cibles[0], null]) { rendu.setRenderTarget(c); rendu.render(m.scene, m.cam); } vus.forEach(o => o.visible = false); libres.forEach(o => o.frustumCulled = true); });
  rendu.render(plan, oc);
  boite.querySelector('.attente')?.remove(); MONDES[0].depart();
  if (calme) { addEventListener('scroll', reveil, { passive: true }); reveil(); } else { const boucle = ms => { dessiner(ms); requestAnimationFrame(boucle); }; requestAnimationFrame(boucle); }
}
