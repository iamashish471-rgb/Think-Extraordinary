import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/* ---------- PBR materials (base colour, roughness, metalness, clearcoat, sheen) ---------- */
const P = (o) => new THREE.MeshPhysicalMaterial(o);
const C = (h) => new THREE.Color(h);

function makeMaterials(g) {
  const girl = g === 'girl';
  return {
    // warm skin: slightly rough, a soft sheen fakes subsurface scattering
    skin: P({ color: 0xe8ac84, roughness: 0.55, sheen: 0.35, sheenRoughness: 0.55, sheenColor: C(0xff8a6a), clearcoat: 0.06, clearcoatRoughness: 0.5 }),
    // hair: glossy clearcoat layer over a rougher base
    hair: P({ color: girl ? 0x3a2112 : 0x24160e, roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.3, sheen: 0.7, sheenRoughness: 0.4, sheenColor: C(0x9a6a45) }),
    // cloth: very rough with strong sheen (fabric fuzz)
    cloth: P({ color: girl ? 0xf53d8b : 0x1f63ee, roughness: 0.88, sheen: 0.6, sheenRoughness: 0.4, sheenColor: C(girl ? 0xff9cc6 : 0x7fb0ff) }),
    cloth2: P({ color: girl ? 0xff7ab0 : 0x1f2a48, roughness: 0.88, sheen: 0.6, sheenRoughness: 0.4, sheenColor: C(girl ? 0xffc2dc : 0x6f84b8) }),
    collar: P({ color: 0xffffff, roughness: 0.85, sheen: 1, sheenRoughness: 0.4, sheenColor: C(0xffffff) }),
    shoe: P({ color: girl ? 0xc0392b : 0x1d2740, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2 }),
    eye: P({ color: 0x1a1f33, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03 }),
    sclera: P({ color: 0xffffff, roughness: 0.25, clearcoat: 0.5, clearcoatRoughness: 0.1 }),
    glint: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    lip: P({ color: 0xb3262f, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2 }),
    mouth: P({ color: 0x4a0f16, roughness: 0.6 }),
    blush: new THREE.MeshStandardMaterial({ color: 0xff8fa3, roughness: 1, transparent: true, opacity: 0.5, depthWrite: false }),
    ribbon: P({ color: 0xff2f80, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
    // real metal: metalness 1, reflects the environment map
    gold: new THREE.MeshStandardMaterial({ color: 0xffc233, metalness: 1, roughness: 0.2 }),
    numeral: P({ color: 0xffffff, roughness: 0.3, clearcoat: 0.5 }),
  };
}

const mesh = (geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, name) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  m.castShadow = true;
  m.receiveShadow = true;
  if (name) m.name = name;
  return m;
};
const sphere = (r, mat, x, y, z, sx, sy, sz, name) => mesh(new THREE.SphereGeometry(r, 40, 28), mat, x, y, z, sx, sy, sz, name);

function buildTrophy(m) {
  const t = new THREE.Group();
  t.name = 'trophy';
  const prof = [[0, 0], [0.32, 0], [0.32, 0.05], [0.26, 0.1], [0.1, 0.16], [0.07, 0.3], [0.12, 0.38], [0.2, 0.45], [0.3, 0.6], [0.36, 0.8], [0.38, 1.0], [0.355, 1.0], [0.33, 0.8], [0.26, 0.62], [0.17, 0.5], [0.1, 0.45], [0, 0.44]].map(([x, y]) => new THREE.Vector2(x, y));
  t.add(mesh(new THREE.LatheGeometry(prof, 56), m.gold, 0, 0, 0, 1, 1, 1, 'cup'));
  for (const s of [-1, 1]) {
    const h = mesh(new THREE.TorusGeometry(0.16, 0.03, 16, 40), m.gold, s * 0.4, 0.78, 0, 1, 1, 1, 'handle');
    t.add(h);
  }
  // the numeral "1"
  const sh = new THREE.Shape();
  sh.moveTo(-0.03, -0.16); sh.lineTo(0.06, -0.16); sh.lineTo(0.06, 0.16); sh.lineTo(0.02, 0.16);
  sh.lineTo(-0.08, 0.08); sh.lineTo(-0.06, 0.04); sh.lineTo(-0.03, 0.07); sh.closePath();
  const one = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false }), m.numeral, 0, 0.7, 0.345, 1, 1, 1, 'one');
  t.add(one);
  return t;
}

function buildArm(m, side, withTrophy) {
  const pivot = new THREE.Group();
  pivot.name = side > 0 ? 'arm_right' : 'arm_left';
  pivot.position.set(side * 0.4, 1.5, 0);
  pivot.add(mesh(new THREE.CapsuleGeometry(0.115, 0.43, 8, 20), m.skin, 0, 0.32, 0));
  pivot.add(mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.26, 32), m.cloth, 0, 0.12, 0, 1, 1, 1, 'sleeve'));
  const fore = new THREE.Group();
  fore.name = 'forearm';
  fore.position.set(0, 0.6, 0);
  fore.add(mesh(new THREE.CapsuleGeometry(0.1, 0.38, 8, 20), m.skin, 0, 0.3, 0));
  fore.add(sphere(0.14, m.skin, 0, 0.63, 0, 1, 1, 1, 'hand'));
  if (withTrophy) {
    const tr = buildTrophy(m);
    tr.scale.setScalar(0.52);
    tr.position.set(0, 0.72, 0);
    fore.add(tr);
    fore.userData.trophy = tr;
  }
  pivot.add(fore);
  pivot.userData.fore = fore;
  return pivot;
}

/** Builds the character. Facing +z. Feet on y = 0. */
export function buildCharacter(g) {
  const girl = g === 'girl';
  const m = makeMaterials(g);
  const root = new THREE.Group();
  root.name = girl ? 'girl' : 'boy';

  // legs + shoes
  for (const s of [-1, 1]) {
    root.add(mesh(new THREE.CapsuleGeometry(0.09, 0.4, 8, 16), m.skin, s * 0.2, 0.3, 0, 1, 1, 1, 'leg'));
    root.add(sphere(0.14, m.shoe, s * 0.2, 0.09, 0.07, 1, 0.62, 1.55, 'shoe'));
  }

  // torso
  if (girl) {
    root.add(mesh(new THREE.CylinderGeometry(0.36, 0.72, 1.05, 56, 1), m.cloth, 0, 1.075, 0, 1, 1, 0.8, 'dress'));
    root.add(mesh(new THREE.TorusGeometry(0.72, 0.04, 14, 64), m.cloth2, 0, 0.56, 0, 1, 0.8, 1, 'hem').rotateX(Math.PI / 2));
    root.add(sphere(0.38, m.cloth, 0, 1.58, 0, 1, 0.55, 0.8, 'shoulders'));
  } else {
    root.add(mesh(new THREE.CylinderGeometry(0.44, 0.47, 0.45, 56, 1), m.cloth2, 0, 0.675, 0, 1, 1, 0.8, 'shorts'));
    root.add(mesh(new THREE.CylinderGeometry(0.38, 0.45, 0.85, 56, 1), m.cloth, 0, 1.225, 0, 1, 1, 0.8, 'shirt'));
    root.add(sphere(0.4, m.cloth, 0, 1.6, 0, 1, 0.5, 0.8, 'shoulders'));
  }
  root.add(mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.32, 32), m.skin, 0, 1.72, 0, 1, 1, 1, 'neck'));
  const collar = mesh(new THREE.TorusGeometry(0.17, 0.04, 14, 40), m.collar, 0, 1.63, 0.02, 1, 1, 1, 'collar');
  collar.rotateX(Math.PI / 2);
  root.add(collar);

  // arms: left waves, right holds the trophy
  const armL = buildArm(m, -1, false);
  const armR = buildArm(m, 1, true);
  root.add(armL, armR);

  // head
  const head = new THREE.Group();
  head.name = 'head';
  head.position.set(0, 2.3, 0);
  root.add(head);
  head.add(sphere(0.52, m.skin, 0, 0, 0, 1, 1.05, 1, 'face'));
  for (const s of [-1, 1]) head.add(sphere(0.09, m.skin, s * 0.51, 0, 0, 0.5, 1, 0.9, 'ear'));
  head.add(sphere(0.045, m.skin, 0, -0.06, 0.51, 1, 1, 1, 'nose'));

  const eyes = new THREE.Group();
  eyes.name = 'eyes';
  for (const s of [-1, 1]) {
    const e = new THREE.Group();
    e.position.set(s * 0.18, 0.04, 0);
    e.add(sphere(0.11, m.sclera, 0, 0, 0.465, 1, 1.1, 0.5, 'sclera'));
    e.add(sphere(0.075, m.eye, 0, 0, 0.5, 1, 1.05, 0.5, 'iris'));
    e.add(sphere(0.022, m.glint, -0.025, 0.035, 0.545, 1, 1, 0.6, 'glint'));
    eyes.add(e);
    const brow = mesh(new THREE.CapsuleGeometry(0.017, 0.1, 4, 10), m.hair, s * 0.18, 0.18, 0.46, 1, 1, 0.8, 'brow');
    brow.rotation.z = Math.PI / 2 + s * 0.12;
    head.add(brow);
    head.add(sphere(0.095, m.blush, s * 0.3, -0.08, 0.4, 1, 0.8, 0.3, 'blush'));
  }
  head.add(eyes);

  // smiling open mouth
  head.add(mesh(new THREE.CircleGeometry(0.11, 40, Math.PI, Math.PI), m.mouth, 0, -0.15, 0.49, 1, 1, 1, 'mouth'));
  const lip = mesh(new THREE.TorusGeometry(0.11, 0.02, 12, 40, Math.PI), m.lip, 0, -0.15, 0.49, 1, 1, 1, 'lip');
  lip.rotation.z = Math.PI;
  head.add(lip);

  // hair
  const capTilt = -0.45;
  const cap = mesh(new THREE.SphereGeometry(girl ? 0.575 : 0.565, 56, 36, 0, Math.PI * 2, 0, girl ? 1.55 : 1.5), m.hair, 0, 0.02, -0.03, 1, 1.02, 1, 'hair');
  cap.rotation.x = capTilt;
  head.add(cap);
  const pig = [];
  if (girl) {
    for (const s of [-1, 1]) {
      const bang = sphere(0.17, m.hair, s * 0.2, 0.31, 0.4, 1, 0.42, 0.6, 'bang');
      bang.rotation.z = s * -0.3;
      head.add(bang);
      const tail = new THREE.Group();
      tail.position.set(s * 0.6, 0.27, -0.06);
      tail.add(sphere(0.19, m.hair, 0, -0.22, 0, 0.9, 1.6, 0.9, 'pigtail'));
      const rib = mesh(new THREE.TorusGeometry(0.1, 0.035, 14, 32), m.ribbon, 0, 0, 0, 1, 1, 1, 'ribbon');
      rib.rotation.x = Math.PI / 2;
      tail.add(rib);
      head.add(tail);
      pig.push(tail);
    }
    head.add(sphere(0.06, m.hair, 0, 0.31, 0.42, 1.6, 0.5, 0.7, 'bang'));
  } else {
    const fringe = sphere(0.2, m.hair, 0.12, 0.31, 0.4, 1.3, 0.4, 0.5, 'fringe');
    fringe.rotation.z = -0.35;
    head.add(fringe);
    const tuft = sphere(0.13, m.hair, 0.1, 0.6, -0.02, 0.8, 1.3, 0.8, 'tuft');
    tuft.rotation.z = -0.4;
    head.add(tuft);
  }

  return { root, head, eyes, armL, armR, pig };
}

/** Mounts an animated, lit 3D character into `container`. Returns { dispose }. */
export function mountCharacter(container, g, opts = {}) {
  const w = container.clientWidth || 260;
  const h = container.clientHeight || 310;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!opts.still });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.pixelRatio || 2));
  renderer.setSize(w, h);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);
  renderer.domElement.style.display = 'block';

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;
  scene.environmentIntensity = 0.8;

  const key = new THREE.DirectionalLight(0xffffff, 1.9);
  key.position.set(1.6, 6, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -3; key.shadow.camera.right = 3; key.shadow.camera.top = 4; key.shadow.camera.bottom = -1;
  key.shadow.radius = 5;
  key.shadow.bias = -0.0006;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffd9a8, 1.3);
  rim.position.set(-4, 3, -3);
  scene.add(rim);

  const floor = new THREE.Mesh(new THREE.CircleGeometry(2.4, 48), new THREE.ShadowMaterial({ opacity: 0.28 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const ch = buildCharacter(g);
  scene.add(ch.root);

  const camera = new THREE.PerspectiveCamera(30, w / h, 0.1, 50);
  camera.position.set(0, 1.6, 6.9);
  camera.lookAt(0, 1.55, 0);

  const still = !!opts.still || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const clock = new THREE.Clock();
  let raf = 0, alive = true;

  const pose = (t) => {
    const k = still ? 0 : 1;
    const intro = still ? 1 : Math.min(1, t / 0.6);
    const ease = 1 - Math.pow(1 - intro, 3);
    ch.root.scale.setScalar(0.6 + 0.4 * ease);
    ch.root.position.y = Math.abs(Math.sin(t * 3.2)) * 0.09 * k;
    ch.root.rotation.y = Math.sin(t * 1.4) * 0.18 * k;
    ch.head.rotation.z = Math.sin(t * 2.1) * 0.05 * k;
    ch.armL.rotation.z = 1.0 + Math.sin(t * 7) * 0.2 * k;
    ch.armL.userData.fore.rotation.z = -0.95 + Math.sin(t * 7 + 1) * 0.28 * k;
    ch.armR.rotation.z = -1.0 + Math.sin(t * 3.2) * 0.06 * k;
    ch.armR.userData.fore.rotation.z = 0.95;
    const tr = ch.armR.userData.fore.userData.trophy;
    if (tr) tr.rotation.y = Math.sin(t * 2) * 0.35 * k;
    ch.pig.forEach((p, i) => { p.rotation.z = Math.sin(t * 4 + i * 1.5) * 0.14 * k; });
    const blink = still ? 1 : (t % 3.2 > 3.08 ? 0.08 : 1);
    ch.eyes.scale.y = blink;
  };

  const frame = () => {
    if (!alive) return;
    pose(clock.getElapsedTime());
    renderer.render(scene, camera);
    if (!still) raf = requestAnimationFrame(frame);
  };
  frame();

  return {
    scene, camera, renderer,
    dispose() {
      alive = false;
      cancelAnimationFrame(raf);
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((mm) => mm.dispose());
      });
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
