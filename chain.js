/* ================= OBS Bösel – 3D chrome chain through the whole page =================
   One link = TorusGeometry stretched on Y, copied with one InstancedMesh.
   Links follow a CatmullRomCurve3 through every section; scroll pulls the chain along.
   Every 2nd link is turned 90° so they interlock. Colour follows the current section. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('gl');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = innerWidth < 800;
const withSphere = document.body.dataset.sphere === 'on';
const seed = [...location.pathname].reduce((a, c) => a + c.charCodeAt(0), 7); // each page gets its own path

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
renderer.setClearColor(0x000000, 0);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.72;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const FOV = 35, CAMZ = 22;
const camera = new THREE.PerspectiveCamera(FOV, innerWidth / innerHeight, 0.1, 200);
camera.position.z = CAMZ;

const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(5, 8, 10); scene.add(key);
const rim = new THREE.PointLight(0xffffff, 60, 40); scene.add(rim);
scene.add(new THREE.AmbientLight(0xffffff, .2));

const linkGeo = new THREE.TorusGeometry(0.5, 0.12, 14, 36);
const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.2, envMapIntensity: 1.2 });

const S = mobile ? 0.55 : 0.62;
const PITCH = 1.216 * S;
const scl = new THREE.Vector3(S, S * 1.6, S);

let curve, L = 1, N = 0, chain, k = 1, builtFor = 0;
const visH = () => 2 * CAMZ * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
const rand = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

function buildChain() {
  const vh = visH(), vw = vh * camera.aspect;
  k = vh / innerHeight;
  builtFor = document.documentElement.scrollHeight;
  const pageH = builtFor * k;
  const r = rand(seed);
  const pts = withSphere
    ? [new THREE.Vector3(-vw * .2, vh * 1.2, -6), new THREE.Vector3(0, .9, 0)]
    : [new THREE.Vector3(vw * .7, vh * .9, -4), new THREE.Vector3(vw * .25, vh * .1, -2)];
  let y = -vh * .35, side = withSphere ? 1 : -1;
  while (y > -pageH - vh) {
    pts.push(new THREE.Vector3(side * vw * (.26 + r() * .16), y, -5 + r() * 7));
    y -= vh * (.45 + r() * .2); side *= -1;
  }
  curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  L = curve.getLength();
  N = Math.min(Math.floor(L / PITCH), mobile ? 500 : 1100);
  if (chain) { scene.remove(chain); chain.dispose(); }
  chain = new THREE.InstancedMesh(linkGeo, mat, N);
  chain.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  chain.frustumCulled = false;
  scene.add(chain);
}

/* ---- optional hero sphere made of links ---- */
const SPH = withSphere ? (mobile ? 120 : 170) : 0, R = mobile ? 2.1 : 2.7;
const sphere = new THREE.InstancedMesh(linkGeo, mat, Math.max(1, SPH));
sphere.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
const sphereGroup = new THREE.Group(); sphereGroup.add(sphere); sphereGroup.position.y = .9;
if (withSphere) scene.add(sphereGroup);
const sphData = [];
{
  const Z = new THREE.Vector3(0, 0, 1), ga = Math.PI * (3 - Math.sqrt(5)), r = rand(3);
  for (let i = 0; i < SPH; i++) {
    const yy = 1 - (i / (SPH - 1)) * 2, rr = Math.sqrt(1 - yy * yy), th = ga * i;
    const n = new THREE.Vector3(Math.cos(th) * rr, yy, Math.sin(th) * rr);
    const q = new THREE.Quaternion().setFromUnitVectors(Z, n);
    q.premultiply(new THREE.Quaternion().setFromAxisAngle(n, r() * Math.PI));
    sphData.push({ n, q, ph: r() * 6.28 });
  }
}

const M = new THREE.Matrix4(), P = new THREE.Vector3(), T = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion();
const Y = new THREE.Vector3(0, 1, 0), sSph = new THREE.Vector3();

let mouseX = 0, mouseY = 0, smooth = scrollY, vel = 0, drift = 0;
addEventListener('pointermove', e => { mouseX = e.clientX / innerWidth - .5; mouseY = e.clientY / innerHeight - .5; });
const tint = new THREE.Color('#ffffff'), tgt = new THREE.Color();

function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  buildChain();
}
addEventListener('resize', resize);
// page grows when images/fonts load -> rebuild path so the chain reaches the bottom
new ResizeObserver(() => { if (Math.abs(document.documentElement.scrollHeight - builtFor) > 50) buildChain(); }).observe(document.body);
resize();

const clock = new THREE.Clock();
function frame() {
  const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
  const prev = smooth;
  smooth += (scrollY - smooth) * .12;
  vel += ((smooth - prev) - vel) * .1;

  camera.position.y = -scrollY * k;
  camera.position.x += (mouseX * 1.2 - camera.position.x) * .05;
  camera.lookAt(camera.position.x * .5, camera.position.y, 0);

  tgt.set(window.__tint || '#ffffff');
  tint.lerp(tgt, .05);
  mat.color.copy(tint); key.color.copy(tint); rim.color.copy(tint);
  rim.position.set(Math.sin(t * .6) * 8, camera.position.y + 4, 8);

  if (!reduce) drift += dt * .35;
  const offset = ((smooth * k * .9 + drift) / L) % 1;
  for (let i = 0; i < N; i++) {
    const u = ((i / N) + offset + 1) % 1;
    curve.getPointAt(u, P); curve.getTangentAt(u, T);
    Q.setFromUnitVectors(Y, T);
    if (i & 1) { Q2.setFromAxisAngle(T, Math.PI / 2); Q.premultiply(Q2); }
    M.compose(P, Q, scl); chain.setMatrixAt(i, M);
  }
  chain.instanceMatrix.needsUpdate = true;

  if (withSphere) {
    const hp = Math.min(1, scrollY / innerHeight);
    sphereGroup.rotation.y += dt * (.25 + Math.abs(vel) * .02);
    sphereGroup.rotation.x += ((mouseY * .6 + hp * .8) - sphereGroup.rotation.x) * .05;
    sphereGroup.rotation.z = mouseX * -.3;
    const s2 = S * .78;
    for (let i = 0; i < SPH; i++) {
      const d = sphData[i];
      const rad = R * (1 + hp * hp * 1.6 * (.6 + .4 * Math.sin(d.ph))) + Math.sin(t * 1.5 + d.ph) * .04;
      P.copy(d.n).multiplyScalar(rad);
      sSph.set(s2, s2 * 1.6, s2).multiplyScalar(1 - hp * .5);
      M.compose(P, d.q, sSph); sphere.setMatrixAt(i, M);
    }
    sphere.instanceMatrix.needsUpdate = true;
    sphere.visible = hp < .999;
  }

  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
frame();
