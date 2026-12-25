// The Exhibition Hall in Three.js: a vaulted gallery with arched, lit niches, thick bronze frames
// standing on the floor, and polished stone that reflects them.
// Lighting is mostly baked into textures (niche glow, cove wash, ceiling lamps), so there are only a
// few real lights. It never runs its own loop: the page's loop calls frame(), which renders only when something moved.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { segment } from './timeline';

/** `phones`: phone apps stand as two phones; each is its screen's [left, top, right, bottom] in the 1600×1000 picture. */
export type Exhibit = { n: string; title: string; image: string; hue: string; phones?: number[][] };

// The hall's measurements, in metres.
const GAP = 11; // between exhibits: far enough that the next frame sits small and deep, clear of the title
const FIRST_Z = -5;
const SIDE_X = 2.35; // frames stand off the centre line, alternating sides
const TURN = 0.5; // radians each frame turns toward the entrance
const W = 3.6;
const H = 2.25; // the screen, 16:10
const BORDER = 0.26; // frame thickness, face on
const DEPTH = 0.34; // frame thickness, front to back
const BASE_H = 0.22; // the low plinth it stands on
const FRAME_Y = BASE_H + BORDER + H / 2;
const EYE_Y = 1.65;
const HALL_W = 9; // between the arched wall faces
const NICHE = 0.45; // how deep the arches are recessed
const WALL_H = 3.3; // where the vault springs
const RISE = 1.4; // vault height above that
const BAY = 4; // one arch per bay
const R = HALL_W / 2 + NICHE;
const PHONE_H = 2.5; // a standing phone's screen
const BEZEL = 0.06;
const BEND = 0.006; // how sharply the corridor curves away: sideways metres per metre² ahead
/** Sideways shift the bend gives a point dz metres from the camera (negative is ahead). */
const bendX = (dz: number) => BEND * Math.min(dz, 0) ** 2;

export function createHall(canvas: HTMLCanvasElement, exhibits: Exhibit[], opts: { still: boolean }) {
  const n = exhibits.length;
  const small = innerWidth < 760;
  const START_Z = 6;
  const hallStart = START_Z + 2;
  const bays = Math.ceil((hallStart - (FIRST_Z - (n - 1) * GAP - 9)) / BAY);
  const END_Z = hallStart - bays * BAY;
  const length = bays * BAY;
  const midZ = (hallStart + END_Z) / 2;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;

  const scene = new THREE.Scene();
  const air = new THREE.Color('#1f130c');
  scene.background = air;
  scene.fog = new THREE.Fog(air, 13, 44);
  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 90);

  scene.add(new THREE.HemisphereLight('#f3d2b0', '#20120a', 0.35));
  // A low warm key from the entrance side: gives pillars and arches a lit face and a shadowed one.
  const key = new THREE.DirectionalLight('#ffd6aa', 0.9);
  key.position.set(-4, 6, 5);
  scene.add(key);
  // Two warm lamps that travel just ahead of the camera: light falls off around you as you walk.
  const near = new THREE.PointLight('#ffc896', 13, 13, 1.5);
  const ahead = new THREE.PointLight('#ffbb85', 26, 16, 1.5);
  scene.add(near, ahead);

  // Metal needs something to reflect, or bronze renders black.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  // The hall's own light, and each project's: hues scaled to full strength so a purple room is as lit as an orange one.
  const warm = new THREE.Color('#ffa05a');
  const moods = exhibits.map((ex) => {
    const c = new THREE.Color(ex.hue);
    return c.multiplyScalar(1 / Math.max(c.r, c.g, c.b)).lerp(warm, 0.05); // still the same warm building
  });
  const mood = new THREE.Color();
  /** Everything that takes the room's colour: `mix` is how far it leaves its own. */
  const tinted: { color: THREE.Color; own: THREE.Color; mix: number }[] = [];
  const tints = (color: THREE.Color, mix: number) => tinted.push({ color, own: color.clone(), mix });
  tints(near.color, 0.6);
  tints(ahead.color, 0.6);

  const textures: THREE.Texture[] = [];
  const keep = <T extends THREE.Texture>(t: T) => (textures.push(t), t);
  const glow = keep(radialTexture());

  /** One InstancedMesh for many copies of the same piece: one draw call. */
  const many = (geo: THREE.BufferGeometry, mat: THREE.Material, placements: THREE.Matrix4[]) => {
    const m = new THREE.InstancedMesh(geo, mat, placements.length);
    placements.forEach((x, i) => m.setMatrixAt(i, x));
    scene.add(m);
    return m;
  };
  const at = (x: number, y: number, z: number, ry = 0, rx = 0, sx = 1, sy = 1, sz = 1) =>
    new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0)),
      new THREE.Vector3(sx, sy, sz),
    );
  const bayCentres = Array.from({ length: bays }, (_, k) => hallStart - (k + 0.5) * BAY);
  const bayEdges = Array.from({ length: bays + 1 }, (_, k) => hallStart - k * BAY);

  // ---- Walls: a lit niche behind every arch ----
  const nicheBack = new THREE.MeshStandardMaterial({
    color: '#6a4a36',
    roughness: 0.9,
    map: keep(plasterTexture(bays * 2, 2)),
    emissive: '#ffffff',
    emissiveMap: keep(nicheTexture(bays)),
    emissiveIntensity: 0.42,
  });
  tints(nicheBack.emissive, 1);
  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(length, WALL_H, bays * 3, 1), nicheBack);
    wall.rotation.y = -side * Math.PI / 2;
    wall.position.set(side * R, WALL_H / 2, midZ);
    scene.add(wall);
  }

  // The wall face with an arched opening in each bay, extruded so the niche has depth.
  const face = new THREE.Shape([
    new THREE.Vector2(-BAY / 2, 0),
    new THREE.Vector2(BAY / 2, 0),
    new THREE.Vector2(BAY / 2, WALL_H),
    new THREE.Vector2(-BAY / 2, WALL_H),
  ]);
  const a = (BAY - 1.1) / 2;
  const spring = WALL_H - 0.4 - a;
  const arch = new THREE.Path();
  arch.moveTo(-a, 0.2);
  arch.lineTo(a, 0.2);
  arch.lineTo(a, spring);
  arch.absarc(0, spring, a, 0, Math.PI, false);
  arch.lineTo(-a, 0.2);
  face.holes.push(arch);
  const plaster = new THREE.MeshStandardMaterial({ color: '#8a6650', roughness: 0.85, map: keep(plasterTexture(0.35, 0.35)) });
  const trim = new THREE.MeshStandardMaterial({ color: '#76523b', roughness: 0.7, map: keep(plasterTexture(0.5, 0.5)) });
  const faces: THREE.Matrix4[] = [];
  const pilasters: THREE.Matrix4[] = [];
  const capitals: THREE.Matrix4[] = [];
  for (const side of [-1, 1]) {
    for (const z of bayCentres) faces.push(at(side * R, 0, z, -side * Math.PI / 2));
    for (const z of bayEdges) {
      pilasters.push(at(side * (HALL_W / 2 + NICHE / 2 - 0.08), WALL_H / 2, z));
      capitals.push(at(side * (HALL_W / 2 + NICHE / 2 - 0.12), WALL_H - 0.1, z));
    }
  }
  many(new THREE.ExtrudeGeometry(face, { depth: NICHE, bevelEnabled: false, curveSegments: 20 }), plaster, faces);
  many(new THREE.BoxGeometry(NICHE + 0.16, WALL_H, 0.7), trim, pilasters);
  many(new THREE.BoxGeometry(NICHE + 0.3, 0.2, 0.9), trim, capitals);

  // Ledges catch light from the concealed strips; a little emission keeps their undersides from going black.
  const ledge = new THREE.MeshStandardMaterial({ color: '#9a7458', roughness: 0.85, emissive: '#6a3c20', emissiveIntensity: 0.55 });
  tints(ledge.emissive, 0.35);
  // Cornice along the top of each wall, with a hidden light strip washing the vault.
  for (const side of [-1, 1]) {
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, length, 1, 1, bays * 3), ledge);
    cornice.position.set(side * (HALL_W / 2 - 0.05), WALL_H + 0.08, midZ);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, length, 1, 1, bays * 3), new THREE.MeshBasicMaterial({ color: '#c98d5c' }));
    strip.position.set(side * (HALL_W / 2 - 0.27), WALL_H + 0.17, midZ);
    // A second, higher soffit step with its own concealed strip: the layered ceiling of the reference.
    const soffit = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.1, length, 1, 1, bays * 3), ledge);
    soffit.position.set(side * (HALL_W / 2 - 0.25), WALL_H + 0.5, midZ);
    const strip2 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, length, 1, 1, bays * 3), new THREE.MeshBasicMaterial({ color: '#b98256' }));
    strip2.position.set(side * (HALL_W / 2 - 0.58), WALL_H + 0.57, midZ);
    scene.add(cornice, strip, soffit, strip2);
    tints(strip.material.color, 0.6);
    tints(strip2.material.color, 0.6);
  }

  // ---- Ceiling: a flattened barrel vault, ribs at every bay, recessed lamps ----
  const vault = new THREE.Mesh(
    new THREE.CylinderGeometry(R, R, length, 56, bays * 3, true, -Math.PI / 2, Math.PI),
    new THREE.MeshStandardMaterial({
      color: '#6d4f3e',
      roughness: 0.9,
      side: THREE.BackSide,
      map: keep(plasterTexture(8, bays)),
      emissive: '#ffffff',
      emissiveMap: keep(vaultTexture()),
      emissiveIntensity: 0.36,
    }),
  );
  tints(vault.material.emissive, 0.96);
  vault.rotation.x = -Math.PI / 2;
  vault.scale.z = RISE / R;
  vault.position.set(0, WALL_H, midZ);
  scene.add(vault);

  many(
    new THREE.TorusGeometry(R - 0.1, 0.12, 8, 56, Math.PI),
    plaster, // same plaster as the vault: a moulding, not a dark band across the ceiling
    bayEdges.filter((_, k) => k % 3 === 0).map((z) => at(0, WALL_H, z, 0, 0, 1, RISE / R, 1)),
  );

  const vaultY = (x: number) => WALL_H + RISE * Math.sqrt(1 - (x / R) ** 2);
  const lampX = 2.3;
  const lamps: THREE.Matrix4[] = [];
  const halos: THREE.Matrix4[] = [];
  for (const z of bayCentres) {
    for (const x of [-lampX, lampX]) {
      lamps.push(at(x, vaultY(x) - 0.06, z, 0, Math.PI / 2));
      halos.push(at(x, vaultY(x) - 0.08, z, 0, Math.PI / 2));
    }
  }
  many(new THREE.CircleGeometry(0.11, 20), new THREE.MeshBasicMaterial({ color: '#fff1dc', toneMapped: false }), lamps);
  many(new THREE.PlaneGeometry(1.4, 1.4), additive('#ffb46e', 0.35, glow), halos);
  // Warm pools of light on the floor under each downlight.
  const pools = additive('#ffb878', 0.22, glow);
  tints(pools.color, 0.8);
  many(
    new THREE.PlaneGeometry(3.2, 3.2),
    pools,
    bayCentres.flatMap((z) => [-lampX, lampX].map((x) => at(x, 0.012, z, 0, -Math.PI / 2))),
  );

  // ---- The far doorway, glowing on into the next room ----
  const endWall = new THREE.Mesh(new THREE.PlaneGeometry(2 * R, WALL_H + RISE), plaster);
  endWall.position.set(0, (WALL_H + RISE) / 2, END_Z);
  scene.add(endWall);
  const doorShape = new THREE.Shape();
  doorShape.moveTo(-1.3, 0);
  doorShape.lineTo(1.3, 0);
  doorShape.lineTo(1.3, 2.6);
  doorShape.absarc(0, 2.6, 1.3, 0, Math.PI, false);
  doorShape.lineTo(-1.3, 0);
  const door = new THREE.Mesh(new THREE.ShapeGeometry(doorShape, 24), new THREE.MeshBasicMaterial({ color: '#ffb877', toneMapped: false }));
  door.position.set(0, 0, END_Z + 0.02);
  scene.add(door);
  const doorLight = new THREE.PointLight('#ff9a55', 30, 16, 1.4);
  doorLight.position.set(0, 2, END_Z + 1.5);
  scene.add(doorLight);

  // ---- Polished stone floor: a mirror under a tinted, see-through slab ----
  const reflectRes = small ? 256 : 512; // low resolution on purpose: a softer, slightly blurred reflection
  const mirror = new Reflector(new THREE.PlaneGeometry(2 * R + 16, length), {
    textureWidth: reflectRes,
    textureHeight: reflectRes,
    color: 0x474747,
  });
  mirror.rotation.x = -Math.PI / 2;
  mirror.position.set(0, 0, midZ);
  scene.add(mirror);
  const slab = new THREE.Mesh(
    new THREE.PlaneGeometry(2 * R, length, 1, bays * 3),
    new THREE.MeshStandardMaterial({ color: '#6e4c37', roughness: 0.45, transparent: true, opacity: 0.9, map: keep(marbleTexture(3, length / 6)) }),
  );
  slab.rotation.x = -Math.PI / 2;
  slab.position.set(0, 0.005, midZ);
  scene.add(slab);

  // ---- State ----
  let progress = 0;
  let viewAspect = 0;
  let dirty = true;
  const PUSH = 0.7; // metres the camera eases forward while you linger at a frame, so scrolling never feels dead
  const fwd = new THREE.Vector3();
  const arrive = new THREE.Vector3();
  let hovered = -1;
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  const tmpPos = new THREE.Vector3();
  const tmpLook = new THREE.Vector3();
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  // ---- The exhibits ----
  const bronze = new THREE.MeshStandardMaterial({ color: '#8a5c34', metalness: 0.75, roughness: 0.34, envMap: env, envMapIntensity: 0.55 });
  const darkBronze = new THREE.MeshStandardMaterial({ color: '#3d2615', metalness: 0.6, roughness: 0.45, envMap: env, envMapIntensity: 0.4 });
  const phoneBody = new THREE.MeshStandardMaterial({ color: '#17120f', metalness: 0.7, roughness: 0.3, envMap: env, envMapIntensity: 0.8 });
  const plinthMat = new THREE.MeshStandardMaterial({ color: '#24150d', roughness: 0.5 });
  const loader = new THREE.TextureLoader();
  const stops: { pos: THREE.Vector3; look: THREE.Vector3; side: number; lamp: THREE.Vector3 }[] = [];
  const screens: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = [];
  const groups: THREE.Group[] = [];
  const glows: THREE.MeshBasicMaterial[][] = [];
  const sizes: { ow: number; oh: number }[] = [];
  const peaks: number[] = []; // each screen's full brightness

  /** (Re)build exhibit i's frame around a screen of this aspect ratio, so a screenshot is never stretched. */
  function fit(i: number, aspect: number) {
    const g = groups[i];
    for (const c of [...g.children]) {
      if (c.userData.keep) continue;
      g.remove(c);
      (c as THREE.Mesh).geometry.dispose();
    }
    const screen = screens[i];
    screen.geometry.dispose();
    let ow: number;
    let oh: number;
    let centreY: number;
    const phones = exhibits[i].phones;
    if (phones) {
      const widths = phones.map(([x0, y0, x1, y1]) => (PHONE_H * (x1 - x0)) / (y1 - y0));
      const gap = 0.34;
      ow = widths[0] + widths[1] + 4 * BEZEL + gap;
      oh = PHONE_H + 2 * BEZEL;
      centreY = BASE_H + oh / 2;
      screen.position.z = 0;
      // Both screens are one mesh, cut from the same picture, so picking and dimming work as for a frame.
      screen.geometry = mergeGeometries(phones.map(([x0, y0, x1, y1], k) => {
        const w = widths[k];
        const s = k ? 1 : -1;
        const place = at(s * (w / 2 + BEZEL + gap / 2), 0, k ? 0 : 0.22, -s * 0.16); // turned a little toward each other
        const body = new THREE.ExtrudeGeometry(roundedRect(w + 2 * BEZEL, oh, 0.17 + BEZEL), {
          depth: 0.1, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 10,
        });
        g.add(new THREE.Mesh(body.applyMatrix4(place), phoneBody));
        const glass = new THREE.ShapeGeometry(roundedRect(w, PHONE_H, 0.17), 10);
        const uv = glass.attributes.uv; // starts as the shape's own x, y
        for (let j = 0; j < uv.count; j++) {
          uv.setXY(j, (x0 + (uv.getX(j) / w + 0.5) * (x1 - x0)) / 1600, 1 - (y0 + (0.5 - uv.getY(j) / PHONE_H) * (y1 - y0)) / 1000);
        }
        return glass.translate(0, 0, 0.12).applyMatrix4(place);
      }));
    } else {
      // Landscape screens share a height; tall phone screens get a little more; very wide ones are capped.
      let h = aspect < 1 ? 2.7 : H;
      let w = h * aspect;
      if (w > 4.1) {
        w = 4.1;
        h = w / aspect;
      }
      ow = w + 2 * BORDER;
      oh = h + 2 * BORDER;
      centreY = BASE_H + BORDER + h / 2;
      // A deep frame: a dark body, a raised bronze moulding, the screen set back inside it.
      g.add(new THREE.Mesh(new THREE.BoxGeometry(ow, oh, DEPTH), darkBronze));
      for (const s of [-1, 1]) {
        const top = new THREE.Mesh(new THREE.BoxGeometry(ow, BORDER, 0.08), bronze);
        top.position.set(0, s * (h / 2 + BORDER / 2), DEPTH / 2 + 0.04);
        const edge = new THREE.Mesh(new THREE.BoxGeometry(BORDER, h, 0.08), bronze);
        edge.position.set(s * (w / 2 + BORDER / 2), 0, DEPTH / 2 + 0.04);
        g.add(top, edge);
      }
      screen.geometry = new THREE.PlaneGeometry(w, h);
    }
    sizes[i] = { ow, oh };
    g.position.y = centreY;
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(Math.max(ow * 0.72, 1.1), BASE_H, DEPTH + 0.5), plinthMat);
    plinth.position.y = BASE_H / 2 - centreY;
    g.add(plinth);

    const [halo, pool] = g.children.filter((c) => c.userData.glow);
    halo.scale.set(ow + 2.4, oh + 2, 1);
    pool.scale.set(ow + 1.4, 3, 1);
    pool.position.y = 0.012 - centreY;
    if (viewAspect) placeStops(viewAspect);
    dirty = true;
  }

  exhibits.forEach((ex, i) => {
    const side = i % 2 === 0 ? 1 : -1;
    const phi = -side * TURN;
    const centre = new THREE.Vector3(side * SIDE_X, FRAME_Y, FIRST_Z - i * GAP);
    const normal = new THREE.Vector3(Math.sin(phi), 0, Math.cos(phi));

    const g = new THREE.Group();
    g.position.copy(centre);
    g.rotation.y = phi;

    // Unlit and untone-mapped: it glows like a display instead of reflecting the room.
    const screen: (typeof screens)[number] = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ toneMapped: false }));
    screen.position.z = DEPTH / 2 + 0.002;
    screen.userData = { index: i, keep: true };
    // A faint glow of the screen's colour, behind the frame and on the floor in front. Kept low: no bloom.
    const haloMat = additive(ex.hue, 0.14, glow);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), haloMat);
    halo.position.z = -DEPTH / 2 - 0.05;
    halo.userData = { keep: true, glow: true };
    const poolMat = additive(ex.hue, 0.12, glow);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), poolMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.z = 1.6;
    pool.userData = { keep: true, glow: true };
    g.add(screen, halo, pool);
    scene.add(g);
    groups.push(g);
    screens.push(screen);
    glows.push([haloMat, poolMat]);
    stops.push({ pos: new THREE.Vector3(), look: new THREE.Vector3(), side, lamp: centre.clone().addScaledVector(normal, 3).setY(WALL_H + 1.2) });

    const show = (map: THREE.Texture) => {
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 4;
      screen.material.map = keep(map);
      screen.material.needsUpdate = true;
      const img = map.image as HTMLImageElement | HTMLCanvasElement;
      peaks[i] = 1 - 0.3 * brightness(img); // white pages would glare in a dark hall
      fit(i, img.width / img.height);
    };
    if (ex.image) {
      fit(i, 1.6);
      loader.load(ex.image, show, undefined, () => show(placeholderTexture(ex)));
    } else show(placeholderTexture(ex));
  });

  // Only two spotlights, moved onto the exhibit you're at and the one you're walking to:
  // every light costs on every pixel, so seven fixed ones would be five wasted.
  const spots = [0, 1].map(() => {
    const s = new THREE.SpotLight('#ffd09a', 120, 14, 0.5, 0.6, 1.5);
    scene.add(s, s.target);
    return s;
  });
  const aim = (s: THREE.SpotLight, i: number) => {
    s.position.copy(stops[i].lamp);
    s.target.position.copy(groups[i].position);
  };

  // ---- Lights off: the room goes dark, the screens keep glowing, and a torch follows the pointer ----
  let dark = 0;
  let darkTo = 0;
  const torchAt = new THREE.Vector2(0, 0.1);
  const torch = new THREE.SpotLight('#ffe9c8', 220, 40, 0.2, 0.75, 1.1);
  torch.visible = false; // a light costs on every pixel, so it only exists while the hall is dark
  scene.add(torch, torch.target);
  const lamplight: { light: THREE.Light; own: number }[] = [];
  const glowing: { color: THREE.Color; own: THREE.Color }[] = [];
  scene.traverse((o) => {
    if (o instanceof THREE.Light && o !== torch) lamplight.push({ light: o, own: o.intensity });
    const m = (o as THREE.Mesh).material;
    if (m instanceof THREE.MeshBasicMaterial && !screens.includes(o as (typeof screens)[number]) && !tinted.some((x) => x.color === m.color)) {
      if (!glows.flat().includes(m) && !glowing.some((x) => x.color === m.color)) glowing.push({ color: m.color, own: m.color.clone() });
    }
  });
  const shiny = [bronze, darkBronze, phoneBody].map((m) => ({ m, own: m.envMapIntensity }));
  function dim() {
    const k = 1 - 0.965 * dark;
    for (const l of lamplight) l.light.intensity = l.own * k;
    for (const g of glowing) g.color.copy(g.own).multiplyScalar(k);
    for (const x of tinted) x.color.multiplyScalar(k); // place() has just set these afresh
    for (const s of shiny) s.m.envMapIntensity = s.own * k;
    torch.visible = dark > 0.01;
    torch.intensity = 220 * dark;
    raycaster.setFromCamera(torchAt, camera);
    torch.position.copy(camera.position);
    torch.target.position.copy(camera.position).addScaledVector(raycaster.ray.direction, 8);
  }

  // ---- Camera path ----
  const entrance = { pos: new THREE.Vector3(0, EYE_Y, START_Z), look: new THREE.Vector3(0, EYE_Y + 0.15, FIRST_Z - 6) };
  const exit = { pos: new THREE.Vector3(0, EYE_Y, END_Z + 1.1), look: new THREE.Vector3(0, 1.8, END_Z) };

  /**
   * Where to stand for each frame: a little off square so you see the frame's depth and the hall
   * curving on behind it, the frame centred, filling most of the height.
   * Phones: square on, frame high, the label below.
   */
  function placeStops(aspect: number) {
    viewAspect = aspect;
    const wide = aspect > 1.1;
    const tv = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    const th = tv * aspect;
    const oblique = wide ? 0.38 : 0.22;
    const up = new THREE.Vector3(0, 1, 0);
    stops.forEach((s, i) => {
      const c = groups[i].position;
      const ndcY = !wide ? 0.36 : exhibits[i].phones ? 0.15 : 0.08;
      const psi = -s.side * (TURN - oblique);
      const dir = new THREE.Vector3(Math.sin(psi), 0, Math.cos(psi));
      const { ow, oh } = sizes[i];
      // The first stop leaves room for the hall's title; once it has gone, the project takes the space.
      const widthShare = !wide ? 0.84 : i ? 0.44 : 0.33;
      const tall = !!exhibits[i].phones; // standing phones stay clear of the number on the floor
      const heightShare = !wide ? 0.38 : tall ? 0.58 : i ? 0.68 : 0.58;
      const ndcX = !wide ? 0 : tall ? -0.2 : i ? -0.26 : -0.07; // where the frame's centre lands, -1..1
      const d = Math.max((ow * Math.cos(oblique)) / (widthShare * 2 * th), oh / (heightShare * 2 * tv)) + DEPTH;
      s.pos.copy(c).addScaledVector(dir, d).setY(EYE_Y);
      const f = c.clone().sub(s.pos);
      const dist = f.length();
      f.normalize();
      const right = new THREE.Vector3().crossVectors(f, up).normalize();
      const camUp = new THREE.Vector3().crossVectors(right, f);
      s.look.copy(c).addScaledVector(right, -ndcX * dist * th).addScaledVector(camUp, -ndcY * dist * tv);
    });
  }
  const moodAt = (k: number) => moods[k - 1] ?? warm;
  const stop = (k: number) => (k === 0 ? entrance : k === n + 1 ? exit : stops[k - 1]);

  function place() {
    const seg = segment(progress, n);
    const from = stop(seg.from);
    const to = stop(seg.to);
    const t = seg.t * seg.t * (3 - 2 * seg.t); // smoothstep: leave gently, arrive gently
    if (seg.hold >= 0) {
      // Standing at a frame: drift slowly toward it.
      fwd.subVectors(from.look, from.pos).normalize().multiplyScalar((seg.hold - 0.5) * PUSH);
      tmpPos.copy(from.pos).add(fwd);
      tmpLook.copy(from.look).add(fwd);
    } else {
      // Walking: leave from where the drift ended, arrive where the next one starts.
      fwd.subVectors(from.look, from.pos).normalize().multiplyScalar(seg.from === 0 ? 0 : PUSH / 2);
      tmpPos.copy(from.pos).add(fwd);
      tmpLook.copy(from.look).add(fwd);
      fwd.subVectors(to.look, to.pos).normalize().multiplyScalar(seg.to === n + 1 ? 0 : -PUSH / 2);
      tmpPos.lerp(arrive.copy(to.pos).add(fwd), t);
      tmpLook.lerp(arrive.copy(to.look).add(fwd), t);
    }
    // The featured frame at full brightness, the ones behind it dimmed so they never compete.
    screens.forEach((sc, i) => {
      const w = Math.min(1, (i === seg.from - 1 ? 1 - t : 0) + (i === seg.to - 1 ? t : 0));
      const v = (0.42 + 0.58 * w) * (peaks[i] ?? 1);
      sc.material.color.setRGB(v, v * 0.96, v * 0.89); // lamplight, not office white
      glows[i][0].opacity = 0.14 * (0.3 + 0.7 * w);
      glows[i][1].opacity = 0.12 * (0.3 + 0.7 * w);
    });
    // Mid-walk, step wide of the frame you're leaving instead of brushing past it.
    if (seg.from > 0 && seg.from <= n) tmpPos.x -= stops[seg.from - 1].side * Math.sin(Math.PI * Math.min(t * 1.6, 1)) * 2.6;
    // Mid-walk, glance down the hall rather than cutting across it.
    tmpLook.z -= Math.sin(Math.PI * t) * 3;
    tmpLook.x *= 1 - Math.sin(Math.PI * t) * 0.6;
    tmpLook.x += bendX(tmpLook.z - tmpPos.z);
    camera.position.copy(tmpPos);
    camera.lookAt(tmpLook);
    camera.rotateY(-look.x * 0.05);
    camera.rotateX(-look.y * 0.03);
    // The room's light turns from one project's colour to the next as you walk.
    mood.copy(moodAt(seg.from)).lerp(moodAt(seg.to), t);
    for (const x of tinted) x.color.copy(x.own).lerp(mood, x.mix);
    aim(spots[0], Math.min(Math.max(seg.from - 1, 0), n - 1));
    aim(spots[1], Math.min(Math.max(seg.to - 1, 0), n - 1));
    near.position.set(0, WALL_H, tmpPos.z - 2.5);
    ahead.position.set(0, WALL_H + 0.6, tmpPos.z - 10);
  }

  // The corridor curves away to the right, as in the reference: every vertex ahead of the camera is pushed
  // sideways by the square of its distance. Bending relative to the camera keeps the frame you're at straight.
  scene.traverse((o) => {
    const m = (o as THREE.Mesh).material;
    for (const mat of Array.isArray(m) ? m : m ? [m] : []) {
      if (!(mat instanceof THREE.MeshStandardMaterial || mat instanceof THREE.MeshBasicMaterial) || mat.userData.bent) continue;
      mat.userData.bent = true;
      mat.onBeforeCompile = (sh) => {
        sh.vertexShader = sh.vertexShader.replace(
          'mvPosition = modelViewMatrix * mvPosition;',
          `vec4 bw = modelMatrix * mvPosition;
          float bdz = min(bw.z - cameraPosition.z, 0.0);
          bw.x += ${BEND.toFixed(5)} * bdz * bdz;
          mvPosition = viewMatrix * bw;`,
        );
      };
      mat.customProgramCacheKey = () => 'bent';
    }
  });

  function resize(w: number, h: number) {
    renderer.setPixelRatio(Math.min(devicePixelRatio, w < 760 ? 1.25 : 1.5));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 1 ? 62 : 48;
    camera.updateProjectionMatrix();
    placeStops(w / h);
    dirty = true;
  }

  return {
    setProgress(p: number) {
      progress = p;
      dirty = true;
    },
    /** Pointer in -1..1 across the canvas: the camera glances toward it. */
    pointer(x: number, y: number) {
      if (opts.still) return;
      look.tx = x;
      look.ty = y;
    },
    /** Which exhibit's screen is under this point of the canvas, or -1. */
    pick(x: number, y: number) {
      ndc.set(x, -y);
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(screens)[0];
      return hit ? (hit.object.userData.index as number) : -1;
    },
    /** Where the torch points, -1..1 across the canvas. Only seen with the lights off. */
    torch(x: number, y: number) {
      torchAt.set(x, -y);
      if (darkTo) dirty = true;
    },
    lights(on: boolean) {
      darkTo = on ? 0 : 1;
      if (opts.still) dark = darkTo;
      dirty = true;
    },
    hover(i: number) {
      if (i === hovered) return;
      if (hovered >= 0) groups[hovered].scale.setScalar(1);
      hovered = i;
      if (i >= 0 && !opts.still) groups[i].scale.setScalar(1.02);
      dirty = true;
    },
    resize,
    /** Called every frame by the page loop. Renders only if something changed. */
    frame() {
      if (Math.abs(look.tx - look.x) + Math.abs(look.ty - look.y) > 0.0005) {
        look.x += (look.tx - look.x) * 0.06;
        look.y += (look.ty - look.y) * 0.06;
        dirty = true;
      }
      if (dark !== darkTo) {
        dark = Math.abs(darkTo - dark) < 0.01 ? darkTo : dark + (darkTo - dark) * 0.09;
        dirty = true;
      }
      if (!dirty) return;
      dirty = false;
      place();
      camera.updateMatrixWorld(); // the torch is aimed through it
      dim();
      renderer.render(scene, camera);
    },
    dispose() {
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      });
      textures.forEach((t) => t.dispose());
      env.dispose();
      pmrem.dispose();
      mirror.dispose();
      renderer.dispose();
    },
  };
}

export type Hall = ReturnType<typeof createHall>;

/** Additive glow: light that adds to whatever is behind it. */
function additive(color: string, opacity: number, map: THREE.Texture) {
  return new THREE.MeshBasicMaterial({ color, map, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
}

/** A stand-in screen until the real screenshot arrives: the project's colour, a faux interface, its name. */
function placeholderTexture(ex: Exhibit) {
  const c = document.createElement('canvas');
  c.width = 1280;
  c.height = 800;
  const g = c.getContext('2d')!;
  const bg = g.createLinearGradient(0, 0, 1280, 800);
  bg.addColorStop(0, shade(ex.hue, -0.55));
  bg.addColorStop(0.55, ex.hue);
  bg.addColorStop(1, shade(ex.hue, 0.25));
  g.fillStyle = bg;
  g.fillRect(0, 0, 1280, 800);
  // Faux interface: a browser bar and a few cards.
  g.fillStyle = 'rgba(255,255,255,0.12)';
  g.fillRect(0, 0, 1280, 56);
  ['#ff6b5a', '#ffbe3c', '#3cd070'].forEach((col, i) => {
    g.fillStyle = col;
    g.beginPath();
    g.arc(36 + i * 26, 28, 8, 0, Math.PI * 2);
    g.fill();
  });
  g.fillStyle = 'rgba(255,248,240,0.9)';
  roundRect(g, 640, 170, 540, 520, 28);
  g.fillStyle = 'rgba(0,0,0,0.08)';
  for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) roundRect(g, 676 + k * 252, 210 + r * 156, 228, 132, 16);
  g.fillStyle = 'rgba(255,255,255,0.95)';
  g.font = '500 44px "JetBrains Mono", monospace';
  g.fillText(ex.n, 90, 180);
  g.font = 'italic 400 118px "Newsreader", Georgia, serif';
  wrap(g, ex.title, 90, 330, 520, 112);
  g.font = '500 22px "JetBrains Mono", monospace';
  g.fillStyle = 'rgba(255,255,255,0.7)';
  g.fillText('PREVIEW COMING SOON', 90, 720);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

/** A picture's average brightness, 0–1. */
function brightness(img: HTMLImageElement | HTMLCanvasElement) {
  const c = document.createElement('canvas');
  c.width = c.height = 16;
  const g = c.getContext('2d')!;
  g.drawImage(img, 0, 0, 16, 16);
  const d = g.getImageData(0, 0, 16, 16).data;
  let sum = 0;
  for (let i = 0; i < d.length; i += 4) sum += d[i] + d[i + 1] + d[i + 2];
  return sum / (256 * 3 * 255);
}

/** A rounded rectangle centred on 0,0. */
function roundedRect(w: number, h: number, r: number) {
  const x = w / 2;
  const y = h / 2;
  const s = new THREE.Shape();
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y);
  s.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x, y - r);
  s.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y);
  s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + r);
  s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}

function wrap(g: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number) {
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (g.measureText(next).width > max && line) {
      g.fillText(line, x, y);
      line = word;
      y += lh;
    } else line = next;
  }
  g.fillText(line, x, y);
}

/** Lighten (amt > 0) or darken (amt < 0) a hex colour. */
function shade(hex: string, amt: number) {
  const c = new THREE.Color(hex);
  return amt < 0 ? c.multiplyScalar(1 + amt).getStyle() : c.lerp(new THREE.Color('#ffffff'), amt).getStyle();
}

function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rx = 1, ry = 1, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const tex = new THREE.CanvasTexture(c);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  return tex;
}

/** Soft mottled plaster, so walls aren't flat colour. */
function plasterTexture(rx: number, ry: number) {
  return canvasTexture(256, 256, (g) => {
    g.fillStyle = '#d8d0c8';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i++) {
      const v = 190 + Math.random() * 65;
      g.fillStyle = `rgba(${v},${v - 6},${v - 12},0.25)`;
      g.beginPath();
      g.arc(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 10, 0, Math.PI * 2);
      g.fill();
    }
  }, rx, ry);
}

/** Polished stone: warm base with faint pale veins. */
function marbleTexture(rx: number, ry: number) {
  return canvasTexture(512, 512, (g) => {
    g.fillStyle = '#cfc2b4';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) {
      const v = 175 + Math.random() * 60;
      g.fillStyle = `rgba(${v},${v - 10},${v - 22},0.18)`;
      g.fillRect(Math.random() * 512, Math.random() * 512, 6 + Math.random() * 30, 6 + Math.random() * 30);
    }
    g.strokeStyle = 'rgba(255,248,236,0.35)';
    for (let i = 0; i < 9; i++) {
      g.lineWidth = 0.6 + Math.random() * 1.6;
      g.beginPath();
      let x = Math.random() * 512;
      let y = 0;
      g.moveTo(x, y);
      while (y < 512) {
        x += (Math.random() - 0.5) * 60;
        y += 20 + Math.random() * 40;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    // Large tiles.
    g.strokeStyle = 'rgba(40,20,10,0.35)';
    g.lineWidth = 2;
    g.strokeRect(0, 0, 512, 512);
  }, rx, ry);
}

/** The glow inside one niche (one tile = one bay): uplight from the floor and a lamp at the crown. White: the material tints it. */
function nicheTexture(bays: number) {
  return canvasTexture(256, 512, (g) => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, 256, 512);
    const up = g.createLinearGradient(0, 512, 0, 0);
    up.addColorStop(0, 'rgba(255,255,255,0.85)');
    up.addColorStop(0.45, 'rgba(255,255,255,0.3)');
    up.addColorStop(1, 'rgba(255,255,255,0.06)');
    g.fillStyle = up;
    g.fillRect(38, 0, 180, 512);
    const crown = g.createRadialGradient(128, 130, 4, 128, 130, 150);
    crown.addColorStop(0, 'rgba(255,255,255,0.9)');
    crown.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = crown;
    g.fillRect(0, 0, 256, 512);
  }, bays, 1);
}

/** The cove lights' wash up the vault: bright at both springlines, dim at the crown. White: the material tints it. */
function vaultTexture() {
  return canvasTexture(512, 8, (g) => {
    const x = g.createLinearGradient(0, 0, 512, 0);
    x.addColorStop(0, 'rgba(255,255,255,1)');
    x.addColorStop(0.18, 'rgba(255,255,255,0.34)');
    x.addColorStop(0.5, 'rgba(255,255,255,0.1)');
    x.addColorStop(0.82, 'rgba(255,255,255,0.34)');
    x.addColorStop(1, 'rgba(255,255,255,1)');
    g.fillStyle = x;
    g.fillRect(0, 0, 512, 8);
  });
}

/** White radial falloff, tinted by the material colour. */
function radialTexture() {
  return canvasTexture(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.35, 'rgba(255,255,255,0.45)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  });
}
