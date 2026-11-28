/* =====================================================================
   FOOTER — "Owl post" live 3D world (three.js, ES module)
   A misty valley inspired by the open grounds in Deathly Hallows:
   curved grassy hills, a still lake, a dark pine forest, wind in the
   grass, drifting mist, and a flock of owls carrying letters.
   - Everything is procedural (no model/texture downloads).
   - Renders only while the footer is on screen; one static frame for
     reduced-motion users; falls back to the CSS gradient on failure.
   ===================================================================== */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const canvas = document.getElementById('owlworld');
const footer = document.getElementById('contact');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const small = innerWidth < 760;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (e) { console.warn('WebGL unavailable', e); }

if (renderer) init();

function init() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.25 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const C = {
    skyTop: new THREE.Color('#5f7b87'), horizon: new THREE.Color('#cdd5cc'), fog: new THREE.Color('#bcc6bf'),
    sun: new THREE.Color('#ffe6bf'), deep: new THREE.Color('#1d2e2c'),
    grassA: new THREE.Color('#3f5a2c'), grassB: new THREE.Color('#6e8a45'), mud: new THREE.Color('#5a4c36'), rock: new THREE.Color('#6a6a5f'),
    pine: new THREE.Color('#1f2e1d'), owl: new THREE.Color('#7a5a3c'), belly: new THREE.Color('#e8dcc2')
  };
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(C.fog, 0.0105);
  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 900);
  const camBase = new THREE.Vector3(0, 10.5, 52), look = new THREE.Vector3(0, 6, -40);
  const sunDir = new THREE.Vector3(-0.45, 0.32, -0.83).normalize();

  /* ---------- noise ---------- */
  const perm = new Uint8Array(512); { const p = [...Array(256).keys()]; let s = 1337;
    for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [p[i], p[j]] = [p[j], p[i]]; }
    for (let i = 0; i < 512; i++) perm[i] = p[i & 255]; }
  const fade = t => t * t * t * (t * (t * 6 - 15) + 10), lerp = (a, b, t) => a + (b - a) * t;
  const grad = (h, x, y) => { const u = (h & 1) ? x : -x, v = (h & 2) ? y : -y; return (h & 4) ? u + v * .5 : u * .5 + v; };
  function noise(x, y) { const X = Math.floor(x) & 255, Y = Math.floor(y) & 255; x -= Math.floor(x); y -= Math.floor(y);
    const u = fade(x), v = fade(y), a = perm[X] + Y, b = perm[X + 1] + Y;
    return lerp(lerp(grad(perm[a], x, y), grad(perm[b], x - 1, y), u), lerp(grad(perm[a + 1], x, y - 1), grad(perm[b + 1], x - 1, y - 1), u), v); }
  const fbm = (x, y, o = 4) => { let s = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { s += a * noise(x * f, y * f); f *= 2; a *= .5; } return s; };
  const smooth = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };

  /* ---------- terrain ---------- */
  const LAKE = { x: 0, z: -34, rx: 62, rz: 24 };
  const lakeD = (x, z) => Math.hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz);
  function height(x, z) {
    let h = fbm(x * .011, z * .011) * 16 + fbm(x * .045 + 7, z * .045) * 2.2;
    h += smooth(-40, -170, z) * 22 * (0.6 + 0.4 * noise(x * .02, 3));        // far hills rise
    h += Math.max(0, z - 8) * .16 + x * x * .0011;                            // curved foreground slope + bowl
    const m = smooth(1.15, .55, lakeD(x, z));
    return lerp(h, -3.5, m);
  }
  const SIZE = 460, SEG = small ? 150 : 230;
  const tg = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG); tg.rotateX(-Math.PI / 2); tg.translate(0, 0, -90);
  const pos = tg.attributes.position, col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); pos.setY(i, height(x, z)); }
  tg.computeVertexNormals();
  const nrm = tg.attributes.normal, c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), slope = 1 - nrm.getY(i);
    c.copy(C.grassA).lerp(C.grassB, .5 + .5 * fbm(x * .06, z * .06, 3));
    c.lerp(C.mud, smooth(.9, -.4, y) * .75 * smooth(1.7, 1.05, lakeD(x, z)));
    c.lerp(C.rock, smooth(.18, .45, slope));
    col.set([c.r, c.g, c.b], i * 3);
  }
  tg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  scene.add(new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 })));

  /* ---------- sky dome ---------- */
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(800, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: C.skyTop }, hor: { value: C.horizon }, sun: { value: C.sun }, sd: { value: sunDir } },
    vertexShader: `varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform vec3 top,hor,sun,sd;varying vec3 v;void main(){float h=clamp(v.y,0.,1.);vec3 c=mix(hor,top,pow(h,.55));
      float g=max(dot(v,sd),0.);c+=sun*(pow(g,64.)*.8+pow(g,8.)*.08);gl_FragColor=vec4(c,1.);}`
  })));

  /* ---------- lake ---------- */
  const water = new THREE.Mesh(new THREE.PlaneGeometry(LAKE.rx * 2.6, LAKE.rz * 2.8, 1, 1), new THREE.ShaderMaterial({
    transparent: false,
    uniforms: { t: { value: 0 }, top: { value: C.skyTop }, hor: { value: C.horizon }, deep: { value: C.deep }, sun: { value: C.sun },
      sd: { value: sunDir }, fogC: { value: C.fog }, fogD: { value: 0.0105 } },
    vertexShader: `varying vec3 wp;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform float t,fogD;uniform vec3 top,hor,deep,sun,sd,fogC;varying vec3 wp;
      void main(){vec2 p=wp.xz;
        float a=sin(p.x*.35+t*.9)+sin(p.y*.5-t*.7)+sin((p.x+p.y)*.22+t*.5)*1.4+sin(p.x*1.3-p.y*.9+t*1.7)*.35;
        float b=cos(p.y*.37+t*.8)+cos(p.x*.45+t*.6)+cos((p.x-p.y)*.25-t*.4)*1.4+cos(p.y*1.2+p.x*.8-t*1.5)*.35;
        vec3 n=normalize(vec3(a*.045,1.,b*.045));vec3 V=normalize(cameraPosition-wp);
        float fr=.04+.96*pow(1.-max(dot(n,V),0.),4.);vec3 R=reflect(-V,n);
        vec3 sky=mix(hor,top,pow(clamp(R.y,0.,1.),.55));
        vec3 c=mix(deep,sky,fr*.9);c+=sun*pow(max(dot(R,sd),0.),220.)*1.4;
        float d=length(cameraPosition-wp);c=mix(c,fogC,1.-exp(-fogD*fogD*d*d));gl_FragColor=vec4(c,1.);}`
  }));
  water.rotation.x = -Math.PI / 2; water.position.set(LAKE.x, 0.05, LAKE.z); scene.add(water);

  /* ---------- pine forest ---------- */
  const tiers = [0, 1, 2].map(k => { const g = new THREE.ConeGeometry(1.25 - k * .3, 2.2 - k * .3, 7, 1); g.translate(0, 1.6 + k * 1.05, 0); return g; });
  const trunkG = new THREE.CylinderGeometry(.12, .18, 1.4, 5); trunkG.translate(0, .6, 0);
  const pineG = mergeGeometries(tiers);
  const TREES = small ? 650 : 1300;
  const pines = new THREE.InstancedMesh(pineG, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .95, flatShading: true }), TREES);
  const trunks = new THREE.InstancedMesh(trunkG, new THREE.MeshStandardMaterial({ color: '#3a2c20', roughness: 1 }), TREES);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p3 = new THREE.Vector3();
  let rnd = 7; const R = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
  for (let i = 0, n = 0; n < TREES && i < TREES * 20; i++) {
    const x = (R() - .5) * 420, z = 30 - R() * 280;
    if (lakeD(x, z) < 1.25) continue;
    if (z > -6 && Math.abs(x) < 46) continue;                                   // keep the foreground meadow open
    const dens = smooth(-10, -120, z) * .7 + .3 + noise(x * .03, z * .03) * .5;
    if (R() > dens) continue;
    const y = height(x, z); const s = 2.2 + R() * 2.6 + smooth(-40, -200, z) * 1.5;
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), R() * 6.28); sc.set(s * (.8 + R() * .3), s, s * (.8 + R() * .3)); p3.set(x, y - .3, z);
    m4.compose(p3, q, sc); pines.setMatrixAt(n, m4); trunks.setMatrixAt(n, m4);
    pines.setColorAt(n, c.copy(C.pine).offsetHSL((R() - .5) * .03, (R() - .5) * .1, (R() - .5) * .06)); n++;
    pines.count = trunks.count = n;
  }
  scene.add(pines, trunks);

  /* ---------- grass (instanced blades, wind in the vertex shader) ---------- */
  const bladeG = new THREE.PlaneGeometry(.11, 1, 1, 4); bladeG.translate(0, .5, 0);
  { const bp = bladeG.attributes.position; for (let i = 0; i < bp.count; i++) bp.setX(i, bp.getX(i) * (1 - bp.getY(i) * .9)); }
  const GN = small ? 22000 : 52000;
  const grassMat = new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 1 });
  const wind = { value: 0 };
  grassMat.onBeforeCompile = sh => {
    sh.uniforms.uT = wind;
    sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 ip=vec3(instanceMatrix[3][0],0.,instanceMatrix[3][2]);
      float w=sin(uT*1.7+ip.x*.25+ip.z*.18)*.55+sin(uT*3.1+ip.x*.9)*.15;
      transformed.x+=w*pow(uv.y,2.)*.55;transformed.z+=w*pow(uv.y,2.)*.3;`);
  };
  const grass = new THREE.InstancedMesh(bladeG, grassMat, GN);
  for (let i = 0, n = 0; n < GN && i < GN * 6; i++) {
    const x = (R() - .5) * 150, z = 62 - R() * 78;
    const y = height(x, z); if (y < .5 || lakeD(x, z) < 1.05) continue;
    const s = .5 + R() * .9;
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), R() * 6.28); sc.set(1, s, 1); p3.set(x, y - .05, z);
    m4.compose(p3, q, sc); grass.setMatrixAt(n, m4);
    grass.setColorAt(n, c.copy(C.grassA).lerp(C.grassB, R()).offsetHSL(0, 0, (R() - .4) * .08)); n++; grass.count = n;
  }
  scene.add(grass);

  /* ---------- mist ---------- */
  const mc = document.createElement('canvas'); mc.width = mc.height = 128; { const g = mc.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
  const mistTex = new THREE.CanvasTexture(mc), mists = [];
  for (let i = 0; i < 22; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: mistTex, color: '#e9eee8', transparent: true, depthWrite: false, opacity: .35 + R() * .25 }));
    const x = (R() - .5) * 200, z = -10 - R() * 120; sp.position.set(x, Math.max(height(x, z), 0) + 2 + R() * 4, z);
    const s = 30 + R() * 40; sp.scale.set(s, s * .32, 1); sp.userData.v = (R() - .5) * 1.2; scene.add(sp); mists.push(sp);
  }

  /* ---------- owls ---------- */
  const owlMat = new THREE.MeshStandardMaterial({ color: C.owl, roughness: .9, flatShading: true });
  const bellyMat = new THREE.MeshStandardMaterial({ color: C.belly, roughness: .9, flatShading: true });
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#f0b437', emissive: '#6b4300', roughness: .4 });
  const blackMat = new THREE.MeshStandardMaterial({ color: '#111', roughness: .4 });
  const beakMat = new THREE.MeshStandardMaterial({ color: '#c99a3c', roughness: .7 });
  const paperMat = new THREE.MeshStandardMaterial({ color: '#f4ecd8', roughness: .9 });
  const sealMat = new THREE.MeshStandardMaterial({ color: '#3f7a55', roughness: .5 });
  const wingShape = new THREE.Shape(); wingShape.moveTo(0, 0); wingShape.bezierCurveTo(.6, .25, 1.4, .2, 1.9, -.05);
  wingShape.bezierCurveTo(1.5, -.25, 1.2, -.2, 1.0, -.38); wingShape.bezierCurveTo(.8, -.28, .5, -.42, .3, -.5); wingShape.lineTo(0, -.35);
  const wingG = new THREE.ExtrudeGeometry(wingShape, { depth: .04, bevelEnabled: false }); wingG.rotateX(Math.PI / 2);
  function makeOwl() {
    const o = new THREE.Group(), body = new THREE.Group(); o.add(body);
    const torso = new THREE.Mesh(new THREE.SphereGeometry(.5, 10, 8), owlMat); torso.scale.set(.95, .8, 1.25); body.add(torso);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(.42, 10, 8), bellyMat); belly.scale.set(.8, .6, 1.1); belly.position.set(0, -.12, .12); body.add(belly);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.38, 10, 8), owlMat); head.position.set(0, .3, .55); body.add(head);
    [-1, 1].forEach(sg => {
      const disc = new THREE.Mesh(new THREE.CircleGeometry(.15, 10), bellyMat); disc.position.set(sg * .14, .34, .89); body.add(disc);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(.075, 8, 6), eyeMat); eye.position.set(sg * .14, .35, .9); body.add(eye);
      const pu = new THREE.Mesh(new THREE.SphereGeometry(.04, 6, 4), blackMat); pu.position.set(sg * .14, .35, .96); body.add(pu);
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(.07, .22, 5), owlMat); tuft.position.set(sg * .2, .64, .5); tuft.rotation.z = -sg * .4; body.add(tuft);
    });
    const beak = new THREE.Mesh(new THREE.ConeGeometry(.05, .14, 5), beakMat); beak.rotation.x = Math.PI / 2 + .5; beak.position.set(0, .26, .94); body.add(beak);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(.22, .5, 5), owlMat); tail.rotation.x = -Math.PI / 2 - .25; tail.position.set(0, -.05, -.7); body.add(tail);
    const letter = new THREE.Group();
    letter.add(new THREE.Mesh(new THREE.BoxGeometry(.62, .03, .42), paperMat));
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .02, 10), sealMat); seal.position.y = .025; letter.add(seal);
    letter.position.set(0, .12, 1.1); letter.rotation.set(-.25, .2, .1); body.add(letter);
    const wings = [-1, 1].map(sg => { const piv = new THREE.Group(); piv.position.set(sg * .32, .12, .15);
      const w = new THREE.Mesh(wingG, owlMat); w.scale.set(sg, 1, 1); w.rotation.y = 0; piv.add(w); body.add(piv); return piv; });
    o.userData = { body, wings };
    return o;
  }
  const owls = [];
  const OWLS = small ? 6 : 11;
  for (let i = 0; i < OWLS; i++) {
    const owl = makeOwl(), near = i < 2;
    const cx = (R() - .5) * 60, cz = near ? 5 : -30 - R() * 70, rx = 30 + R() * 50, rz = near ? 18 : 18 + R() * 30, y0 = near ? 15 : 10 + R() * 18;
    const pts = []; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + R() * .4;
      pts.push(new THREE.Vector3(cx + Math.cos(a) * rx, y0 + (R() - .5) * 6, cz + Math.sin(a) * rz)); }
    const curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', .5);
    owl.scale.setScalar(near ? 1.4 : 1.5 + R() * .6);
    owl.userData.curve = curve; owl.userData.u = R(); owl.userData.speed = (5 + R() * 3) / curve.getLength();
    owl.userData.phase = R() * 10; owl.userData.dir = R() > .5 ? 1 : -1;
    scene.add(owl); owls.push(owl);
  }

  /* ---------- light ---------- */
  scene.add(new THREE.HemisphereLight('#d3dfe0', '#3a4a2c', 1.25));
  const sunL = new THREE.DirectionalLight(C.sun, 1.7); sunL.position.copy(sunDir).multiplyScalar(100); scene.add(sunL);

  /* ---------- size, visibility, loop ---------- */
  function resize() { const w = footer.clientWidth, h = footer.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w / h < 1 ? 62 : 48; camera.updateProjectionMatrix(); if (calm) draw(0); }
  addEventListener('resize', resize);
  let vis = false; new IntersectionObserver(e => { vis = e[0].isIntersecting; }, { rootMargin: '200px' }).observe(footer);
  let mx = 0, my = 0; addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  let cpx = 0, cpy = 0;
  function draw(t) {
    wind.value = t; water.material.uniforms.t.value = t;
    cpx += (mx - cpx) * .03; cpy += (my - cpy) * .03;
    camera.position.set(camBase.x + Math.sin(t * .05) * 3 + cpx * 6, camBase.y - cpy * 2 + Math.sin(t * .11) * .3, camBase.z);
    camera.lookAt(look.x + cpx * 4, look.y - cpy * 1.5, look.z);
    mists.forEach(m => { m.position.x += m.userData.v * .02; if (m.position.x > 110) m.position.x = -110; if (m.position.x < -110) m.position.x = 110; });
    owls.forEach(o => { const d = o.userData; d.u = (d.u + d.speed * d.dir * (1 / 60) + 1) % 1;
      d.curve.getPointAt(d.u, tmp); d.curve.getPointAt((d.u + .01 * d.dir + 1) % 1, tmp2);
      const glide = Math.max(0, Math.sin(t * .5 + d.phase)), flap = Math.sin(t * (9 - glide * 3) + d.phase) * (1 - glide * .8);
      tmp.y += flap * .15; o.position.copy(tmp); o.lookAt(tmp2);
      const turn = tmp2.clone().sub(tmp).normalize(); d.body.rotation.z = THREE.MathUtils.lerp(d.body.rotation.z, -turn.x * .35 * d.dir, .05);
      d.wings[0].rotation.z = .25 + flap * .85; d.wings[1].rotation.z = -.25 - flap * .85; });
    renderer.render(scene, camera);
  }
  resize();
  if (calm) { draw(0); return; }
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => { const t = clock.getElapsedTime(); if (vis) draw(t); });
  footer.classList.add('world-on');
}
