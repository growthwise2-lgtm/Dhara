// Scroll-driven 3D ride down the Ganga: stylised terrain of the basin,
// the route as a glowing river, a rider marker and a camera that follows it.
import * as THREE from 'three';
import { ROUTE, STAGES } from './data.js';
import { t as tr } from './i18n.js';

const K = 4; // world units per degree
const LON0 = 83.6, LAT0 = 26.2;
const toXZ = (lat, lon) => new THREE.Vector2((lon - LON0) * K, -(lat - LAT0) * K);
const fromXZ = (x, z) => ({ lon: x / K + LON0, lat: -z / K + LAT0 });

// --- terrain height (world units), stylised, not survey data ---
function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y) { let f = 0, a = 0.5; for (let i = 0; i < 5; i++) { f += a * noise(x, y); x *= 2.03; y *= 2.03; a *= 0.5; } return f; }
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const coastLat = (lon) => (lon >= 87 ? 21.75 : 21.75 - (87 - lon) * 1.1);

export function heightAt(lat, lon) {
  const arc = 30.3 - (lon - 78) * 0.31;           // Himalayan front, NW → SE
  const north = lat - arc;
  const mtn = smooth(-1.1, 1.3, north);
  const ridges = fbm(lon * 1.6, lat * 1.6);
  let h = mtn * (1.2 + ridges * 4.2) * (0.75 + 0.25 * smooth(78, 81, lon));
  // Chota Nagpur plateau, low hills south of the Bihar plains
  const plateau = smooth(25.0, 24.0, lat) * smooth(83.0, 84.5, lon) * smooth(87.8, 87.0, lon);
  h += plateau * (0.25 + fbm(lon * 3, lat * 3) * 0.6);
  // Aravalli / Bundelkhand hint in the south-west
  h += smooth(25.8, 24.0, lat) * smooth(81.5, 79.0, lon) * fbm(lon * 2.5, lat * 2.5) * 0.5;
  // plains texture
  h += 0.04 + fbm(lon * 6, lat * 6) * 0.08;
  // sea
  const sea = smooth(0.1, -0.5, lat - coastLat(lon));
  // Bangladesh delta is low; keep land but flat
  h = h * (1 - sea) - sea * 0.6;
  return h;
}

function lerpColor(stops, h) {
  for (let i = 0; i < stops.length - 1; i++) {
    const [h0, c0] = stops[i], [h1, c1] = stops[i + 1];
    if (h <= h1) return c0.clone().lerp(c1, Math.max(0, (h - h0) / (h1 - h0)));
  }
  return stops[stops.length - 1][1].clone();
}

function dotTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,0.8)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function initJourney(canvas, hud, { reducedMotion = false } = {}) {
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.25 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const DOT = dotTexture();
  const scene = new THREE.Scene();
  const sky = new THREE.Color('#1d3d68');
  scene.background = sky;
  scene.fog = new THREE.Fog(sky, 18, 70);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);

  const hemi = new THREE.HemisphereLight('#cfe3ff', '#2a2316', 1.2);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff1d6', 2.6);
  sun.position.set(-20, 30, 10);
  scene.add(sun);

  // ---------- terrain ----------
  const W = 64, D = 52;
  const SX = small ? 150 : 230, SZ = small ? 122 : 188;
  const geo = new THREE.PlaneGeometry(W, D, SX, SZ);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  const cols = new Float32Array(p.count * 3);
  const snow = new THREE.Color('#f3f7fb'), rock = new THREE.Color('#5d6b7e'), forest = new THREE.Color('#2f5a3e'),
    plain = new THREE.Color('#b59a62'), plainG = new THREE.Color('#7f8a4c'), sand = new THREE.Color('#d8c08a'), seaC = new THREE.Color('#1c4f7a');
  const stops = [[-0.6, seaC], [-0.05, seaC], [0.02, sand], [0.12, plain], [0.6, plainG], [1.2, forest], [2.6, rock], [3.4, snow]];
  for (let i = 0; i < p.count; i++) {
    const { lat, lon } = fromXZ(p.getX(i), p.getZ(i));
    const h = heightAt(lat, lon);
    p.setY(i, h);
    const c = lerpColor(stops, h);
    // greener toward Bengal
    if (h < 0.6 && h > 0) c.lerp(new THREE.Color('#5e8a46'), smooth(85.5, 88.5, lon) * 0.75);
    c.multiplyScalar(0.92 + hash(i, 3) * 0.12);
    cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  const terrain = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95, metalness: 0 }));
  scene.add(terrain);

  // sea surface
  const seaMat = new THREE.MeshStandardMaterial({ color: '#2a6aa3', transparent: true, opacity: 0.85, roughness: 0.35, metalness: 0.1 });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(W, D), seaMat);
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = -0.04;
  scene.add(sea);

  // ---------- route ----------
  const H = (lat, lon) => Math.max(0, heightAt(lat, lon)) + 0.06;
  const pts = ROUTE.map((w) => { const v = toXZ(w.lat, w.lon); return new THREE.Vector3(v.x, H(w.lat, w.lon), v.y); });
  const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.3);
  // Densify and drape on terrain so the river never cuts through hills.
  const dense = [];
  const NS = 900;
  for (let i = 0; i <= NS; i++) {
    const q = curve.getPoint(i / NS);
    const { lat, lon } = fromXZ(q.x, q.z);
    q.y = Math.max(q.y, H(lat, lon));
    dense.push(q);
  }
  const path = new THREE.CatmullRomCurve3(dense);
  const TUBE = small ? 700 : 1200;
  const tube = new THREE.TubeGeometry(path, TUBE, 0.11, 6, false);
  const riverMat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { uTime: { value: 0 }, uProg: { value: 0 }, uC: { value: STAGES.map((s) => new THREE.Color(s.color)) }, uBounds: { value: new THREE.Vector4() } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform float uProg; uniform vec3 uC[4]; uniform vec4 uBounds;
      varying vec2 vUv;
      void main(){
        float u = vUv.x;
        vec3 c = u < uBounds.x ? uC[0] : (u < uBounds.y ? uC[1] : (u < uBounds.z ? uC[2] : uC[3]));
        vec3 water = vec3(0.35,0.68,0.95);
        float flow = 0.5 + 0.5*sin(u*900.0 - uTime*6.0);
        float done = step(u, uProg);
        vec3 col = mix(vec3(0.42,0.5,0.6), mix(water, c, 0.28) * (1.1 + flow*0.3), done);
        float head = smoothstep(0.012, 0.0, abs(u-uProg));
        col += vec3(1.0,0.9,0.6) * head * 1.5;
        gl_FragColor = vec4(col, 0.55 + done*0.45);
      }`,
  });
  scene.add(new THREE.Mesh(tube, riverMat));
  const glowTube = new THREE.TubeGeometry(path, small ? 350 : 600, 0.22, 6, false);
  const glowMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uProg: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'uniform float uProg; varying vec2 vUv; void main(){ float d=step(vUv.x,uProg); gl_FragColor=vec4(0.35,0.65,1.0, d*0.14); }',
  });
  scene.add(new THREE.Mesh(glowTube, glowMat));

  // waypoint → path parameter (by nearest dense index)
  const wpU = ROUTE.map((w, i) => {
    let best = 0, bd = Infinity;
    for (let k = 0; k < dense.length; k++) { const d = dense[k].distanceToSquared(pts[i]); if (d < bd) { bd = d; best = k; } }
    return best / NS;
  });
  // stage boundaries in u
  const stageEndIdx = [6, 15, 22]; // Haridwar, Prayagraj, Bhagalpur
  riverMat.uniforms.uBounds.value.set(wpU[stageEndIdx[0]], wpU[stageEndIdx[1]], wpU[stageEndIdx[2]], 1);

  // Padma channel into Bangladesh: dashed, not ridden
  const farakka = ROUTE.find((w) => w.name === 'Farakka');
  const padma = [[farakka.lat, farakka.lon], [24.4, 88.6], [24.05, 89.3], [23.8, 89.9]].map(([la, lo]) => { const v = toXZ(la, lo); return new THREE.Vector3(v.x, Math.max(0, heightAt(la, lo)) + 0.08, v.y); });
  const padmaGeo = new THREE.BufferGeometry().setFromPoints(new THREE.CatmullRomCurve3(padma).getPoints(60));
  const padmaLine = new THREE.Line(padmaGeo, new THREE.LineDashedMaterial({ color: '#9cc6ee', dashSize: 0.25, gapSize: 0.2, transparent: true, opacity: 0.7 }));
  padmaLine.computeLineDistances();
  scene.add(padmaLine);

  // city pins
  const pinGeo = new THREE.CylinderGeometry(0.035, 0.035, 1, 6);
  pinGeo.translate(0, 0.5, 0);
  const pinMat = new THREE.MeshBasicMaterial({ color: '#f1d79a' });
  const capGeo = new THREE.SphereGeometry(0.12, 12, 8);
  const labels = [];
  const labelLayer = hud.labels;
  ROUTE.forEach((w, i) => {
    const big = !!w.major;
    const pin = new THREE.Mesh(pinGeo, pinMat);
    pin.scale.y = big ? 1.1 : 0.5;
    pin.position.copy(pts[i]);
    scene.add(pin);
    const cap = new THREE.Mesh(capGeo, new THREE.MeshBasicMaterial({ color: big ? '#ffd27a' : '#e9eef5' }));
    cap.scale.setScalar(big ? 1 : 0.6);
    cap.position.copy(pts[i]).add(new THREE.Vector3(0, pin.scale.y, 0));
    scene.add(cap);
    if (i === 1 || i === 5 || w.name === 'Farakka') return; // keep labels uncluttered
    const el = document.createElement('div');
    el.className = 'map-label' + (big ? ' is-major' : '');
    el.innerHTML = `<b>${w.name}</b><span>Day ${w.day}</span>`;
    labelLayer.appendChild(el);
    labels.push({ el, pos: cap.position.clone().add(new THREE.Vector3(0, 0.25, 0)), u: wpU[i] });
  });

  // rider marker
  const rider = new THREE.Group();
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), new THREE.MeshBasicMaterial({ color: '#fff3d0' }));
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.36, 40), new THREE.MeshBasicMaterial({ color: '#ffcf6a', transparent: true, side: THREE.DoubleSide }));
  halo.rotation.x = -Math.PI / 2;
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: DOT, color: '#ffd27a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.scale.setScalar(0.9);
  rider.add(core, halo, glow);
  const light = new THREE.PointLight('#ffd48a', 6, 4);
  rider.add(light);
  scene.add(rider);

  // weather: snow (stage A) and rain (stage D)
  const makeWeather = (n, color, size) => {
    const g = new THREE.BufferGeometry();
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = (Math.random() - 0.5) * 18; a[i * 3 + 1] = Math.random() * 10; a[i * 3 + 2] = (Math.random() - 0.5) * 18; }
    g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    const m = new THREE.PointsMaterial({ color, size, map: DOT, transparent: true, opacity: 0, depthWrite: false });
    const pts = new THREE.Points(g, m);
    scene.add(pts);
    return { pts, a, g, m, n };
  };
  const snowFx = makeWeather(small ? 500 : 1100, '#ffffff', 0.09);
  const rainFx = makeWeather(small ? 600 : 1300, '#a9d3ff', 0.06);

  // ---------- scroll → ride ----------
  // Each stage gets an equal share of the scroll, so the mountains get as much time as the plains.
  const KM = ROUTE.map((w) => w.km);
  const STAGE_KM = [-18, 396, 1223, 1937, 2538];
  const kmFromRide = (r) => { // r in 0..1 across four stages
    const s = Math.min(3, Math.floor(r * 4)); const f = r * 4 - s;
    return STAGE_KM[s] + (STAGE_KM[s + 1] - STAGE_KM[s]) * f;
  };
  const sampleAtKm = (km) => {
    let i = 0;
    while (i < ROUTE.length - 2 && KM[i + 1] <= km) i++;
    const a = ROUTE[i], b = ROUTE[i + 1];
    const f = b.km === a.km ? 1 : Math.max(0, Math.min(1, (km - a.km) / (b.km - a.km)));
    return {
      u: wpU[i] + (wpU[i + 1] - wpU[i]) * f,
      el: a.el + (b.el - a.el) * f,
      day: Math.round(a.day + (b.day - a.day) * f),
      place: f < 0.5 ? a.name : b.name,
      stage: b.s,
    };
  };

  const skyStops = [new THREE.Color('#5d7fa6'), new THREE.Color('#c4a06a'), new THREE.Color('#b8704c'), new THREE.Color('#5f8a78'), new THREE.Color('#0f2b55')];
  const fogNear = [10, 16, 14, 14, 40];

  const state = { progress: 0 };
  let sm = 0; // smoothed progress
  const camPos = new THREE.Vector3(0, 40, 40), camLook = new THREE.Vector3();
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), tan = new THREE.Vector3();
  const overviewPos = new THREE.Vector3(2, 46, 30), overviewLook = new THREE.Vector3(1, 0, -1);
  const fmt = new Intl.NumberFormat('en-IN');

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 60 : 45;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  let visible = false, t = 0, last = performance.now();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 }).observe(canvas);
  let lastHud = '';

  const frame = (now) => {
    requestAnimationFrame(frame);
    const rawDt = Math.max(0, Math.min(1, (now - last) / 1000));
    const dt = Math.min(0.05, rawDt);
    last = now;
    if (!visible) return;
    if (!reducedMotion) t += dt;
    const ease = (rate) => (reducedMotion ? 1 : 1 - Math.exp(-rawDt * rate));
    sm += (state.progress - sm) * ease(6);

    // 0..0.08 overview, 0.08..0.9 ride, 0.9..1 pull back to overview
    const P = sm;
    const ride = Math.max(0, Math.min(1, (P - 0.08) / 0.82));
    const km = kmFromRide(ride);
    const s = sampleAtKm(km);
    const u = s.u;
    riverMat.uniforms.uProg.value = P < 0.08 ? 0 : u;
    glowMat.uniforms.uProg.value = riverMat.uniforms.uProg.value;
    riverMat.uniforms.uTime.value = t;

    path.getPoint(Math.min(0.999, u), tmp);
    rider.position.copy(tmp).add(new THREE.Vector3(0, 0.12, 0));
    halo.scale.setScalar(1 + Math.sin(t * 4) * 0.15);

    // chase camera: low and close in the mountains, higher over the plains
    path.getPoint(Math.min(1, u + 0.035), tmp2);
    tan.subVectors(tmp2, tmp).normalize();
    const mtn = s.stage === 0;
    const alt = mtn ? 3.4 : 5.2;
    const back = mtn ? 5.2 : 7.5;
    const side = new THREE.Vector3().crossVectors(tan, new THREE.Vector3(0, 1, 0)).normalize(); // to the rider's right
    const wideScreen = canvas.clientWidth / canvas.clientHeight > 1;
    const chasePos = new THREE.Vector3().copy(tmp).addScaledVector(tan, -back).addScaledVector(side, wideScreen ? -1.2 : 0)
      .add(new THREE.Vector3(0, alt + tmp.y * 0.65, 0));
    const chaseLook = new THREE.Vector3().copy(tmp).addScaledVector(tan, 2.2).addScaledVector(side, wideScreen ? -2.6 : 0);
    if (!wideScreen) chaseLook.y -= 1.2;
    const inW = smooth(0.0, 0.1, P), outW = smooth(0.88, 0.98, P);
    const w = inW * (1 - outW);
    const desiredPos = overviewPos.clone().lerp(chasePos, w);
    const desiredLook = overviewLook.clone().lerp(chaseLook, w);
    const k = ease(3.5);
    camPos.lerp(desiredPos, k);
    camLook.lerp(desiredLook, k);
    camera.position.copy(camPos);
    camera.lookAt(camLook);

    // sky grade by stage, eased between neighbours
    const sf = Math.max(0, Math.min(4, ride * 4 - 0.5));
    const si = Math.min(3, Math.floor(sf)), sfrac = sf - si;
    sky.copy(skyStops[si]).lerp(skyStops[si + 1], si === 3 ? 0 : sfrac);
    if (outW > 0) sky.lerp(skyStops[4], outW);
    if (inW < 1) sky.lerp(skyStops[4], 1 - inW);
    scene.fog.color.copy(sky);
    scene.fog.near = THREE.MathUtils.lerp(fogNear[Math.min(3, si)], 40, Math.max(1 - inW, outW));
    scene.fog.far = scene.fog.near + 45;
    sun.color.setHSL(0.1, 0.6 + (s.stage === 2 ? 0.3 : 0), 0.85);

    // weather
    const snowA = w * (1 - smooth(0.17, 0.3, ride));
    const rainA = w * smooth(0.8, 0.9, ride);
    const fall = (fx, speed, alpha) => {
      fx.m.opacity = alpha * 0.85;
      fx.pts.visible = alpha > 0.01;
      if (!fx.pts.visible) return;
      fx.pts.position.set(camPos.x, camPos.y - 6, camPos.z);
      for (let i = 0; i < fx.n; i++) { fx.a[i * 3 + 1] -= speed * dt; if (fx.a[i * 3 + 1] < 0) fx.a[i * 3 + 1] += 10; }
      fx.g.attributes.position.needsUpdate = true;
    };
    fall(snowFx, 1.2, snowA);
    fall(rainFx, 14, rainA);

    // labels
    const halfW = canvas.clientWidth / 2, halfH = canvas.clientHeight / 2;
    for (const L of labels) {
      tmp.copy(L.pos).project(camera);
      const dist = camera.position.distanceTo(L.pos);
      const on = tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1 && (w < 0.5 ? L.el.classList.contains('is-major') : dist < 30);
      L.el.style.opacity = on ? (L.u <= u + 0.002 || w < 0.5 ? 1 : 0.55) : 0;
      if (on) L.el.style.transform = `translate(${(tmp.x * halfW + halfW).toFixed(1)}px, ${(-tmp.y * halfH + halfH).toFixed(1)}px)`;
    }

    // HUD
    const shownKm = P < 0.08 ? 0 : (P > 0.9 ? 2538 : Math.max(0, Math.round(km)));
    const key = `${s.day}|${shownKm}|${Math.round(s.el)}|${s.place}|${document.documentElement.lang}`;
    if (key !== lastHud) {
      lastHud = key;
      hud.day.textContent = P > 0.9 ? 31 : s.day;
      hud.km.textContent = fmt.format(shownKm);
      hud.el.textContent = fmt.format(P > 0.9 ? 0 : Math.round(s.el / 10) * 10);
      hud.place.textContent = tr(P > 0.9 ? 'Gangasagar' : P < 0.08 ? 'Gaumukh' : s.place);
    }
    hud.bar.style.transform = `scaleX(${P.toFixed(4)})`;

    renderer.render(scene, camera);
  };
  requestAnimationFrame(frame);
  return state;
}
