// Hero scene: the Dhara mark in 3D. A bicycle wheel whose lower spokes
// become roots, and the roots become the river flowing out to a sea sunrise.
import * as THREE from 'three';

const NAVY = new THREE.Color('#0b2550');
const ICE = new THREE.Color('#d9ecff');
const RIVER = new THREE.Color('#4a9be0');
const DEEP = new THREE.Color('#1f5fa8');
const GOLD = new THREE.Color('#d4a64a');

function rand(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

// Line material whose stripes travel along the line (attribute `u` = 0..1 along it).
function flowMaterial({ speed = 0.25, stripes = 6, base = 0.25, width = 0.35 } = {}) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uReveal: { value: 0 }, uFade: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute float u; attribute float seed; attribute vec3 color;
      varying float vU; varying float vSeed; varying vec3 vColor;
      void main(){ vU=u; vSeed=seed; vColor=color;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform float uReveal; uniform float uFade;
      varying float vU; varying float vSeed; varying vec3 vColor;
      void main(){
        if (vU > uReveal) discard;
        float s = fract(vU * ${stripes.toFixed(1)} - uTime * ${speed.toFixed(3)} + vSeed);
        float pulse = smoothstep(0.0, ${width.toFixed(2)}, s) * (1.0 - smoothstep(${width.toFixed(2)}, ${(width * 2).toFixed(2)}, s));
        float edge = smoothstep(uReveal, uReveal - 0.04, vU);
        float a = (${base.toFixed(2)} + pulse * 0.9) * edge * uFade;
        gl_FragColor = vec4(vColor * (0.7 + pulse * 0.8), a);
      }`,
  });
}

function buildWheel(r) {
  const g = new THREE.Group();
  const rimMat = new THREE.MeshBasicMaterial({ color: ICE, transparent: true, opacity: 0.95 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.07, 12, 160), rimMat);
  g.add(rim);
  const tyre = new THREE.Mesh(new THREE.TorusGeometry(r + 0.14, 0.035, 8, 160),
    new THREE.MeshBasicMaterial({ color: RIVER, transparent: true, opacity: 0.5 }));
  g.add(tyre);
  const hub = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.07, 10, 48), rimMat);
  g.add(hub);
  const dot = new THREE.Mesh(new THREE.CircleGeometry(0.14, 32), new THREE.MeshBasicMaterial({ color: GOLD }));
  dot.position.z = 0.01;
  g.add(dot);

  // Spokes: upper ones straight, lower ones branch like roots.
  const pos = [], us = [], seeds = [], cols = [];
  const R = rand(7);
  const push = (a, b, ua, ub, sd, c) => {
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z); us.push(ua, ub); seeds.push(sd, sd);
    cols.push(c.r, c.g, c.b, c.r, c.g, c.b);
  };
  const branch = (o, ang, len, depth, u0, sd) => {
    const steps = 4;
    let p = o.clone(), a = ang;
    for (let i = 0; i < steps; i++) {
      a += (R() - 0.5) * 0.35;
      const q = p.clone().add(new THREE.Vector3(Math.cos(a), Math.sin(a), 0).multiplyScalar(len / steps));
      if (q.length() > r - 0.06) q.setLength(r - 0.06);
      const ua = u0 + (i / steps) * 0.5 / (depth + 1), ub = u0 + ((i + 1) / steps) * 0.5 / (depth + 1);
      const c = ICE.clone().lerp(RIVER, Math.min(1, q.length() / r + depth * 0.2));
      push(p, q, ua, ub, sd, c);
      p = q;
      if (depth < 2 && i === 1 && R() > 0.25) branch(p.clone(), a + (R() > 0.5 ? 0.45 : -0.45), len * 0.55, depth + 1, ub, sd + 0.3);
    }
  };
  const N = 28;
  for (let i = 0; i < N; i++) {
    const ang = (i / N) * Math.PI * 2;
    const start = new THREE.Vector3(Math.cos(ang), Math.sin(ang), 0).multiplyScalar(0.42);
    const lower = Math.sin(ang) < -0.15;
    if (lower) branch(start, ang, r - 0.5, 0, 0, i * 0.13);
    else push(start, start.clone().setLength(r - 0.06), 0, 1, i * 0.13, ICE.clone().lerp(RIVER, 0.15));
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('u', new THREE.Float32BufferAttribute(us, 1));
  geo.setAttribute('seed', new THREE.Float32BufferAttribute(seeds, 1));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const spokeMat = flowMaterial({ speed: 0.35, stripes: 2, base: 0.55, width: 0.2 });
  g.add(new THREE.LineSegments(geo, spokeMat));
  return { group: g, spokeMat, rimMat };
}

function buildRiver(count, seed) {
  // Strands leave the hub, fall through the bottom of the wheel and widen to the sea.
  const R = rand(seed);
  const pos = [], us = [], seeds = [], cols = [];
  const curves = [];
  const SEG = 90;
  for (let k = 0; k < count; k++) {
    const spread = (R() - 0.5);
    const pts = [
      new THREE.Vector3(spread * 0.3, -0.4, 0),
      new THREE.Vector3(0.2 + spread * 0.8, -2.2, spread * 0.6),
      new THREE.Vector3(1.6 + spread * 1.4, -3.6 + spread * 0.25, 0.3 + spread * 1.4),
      new THREE.Vector3(4.5 + spread * 1.2, -4.15 + spread * 0.35, 0.6 + spread * 2.2),
      new THREE.Vector3(6.5 + R() * 4, -4.45 + spread * 0.2, -0.8 + spread * 3),
    ];
    const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    curves.push(c);
    const sd = R();
    let prev = c.getPoint(0);
    for (let i = 1; i <= SEG; i++) {
      const t = i / SEG;
      const p = c.getPoint(t);
      const col = ICE.clone().lerp(RIVER, Math.min(1, t * 2)).lerp(DEEP, Math.max(0, t - 0.5) * 1.2);
      if (t > 0.75) col.lerp(GOLD, (t - 0.75) * 1.4 * R());
      pos.push(prev.x, prev.y, prev.z, p.x, p.y, p.z);
      us.push((i - 1) / SEG, t); seeds.push(sd, sd);
      cols.push(col.r, col.g, col.b, col.r, col.g, col.b);
      prev = p;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('u', new THREE.Float32BufferAttribute(us, 1));
  geo.setAttribute('seed', new THREE.Float32BufferAttribute(seeds, 1));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const mat = flowMaterial({ speed: 0.18, stripes: 5, base: 0.18, width: 0.18 });
  return { mesh: new THREE.LineSegments(geo, mat), mat, curves };
}

function buildSparks(curves, n) {
  const S = 120;
  const tables = curves.map((c) => {
    const arr = new Float32Array((S + 1) * 3);
    for (let i = 0; i <= S; i++) { const p = c.getPoint(i / S); arr[i * 3] = p.x; arr[i * 3 + 1] = p.y; arr[i * 3 + 2] = p.z; }
    return arr;
  });
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3);
  const T = new Float32Array(n), V = new Float32Array(n), J = new Float32Array(n * 3), C = new Uint16Array(n);
  for (let i = 0; i < n; i++) {
    C[i] = i % curves.length; T[i] = Math.random(); V[i] = 0.03 + Math.random() * 0.05;
    J[i * 3] = (Math.random() - 0.5) * 0.2; J[i * 3 + 1] = (Math.random() - 0.5) * 0.1; J[i * 3 + 2] = (Math.random() - 0.5) * 0.2;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ size: 0.06, color: ICE, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  const update = (dt, reveal) => {
    for (let i = 0; i < n; i++) {
      T[i] += V[i] * dt;
      if (T[i] > 1) T[i] -= 1;
      const t = Math.max(0, Math.min(T[i], reveal)) * S;
      const k = Math.min(S - 1, Math.floor(t)), f = t - k, tb = tables[C[i]];
      for (let a = 0; a < 3; a++) pos[i * 3 + a] = tb[k * 3 + a] + (tb[k * 3 + 3 + a] - tb[k * 3 + a]) * f + J[i * 3 + a];
    }
    geo.attributes.position.needsUpdate = true;
  };
  return { points: pts, mat, update };
}

// Extrude a 2D outline into a low-poly 3D slab.
function slab(points, depth, mat, bevel = 0.06) {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, steps: 1 });
  geo.translate(0, 0, -depth / 2);
  return new THREE.Mesh(geo, mat);
}

// The Dhara peak: a jagged Himalayan outline with a snow cap and a gold ridge, as in the logo.
function buildMountains() {
  const g = new THREE.Group();
  const rockMat = new THREE.MeshStandardMaterial({ color: '#1b4a8c', emissive: '#0a2550', flatShading: true, roughness: 0.8, transparent: true });
  const rockBack = new THREE.MeshStandardMaterial({ color: '#143a70', emissive: '#08204a', flatShading: true, roughness: 0.9, transparent: true });
  const snowMat = new THREE.MeshStandardMaterial({ color: '#f2f7ff', emissive: '#5d7da8', emissiveIntensity: 0.25, flatShading: true, roughness: 0.55, transparent: true });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#e0b356', emissive: '#6b4a10', emissiveIntensity: 0.5, flatShading: true, roughness: 0.4, metalness: 0.2, transparent: true });

  const main = [[-3.4, 0], [-2.5, 1.3], [-2.2, 1.15], [-1.5, 2.7], [-1.2, 2.45], [-0.45, 4.7], [0.05, 3.9], [0.35, 4.2], [1.05, 2.6], [1.4, 2.8], [2.3, 1.25], [2.6, 1.35], [3.6, 0]];
  const snow = [[-1.42, 2.62], [-1.2, 2.45], [-0.45, 4.7], [0.05, 3.9], [0.35, 4.2], [0.82, 3.15], [0.5, 3.25], [0.3, 2.95], [0.02, 3.35], [-0.25, 3.0], [-0.6, 3.35], [-0.95, 2.6]];
  const gold = [[-0.45, 4.7], [-1.2, 2.45], [-1.5, 2.7], [-1.62, 2.45], [-1.05, 2.2], [-0.62, 3.6]];
  const back = [[-5.2, 0], [-4.4, 1.5], [-4.1, 1.3], [-3.3, 2.9], [-2.9, 2.5], [-2.4, 3.3], [-1.6, 1.8], [-0.9, 0]];
  const right = [[0.8, 0], [1.8, 1.7], [2.1, 1.5], [2.7, 2.4], [3.4, 1.3], [4.3, 0]];

  const m = slab(main, 1.3, rockMat);
  const s = slab(snow, 1.42, snowMat, 0.05);
  const gd = slab(gold, 1.46, goldMat, 0.04);
  const b = slab(back, 1.0, rockBack);
  const r = slab(right, 1.0, rockBack);
  const bSnow = slab([[-3.45, 2.75], [-3.3, 2.9], [-2.9, 2.5], [-2.4, 3.3], [-2.05, 2.75], [-2.4, 2.9], [-2.75, 2.45], [-3.05, 2.7]], 1.1, snowMat, 0.04);
  b.position.z = r.position.z = bSnow.position.z = -1.3;
  r.position.x = 0.6;
  const peak = new THREE.Group();
  peak.add(m, s, gd);
  peak.rotation.y = -0.28;
  g.add(b, bSnow, r, peak);
  g.position.set(-0.7, -4.6, -0.8);
  g.scale.setScalar(0.86);
  g.userData.mats = [rockMat, rockBack, snowMat, goldMat];
  return g;
}

// A rider on the horizon, pedalling toward the sunrise. Line-art in ice white like the logo's cyclist.
function buildCyclist() {
  const g = new THREE.Group();
  const ink = new THREE.MeshBasicMaterial({ color: '#e6eef9', transparent: true });
  const R = 0.3;
  const rearHub = new THREE.Vector2(-0.52, R), frontHub = new THREE.Vector2(0.55, R);
  const bb = new THREE.Vector2(0, 0.3), seat = new THREE.Vector2(-0.16, 0.86), head = new THREE.Vector2(0.38, 0.84);
  const bar = new THREE.Vector2(0.44, 0.96);
  const wheels = [rearHub, frontHub].map((c) => {
    const w = new THREE.Group();
    w.add(new THREE.Mesh(new THREE.TorusGeometry(R, 0.028, 6, 40), ink));
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(R * 2, 0.008, 0.008), ink);
      sp.rotation.z = (i / 6) * Math.PI;
      w.add(sp);
    }
    w.position.set(c.x, c.y, 0);
    g.add(w);
    return w;
  });
  // a rod between two 2D points
  const rod = (a, b, th = 0.035, mat = ink) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, th, th), mat);
    const place = (p, q) => {
      const dx = q.x - p.x, dy = q.y - p.y;
      m.scale.x = Math.hypot(dx, dy);
      m.position.set((p.x + q.x) / 2, (p.y + q.y) / 2, 0);
      m.rotation.z = Math.atan2(dy, dx);
    };
    place(a, b);
    m.userData.place = place;
    g.add(m);
    return m;
  };
  [[rearHub, bb], [bb, seat], [seat, rearHub], [seat, head], [head, bb], [head, frontHub], [head, bar]].forEach(([a, b]) => rod(a, b, 0.032));
  // rider
  const hip = new THREE.Vector2(-0.12, 0.98), shoulder = new THREE.Vector2(0.24, 1.32);
  rod(hip, shoulder, 0.16);
  rod(shoulder, bar, 0.07);
  const headM = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 10), ink);
  headM.position.set(0.36, 1.5, 0);
  g.add(headM);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#d4a64a', transparent: true }));
  helmet.position.set(0.35, 1.53, 0);
  helmet.rotation.z = -0.35;
  g.add(helmet);
  // two legs, pedalling (simple two-bone IK)
  const L1 = 0.46, L2 = 0.44, crank = 0.12;
  const legs = [0, Math.PI].map(() => ({ thigh: rod(hip, hip, 0.09), shin: rod(hip, hip, 0.07) }));
  const knee = new THREE.Vector2(), foot = new THREE.Vector2();
  const pedal = (angle) => {
    legs.forEach((leg, i) => {
      const a = angle + i * Math.PI;
      foot.set(bb.x + Math.cos(a) * crank, bb.y + Math.sin(a) * crank);
      const d = Math.min(L1 + L2 - 0.001, hip.distanceTo(foot));
      const base = Math.atan2(foot.y - hip.y, foot.x - hip.x);
      const k = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
      knee.set(hip.x + Math.cos(base + k) * L1, hip.y + Math.sin(base + k) * L1);
      leg.thigh.userData.place(hip, knee);
      leg.shin.userData.place(knee, foot);
      leg.thigh.position.z = leg.shin.position.z = i ? -0.06 : 0.06;
    });
  };
  pedal(0);
  g.userData = { wheels, pedal, mats: [ink, helmet.material] };
  return g;
}

function buildSun() {
  const g = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.62, 48, 1, 0, Math.PI), new THREE.MeshBasicMaterial({ color: GOLD, side: THREE.DoubleSide, transparent: true }));
  g.add(disc);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(1.8, 48, 0, Math.PI), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uO: { value: 1 } },
    vertexShader: 'varying vec2 vP; void main(){ vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'uniform float uO; varying vec2 vP; void main(){ float d=length(vP)/1.8; gl_FragColor=vec4(0.83,0.65,0.29, pow(1.0-d,2.5)*0.55*uO);}',
  }));
  g.add(glow);
  const rays = [];
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI * (0.08 + i * 0.105);
    rays.push(Math.cos(a) * 0.8, Math.sin(a) * 0.8, 0, Math.cos(a) * (i % 2 ? 1.05 : 1.2), Math.sin(a) * (i % 2 ? 1.05 : 1.2), 0);
  }
  const rg = new THREE.BufferGeometry();
  rg.setAttribute('position', new THREE.Float32BufferAttribute(rays, 3));
  g.add(new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: GOLD, transparent: true })));
  // horizon line
  const hg = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-6, 0, 0), new THREE.Vector3(5, 0, 0)]);
  g.add(new THREE.Line(hg, new THREE.LineBasicMaterial({ color: ICE, transparent: true, opacity: 0.35 })));
  return g;
}

function buildDust(n) {
  const geo = new THREE.BufferGeometry();
  const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - 0.5) * 40; p[i * 3 + 1] = (Math.random() - 0.3) * 18; p[i * 3 + 2] = -8 - Math.random() * 14; }
  geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  return new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.05, color: '#9cc3ee', transparent: true, opacity: 0.45, depthWrite: false }));
}

export function initHero(canvas, { reducedMotion = false, onReady } = {}) {
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2));
  renderer.setClearColor(NAVY);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(NAVY, 14, 34);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);

  scene.add(new THREE.AmbientLight('#8fb2e0', 0.9));
  const sunLight = new THREE.DirectionalLight('#ffd9a0', 2.2);
  sunLight.position.set(8, 3, 6);
  scene.add(sunLight);

  const world = new THREE.Group();
  scene.add(world);

  const WHEEL_R = 3;
  const wheel = buildWheel(WHEEL_R);
  world.add(wheel.group);

  const river = buildRiver(small ? 34 : 56, 11);
  world.add(river.mesh);
  const sparks = buildSparks(river.curves, small ? 260 : 520);
  world.add(sparks.points);

  const mountains = buildMountains();
  world.add(mountains);

  const sun = buildSun();
  sun.position.set(4.9, -4.4, -1);
  world.add(sun);

  const rider = buildCyclist();
  rider.scale.setScalar(0.8);
  rider.position.set(3.55, -4.4, -0.6);
  world.add(rider);

  const dust = buildDust(small ? 250 : 500);
  scene.add(dust);

  // Layout: on wide screens the mark sits to the right of the headline.
  const layout = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const wide = w / h > 1.15;
    world.position.set(wide ? 5.4 : 1.5, wide ? 0.9 : 5.2, 0);
    world.scale.setScalar(wide ? 0.92 : 0.7);
    camera.position.set(wide ? 1.8 : 0.8, 0, wide ? 17 : 24);
    camera.updateProjectionMatrix();
  };
  layout();
  window.addEventListener('resize', layout);

  // Pointer parallax.
  const target = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  window.addEventListener('pointermove', (e) => {
    target.x = e.clientX / window.innerWidth - 0.5;
    target.y = e.clientY / window.innerHeight - 0.5;
  }, { passive: true });

  // Intro and scroll state, driven from main.js.
  const state = { reveal: reducedMotion ? 1 : 0, scroll: 0 };

  let visible = true, last = performance.now(), t = 0;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 });
  io.observe(canvas);

  const frame = (now) => {
    requestAnimationFrame(frame);
    if (!visible) { last = now; return; }
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    if (!reducedMotion) t += dt;

    cur.x += (target.x - cur.x) * 0.04;
    cur.y += (target.y - cur.y) * 0.04;

    const rv = state.reveal;
    wheel.spokeMat.uniforms.uReveal.value = Math.min(1, rv * 1.6);
    river.mat.uniforms.uReveal.value = Math.max(0, Math.min(1, rv * 1.4 - 0.25));
    wheel.spokeMat.uniforms.uTime.value = t;
    river.mat.uniforms.uTime.value = t;
    wheel.rimMat.opacity = Math.min(1, rv * 2);
    sparks.mat.opacity = Math.max(0, rv - 0.4) * 1.5;
    if (!reducedMotion) sparks.update(dt, Math.max(0.02, rv * 1.4 - 0.25));
    else if (t === 0) { sparks.update(0.016, 1); t = 1e-6; }

    // Wheel rolls as you scroll; scene sinks toward the river.
    const s = state.scroll;
    wheel.group.rotation.z = -t * 0.12 - s * 2.4;
    mountains.position.y = -4.6 - s * 1.5;
    mountains.userData.mats.forEach((m) => { m.opacity = Math.min(1, rv * 1.8); });
    // rider pedals in once the river reaches the sea
    const ra = Math.max(0, Math.min(1, (rv - 0.65) * 3));
    rider.userData.mats.forEach((m) => { m.opacity = ra; });
    rider.visible = ra > 0.01;
    rider.userData.wheels.forEach((w) => { w.rotation.z = -t * 3.2; });
    rider.userData.pedal(-t * 3.2 * 0.75);
    rider.position.x = 3.55 - (1 - ra) * 1.2 + Math.sin(t * 0.4) * 0.08;
    rider.position.y = -4.4 + Math.abs(Math.sin(t * 6)) * 0.01 - s * 0.6;
    sun.position.y = -4.4 + Math.sin(t * 0.3) * 0.03;
    world.rotation.y = cur.x * 0.18;
    world.rotation.x = cur.y * 0.08 + s * 0.15;
    camera.position.y = -s * 2.5;
    camera.lookAt(world.position.x * 0.45, world.position.y * 0.2 - 0.5 - s * 2.5, 0);
    dust.rotation.y = t * 0.01;

    renderer.render(scene, camera);
  };
  // Compile shaders off the main thread where the browser allows it, so the first frame does not freeze the page.
  const begin = () => { last = performance.now(); requestAnimationFrame(frame); onReady?.(); };
  if (renderer.compileAsync) renderer.compileAsync(scene, camera).then(begin, begin);
  else begin();

  return state;
}
