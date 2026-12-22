/* Starforged : scène 3D du haut de page (planète, ceinture d'astéroïdes, étoiles). */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const host = document.getElementById('sf3d');
if (host && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { renderer = null; }
  if (renderer) {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    host.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(42, 1, 0.1, 4000);
    cam.position.set(0, 1.2, 14);

    // étoiles
    const N = 4000, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const r = 400 + Math.random() * 1200, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
      pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)], i * 3);
      const k = Math.random(); col.set(k < .15 ? [.6, .85, 1] : k < .25 ? [1, .85, .6] : [1, 1, 1], i * 3);
    }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); sg.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: .9 }));
    scene.add(stars);

    // nébuleuse (grands sprites colorés)
    const neb = document.createElement('canvas'); neb.width = neb.height = 256;
    const ng = neb.getContext('2d'); const gr = ng.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(.4, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    ng.fillStyle = gr; ng.fillRect(0, 0, 256, 256);
    const ntex = new THREE.CanvasTexture(neb);
    [[-260, 80, -700, 900, 0x2a6cff], [320, -60, -800, 1100, 0x7a2cff], [40, 200, -900, 800, 0x13c3d9]].forEach(([x, y, z, s, c]) => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: ntex, color: c, transparent: true, opacity: .32, depthWrite: false, blending: THREE.AdditiveBlending }));
      sp.position.set(x, y, z); sp.scale.set(s, s, 1); scene.add(sp);
    });

    // planète (bandes procédurales)
    const pl = new THREE.Mesh(new THREE.SphereGeometry(4, 96, 96), new THREE.ShaderMaterial({
      uniforms: { t: { value: 0 }, sun: { value: new THREE.Vector3(-1, .4, .6).normalize() } },
      vertexShader: `varying vec3 vN; varying vec3 vP; varying vec3 vW; void main(){ vN=normalize(normalMatrix*normal); vP=position; vW=normalize((modelMatrix*vec4(normal,0.)).xyz); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform float t; uniform vec3 sun; varying vec3 vN; varying vec3 vP; varying vec3 vW;
        float h(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,45.164)))*43758.5453);}
        float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
        float fbm(vec3 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.03;a*=.5;}return v;}
        void main(){ vec3 p=normalize(vP); float lat=p.y; float sw=fbm(p*3.+vec3(t*.02,0,0));
          float b=sin(lat*14.+sw*5.)*.5+.5; vec3 c1=vec3(.1,.25,.42), c2=vec3(.22,.66,.8), c3=vec3(.85,.6,.32);
          vec3 col=mix(c1,c2,b); col=mix(col,c3,smoothstep(.62,.9,fbm(p*6.+3.))*.55);
          float d=max(dot(vW,sun),0.); float rim=pow(1.-max(dot(vN,vec3(0,0,1)),0.),3.);
          col=col*(.12+1.35*d)+vec3(.3,.75,1.)*rim*.55*(.3+d); gl_FragColor=vec4(col,1.); }`
    }));
    pl.rotation.z = 0.35; scene.add(pl);

    // atmosphère
    const atm = new THREE.Mesh(new THREE.SphereGeometry(4.35, 64, 64), new THREE.ShaderMaterial({
      uniforms: { sun: { value: new THREE.Vector3(-1, .4, .6).normalize() } }, transparent: true, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false,
      vertexShader: `varying vec3 vN; varying vec3 vW; void main(){ vN=normalize(normalMatrix*normal); vW=normalize((modelMatrix*vec4(normal,0.)).xyz); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform vec3 sun; varying vec3 vN; varying vec3 vW; void main(){ float i=pow(.72-dot(vN,vec3(0,0,1)),3.2); float d=.35+.65*max(dot(-vW,sun)*-1.+.4,0.); gl_FragColor=vec4(vec3(.3,.78,1.)*i*2.2*d, i);}`
    }));
    scene.add(atm);

    // ceinture d'astéroïdes
    const AN = innerWidth < 700 ? 500 : 1400;
    const ag = new THREE.IcosahedronGeometry(1, 0);
    const am = new THREE.MeshStandardMaterial({ color: 0x8a8f99, roughness: .95, metalness: .05, flatShading: true });
    const belt = new THREE.InstancedMesh(ag, am, AN); const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i < AN; i++) {
      const a = Math.random() * Math.PI * 2, r = 6.2 + Math.random() * 2.6 + (Math.random() < .5 ? 0 : Math.random() * .8);
      v.set(Math.cos(a) * r, (Math.random() - .5) * .35, Math.sin(a) * r);
      e.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); q.setFromEuler(e);
      const k = .015 + Math.pow(Math.random(), 4) * .07; s.set(k, k * (.6 + Math.random() * .8), k);
      m.compose(v, q, s); belt.setMatrixAt(i, m);
    }
    const beltG = new THREE.Group(); beltG.add(belt); beltG.rotation.set(0.32, 0, 0.35); scene.add(beltG);

    // lune
    const moon = new THREE.Mesh(new THREE.SphereGeometry(.55, 48, 48), new THREE.MeshStandardMaterial({ color: 0xb9a58a, roughness: 1 }));
    scene.add(moon);

    // lumières
    scene.add(new THREE.AmbientLight(0x223044, .8));
    const sunL = new THREE.DirectionalLight(0xfff1d6, 2.4); sunL.position.set(-10, 4, 6); scene.add(sunL);

    // soleil (lueur)
    const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: ntex, color: 0xffd9a0, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false }));
    sun.position.set(-60, 22, -40); sun.scale.set(40, 40, 1); scene.add(sun);

    let mx = 0, my = 0, tx = 0, ty = 0, vis = true;
    addEventListener('pointermove', ev => { tx = (ev.clientX / innerWidth - .5); ty = (ev.clientY / innerHeight - .5); }, { passive: true });
    new IntersectionObserver(([en]) => { vis = en.isIntersecting; if (vis) requestAnimationFrame(loop); }).observe(host);

    function fit() {
      const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h;
      const narrow = w / h < 1; cam.position.z = narrow ? 22 : 14; cam.updateProjectionMatrix();
      const shift = narrow ? 0 : Math.min(6.5, Math.max(4.2, (w / h - 1) * 4));
      pl.position.x = atm.position.x = beltG.position.x = shift; pl.position.y = atm.position.y = beltG.position.y = narrow ? 2.5 : 0;
    }
    fit(); addEventListener('resize', fit);
    const clock = new THREE.Clock();
    function loop() {
      if (!vis || document.hidden) return;
      const t = clock.getElapsedTime();
      mx += (tx - mx) * .03; my += (ty - my) * .03;
      cam.position.x = mx * 2.2; cam.position.y = 1.2 - my * 1.4 - Math.min(scrollY, 600) * .002; cam.lookAt(pl.position.x * .55, pl.position.y * .6, 0);
      pl.rotation.y = t * .05; pl.material.uniforms.t.value = t;
      belt.rotation.y = t * .03; stars.rotation.y = t * .004;
      moon.position.set(pl.position.x + Math.cos(t * .12) * 10.5, pl.position.y + Math.sin(t * .12) * 1.6, Math.sin(t * .12) * 10.5);
      renderer.render(scene, cam); requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
    host.classList.add('live');
    document.addEventListener('visibilitychange', () => { if (!document.hidden) requestAnimationFrame(loop); });
  }
}
