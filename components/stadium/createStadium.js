import * as THREE from "three";

// Pitch is 68m x 105m; +z is Faisal's own goal, the camera travels toward -z.
const PITCH_W = 68;
const PITCH_L = 105;

const COLORS = {
  sky: 0x050806,
  // [edge, centre] of each mowing stripe.
  grassA: ["#3f8f3c", "#45983f"],
  grassB: ["#367f35", "#3a8738"],
  home: 0xf4f4f1,
  homeShorts: 0x0b0f0c,
  away: 0x141815,
  awayShorts: 0x2a2f2b,
  keeper: 0x1fa64a,
  keeperAlt: 0x0f5f2a,
  skin: [0xf1c49a, 0xc98e63, 0x8d5a3b, 0xe6b089],
  hair: [0x1d140f, 0x3a2416, 0x0f0f0f],
  ink: 0x0b0f0c,
};

// Featured teammates: one per résumé item, in the order the ball reaches them.
// `side` is where that teammate's info sits on screen (desktop); the camera frames
// the player on the opposite side. `name` is printed on the back of the shirt.
export const STATIONS = [
  { id: "kickoff", camera: [0, 17, 70], look: [0, 0, 20] },
  { id: "about", player: [-7, 0, 33], number: 10, name: "ABUOSBEH", side: "left" },
  { id: "experience", player: [8, 0, 20], number: 8, name: "CYNTRY", side: "right" },
  { id: "project-quickkicks", player: [-6, 0, 8], number: 7, name: "QUICKKICKS", side: "left" },
  { id: "project-route-runner", player: [7, 0, -3], number: 11, name: "ROUTE RUNNER", side: "right" },
  { id: "project-coven", player: [-7, 0, -14], number: 14, name: "COVEN", side: "left" },
  { id: "project-pearson", player: [6, 0, -24], number: 17, name: "PEARSON", side: "right" },
  { id: "skills", player: [-5, 0, -31], number: 4, name: "SKILLS", side: "left" },
  // #9 takes the shot. His offset/look only place the base rig (opponent spacing);
  // the resting shot comes from the chase camera like everyone else's.
  { id: "contact", player: [3, 0, -40], number: 9, offset: [1.5, 2.6, 8.5], side: "left", look: [-0.5, 1.2, -46], prop: "screen" },
];

// The stadium big screen above the far stand, where the contact details appear.
export const SCREEN = { center: [0, 16.5, -77.4], width: 26, height: 11.5 };

// The goalkeeper starts with the ball at the edge of the six-yard box.
const KEEPER_START = [4, 0, 47.5];

// Where the final shot ends up: low in the far corner, past the keeper.
const GOAL_TARGET = [-2.7, 1.1, -PITCH_L / 2 - 1.3];

function toonGradient() {
  const data = new Uint8Array([90, 170, 255]);
  const texture = new THREE.DataTexture(data, 3, 1, THREE.RedFormat);
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.needsUpdate = true;
  return texture;
}

// Grass runs past the touchlines so the pitch and its surround read as one lawn.
const APRON = 10;

function pitchTexture(anisotropy) {
  const scale = 14;
  const canvas = document.createElement("canvas");
  canvas.width = (PITCH_W + APRON * 2) * scale;
  canvas.height = (PITCH_L + APRON * 2) * scale;
  const ctx = canvas.getContext("2d");
  const m = (v) => v * scale;
  const W = canvas.width;
  const H = canvas.height;

  // Mowing stripes, aligned so a stripe boundary sits on each goal line.
  const stripe = m(PITCH_L / 14);
  const first = m(APRON) - Math.ceil(m(APRON) / stripe) * stripe;
  for (let y = first, i = 0; y < H; y += stripe, i += 1) {
    const g = ctx.createLinearGradient(0, y, 0, y + stripe);
    const [a, b] = i % 2 ? COLORS.grassA : COLORS.grassB;
    g.addColorStop(0, a);
    g.addColorStop(0.5, b);
    g.addColorStop(1, a);
    ctx.fillStyle = g;
    ctx.fillRect(0, y, W, stripe + 1);
  }

  // Broad, soft patches so the lawn is not perfectly uniform.
  const rand = mulberry(7);
  for (let i = 0; i < 70; i += 1) {
    const x = rand() * W;
    const y = rand() * H;
    const r = m(4 + rand() * 9);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const tone = rand() < 0.5 ? "20,45,15" : "150,170,80";
    g.addColorStop(0, `rgba(${tone},0.07)`);
    g.addColorStop(1, `rgba(${tone},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Worn turf where play concentrates: goalmouths and the centre circle.
  const wear = (x, y, rx, ry, alpha) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, `rgba(148,138,86,${alpha})`);
    g.addColorStop(1, "rgba(148,138,86,0)");
    ctx.fillStyle = g;
    ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
    ctx.restore();
  };
  wear(W / 2, m(APRON + 3), m(6), m(3.5), 0.32);
  wear(W / 2, H - m(APRON + 3), m(6), m(3.5), 0.32);
  wear(W / 2, H / 2, m(4), m(4), 0.12);

  // Fine blade noise.
  for (let i = 0; i < 90000; i += 1) {
    const light = rand() < 0.5;
    ctx.fillStyle = light ? "rgba(190,230,150,0.07)" : "rgba(10,30,8,0.09)";
    ctx.fillRect(rand() * W, rand() * H, 1 + rand() * 1.5, 2 + rand() * 3);
  }

  ctx.save();
  ctx.translate(m(APRON), m(APRON));
  const pw = m(PITCH_W);
  const pl = m(PITCH_L);
  ctx.strokeStyle = "rgba(245,248,240,0.86)";
  ctx.fillStyle = "rgba(245,248,240,0.86)";
  ctx.lineWidth = m(0.12);
  ctx.strokeRect(0, 0, pw, pl);
  ctx.beginPath();
  ctx.moveTo(0, pl / 2);
  ctx.lineTo(pw, pl / 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(pw / 2, pl / 2, m(9.15), 0, Math.PI * 2);
  ctx.stroke();

  const spot = (x, y) => {
    ctx.beginPath();
    ctx.arc(x, y, m(0.22), 0, Math.PI * 2);
    ctx.fill();
  };
  spot(pw / 2, pl / 2);

  [0, pl].forEach((goalLine, index) => {
    const dir = index === 0 ? 1 : -1;
    const box = (bw, bd) => {
      ctx.strokeRect(pw / 2 - m(bw / 2), dir > 0 ? goalLine : goalLine - m(bd), m(bw), m(bd));
    };
    box(40.3, 16.5);
    box(18.3, 5.5);
    const penaltyY = goalLine + dir * m(11);
    spot(pw / 2, penaltyY);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, dir > 0 ? goalLine + m(16.5) : 0, pw, dir > 0 ? pl : goalLine - m(16.5));
    ctx.clip();
    ctx.beginPath();
    ctx.arc(pw / 2, penaltyY, m(9.15), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });

  // Quarter-circle corner arcs, each opening onto the pitch.
  [[0, 0, 0], [pw, 0, Math.PI / 2], [pw, pl, Math.PI], [0, pl, -Math.PI / 2]].forEach(([x, y, a]) => {
    ctx.beginPath();
    ctx.arc(x, y, m(1), a, a + Math.PI / 2);
    ctx.stroke();
  });
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  return texture;
}

// Small seeded PRNG so the lawn looks the same on every visit.
function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Classic 32-panel ball: black pentagons on the icosahedron's vertices, white
// hexagons on its faces, with thin seams between every panel.
function ballTexture() {
  const W = 512;
  const H = 256;
  const ico = new THREE.IcosahedronGeometry(1, 0);
  const pos = ico.getAttribute("position");
  const centers = [];
  const addCenter = (v, pentagon) => {
    v.normalize();
    if (!centers.some((c) => c.v.distanceTo(v) < 1e-3)) centers.push({ v, pentagon });
  };
  for (let i = 0; i < pos.count; i += 1) addCenter(new THREE.Vector3().fromBufferAttribute(pos, i), true);
  for (let i = 0; i < pos.count; i += 3) {
    const f = new THREE.Vector3();
    for (let k = 0; k < 3; k += 1) f.add(new THREE.Vector3().fromBufferAttribute(pos, i + k));
    addCenter(f, false);
  }
  ico.dispose();

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const dir = new THREE.Vector3();
  // Hexagons get a head start so pentagons come out at their true, smaller size.
  const HEX_BIAS = 0.07;
  for (let py = 0; py < H; py += 1) {
    const theta = ((py + 0.5) / H) * Math.PI;
    for (let px = 0; px < W; px += 1) {
      const phi = ((px + 0.5) / W) * Math.PI * 2;
      // Same mapping as THREE.SphereGeometry's UVs.
      dir.set(-Math.cos(phi) * Math.sin(theta), Math.cos(theta), Math.sin(phi) * Math.sin(theta));
      let best = Infinity;
      let second = Infinity;
      let bestC = null;
      for (const c of centers) {
        const d = Math.acos(THREE.MathUtils.clamp(dir.dot(c.v), -1, 1)) - (c.pentagon ? 0 : HEX_BIAS);
        if (d < best) {
          second = best;
          best = d;
          bestC = c;
        } else if (d < second) second = d;
      }
      const seam = second - best < 0.022;
      const shade = seam ? 70 : bestC.pentagon ? 22 : 246;
      const o = (py * W + px) * 4;
      img.data[o] = shade;
      img.data[o + 1] = shade;
      img.data[o + 2] = seam || bestC.pentagon ? shade : shade - 4;
      img.data[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function labelTexture(text, { bg = "#ffffff", fg = "#0b0f0c", width = 1024, height = 128, font = 72 } = {}) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = fg;
  ctx.font = `700 ${font}px Anton, Impact, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, width / 2, height / 2 + 4);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function numberTexture(number, color) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.font = "700 92px Anton, Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(String(number), 64, 70);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function nameTexture(name, color) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  ctx.font = "700 70px Anton, Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  // Squeeze long names to fit across the shoulders.
  const width = ctx.measureText(name).width;
  const squeeze = Math.min(1, 470 / width);
  ctx.translate(256, 52);
  ctx.scale(squeeze, 1);
  ctx.fillText(name, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function pick(list, i) {
  return list[i % list.length];
}

function createPlayer({ kit, shorts, number, name, seed, toon }) {
  const group = new THREE.Group();
  const mat = (color) => new THREE.MeshToonMaterial({ color, gradientMap: toon });
  const skin = mat(pick(COLORS.skin, seed));
  const shirt = mat(kit);
  const short = mat(shorts);
  const sock = mat(kit);
  const boot = mat(COLORS.ink);
  const hair = mat(pick(COLORS.hair, seed));

  const add = (geometry, material, x, y, z) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    group.add(mesh);
    return mesh;
  };

  const legs = [];
  [-0.14, 0.14].forEach((x) => {
    const leg = new THREE.Group();
    leg.position.set(x, 0.9, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.32, 4, 8), skin);
    thigh.position.y = -0.24;
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.3, 4, 8), sock);
    shin.position.y = -0.62;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.09, 0.3), boot);
    foot.position.set(0, -0.86, 0.06);
    [thigh, shin, foot].forEach((m) => {
      m.castShadow = true;
      leg.add(m);
    });
    group.add(leg);
    legs.push(leg);
  });

  add(new THREE.CylinderGeometry(0.27, 0.25, 0.26, 12), short, 0, 0.95, 0);
  const torso = add(new THREE.CapsuleGeometry(0.26, 0.42, 6, 12), shirt, 0, 1.33, 0);
  torso.scale.set(1, 1, 0.72);
  add(new THREE.CylinderGeometry(0.07, 0.08, 0.12, 8), skin, 0, 1.66, 0);
  add(new THREE.SphereGeometry(0.19, 18, 14), skin, 0, 1.84, 0);
  const hairCap = add(new THREE.SphereGeometry(0.2, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), hair, 0, 1.87, -0.01);
  hairCap.scale.set(1, 0.7, 1);

  const arms = [];
  [-1, 1].forEach((dir) => {
    const arm = new THREE.Group();
    arm.position.set(dir * 0.34, 1.55, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.16, 4, 8), shirt);
    sleeve.position.y = -0.12;
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.26, 4, 8), skin);
    forearm.position.y = -0.42;
    [sleeve, forearm].forEach((m) => {
      m.castShadow = true;
      arm.add(m);
    });
    arm.rotation.z = dir * 0.12;
    group.add(arm);
    arms.push(arm);
  });

  if (number) {
    const numberColor = kit === COLORS.home ? "#0b0f0c" : "#ffffff";
    const plate = new THREE.Mesh(
      new THREE.PlaneGeometry(0.34, 0.34),
      new THREE.MeshBasicMaterial({ map: numberTexture(number, numberColor), transparent: true }),
    );
    plate.position.set(0, 1.36, 0.2);
    group.add(plate);
    const back = plate.clone();
    back.position.z = -0.2;
    back.rotation.y = Math.PI;
    group.add(back);
    if (name) {
      const label = new THREE.Mesh(
        new THREE.PlaneGeometry(0.44, 0.0825),
        new THREE.MeshBasicMaterial({ map: nameTexture(name, numberColor), transparent: true }),
      );
      label.position.set(0, 1.575, -0.205);
      label.rotation.y = Math.PI;
      group.add(label);
    }
  }

  group.userData = { legs, arms, phase: seed * 1.7 };
  return group;
}

function createBall() {
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 32, 20),
    new THREE.MeshStandardMaterial({ map: ballTexture(), roughness: 0.38, metalness: 0 }),
  );
  ball.castShadow = true;
  return ball;
}

function createGoal(z, toon) {
  const group = new THREE.Group();
  const white = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: toon });
  const post = new THREE.CylinderGeometry(0.07, 0.07, 2.44, 10);
  [-3.66, 3.66].forEach((x) => {
    const mesh = new THREE.Mesh(post, white);
    mesh.position.set(x, 1.22, 0);
    mesh.castShadow = true;
    group.add(mesh);
  });
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 7.46, 10), white);
  bar.rotation.z = Math.PI / 2;
  bar.position.y = 2.44;
  group.add(bar);
  const net = new THREE.Mesh(
    new THREE.BoxGeometry(7.32, 2.44, 2, 18, 7, 5),
    new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.5 }),
  );
  // The net sits behind the goal line, away from the pitch.
  net.position.set(0, 1.22, Math.sign(z));
  group.add(net);
  group.userData.net = net;
  group.position.set(0, 0, z);
  return group;
}

function createStands(scene) {
  const standMat = new THREE.MeshLambertMaterial({ color: 0x161a17 });
  const crowdColors = [0xffffff, 0xd6d6d6, 0x9a9a9a, 0x4a4a4a, 0x2a2a2a, 0x1fa64a, 0x0f5f2a];
  const sides = [
    { axis: "x", dir: 1, length: PITCH_L + 20 },
    { axis: "x", dir: -1, length: PITCH_L + 20 },
    { axis: "z", dir: 1, length: PITCH_W + 20 },
    { axis: "z", dir: -1, length: PITCH_W + 20 },
  ];
  const rows = 9;
  const spacing = 0.9;
  let count = 0;
  sides.forEach((s) => {
    count += rows * Math.floor(s.length / spacing);
  });
  const crowd = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.55, 0.75, 0.45),
    new THREE.MeshLambertMaterial(),
    count,
  );
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  let index = 0;

  sides.forEach((s) => {
    const base = s.axis === "x" ? PITCH_W / 2 + 9 : PITCH_L / 2 + 9;
    for (let r = 0; r < rows; r += 1) {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(s.axis === "x" ? 1.6 : s.length, 1, s.axis === "x" ? s.length : 1.6),
        standMat,
      );
      const out = base + r * 1.6;
      const y = r * 1 + 0.5;
      if (s.axis === "x") step.position.set(s.dir * out, y, 0);
      else step.position.set(0, y, s.dir * out);
      step.receiveShadow = true;
      scene.add(step);

      const seats = Math.floor(s.length / spacing);
      for (let i = 0; i < seats; i += 1) {
        if (Math.random() < 0.12) continue;
        const along = -s.length / 2 + i * spacing + Math.random() * 0.2;
        if (s.axis === "x") dummy.position.set(s.dir * out, y + 0.85, along);
        else dummy.position.set(along, y + 0.85, s.dir * out);
        dummy.scale.setScalar(0.85 + Math.random() * 0.3);
        dummy.updateMatrix();
        crowd.setMatrixAt(index, dummy.matrix);
        crowd.setColorAt(index, color.setHex(crowdColors[Math.floor(Math.random() * crowdColors.length)]));
        index += 1;
      }
    }
  });
  crowd.count = index;
  scene.add(crowd);

  // Advertising boards ringing the pitch.
  const boardTex = labelTexture("FAISAL ABUOSBEH  ·  SYSTEMS DESIGN  ·  WATERLOO  ·", {
    bg: "#0b0f0c",
    fg: "#ffffff",
    width: 2048,
    height: 128,
    font: 80,
  });
  boardTex.wrapS = THREE.RepeatWrapping;
  const boardMat = (repeat) => {
    const t = boardTex.clone();
    t.needsUpdate = true;
    t.repeat.set(repeat, 1);
    return new THREE.MeshBasicMaterial({ map: t });
  };
  [
    [PITCH_W / 2 + 4, 0, PITCH_L + 6, Math.PI / 2],
    [-(PITCH_W / 2 + 4), 0, PITCH_L + 6, -Math.PI / 2],
  ].forEach(([x, , len, rot]) => {
    const board = new THREE.Mesh(new THREE.PlaneGeometry(len, 1), boardMat(4));
    board.position.set(x, 0.5, 0);
    board.rotation.y = -rot;
    scene.add(board);
  });
  [PITCH_L / 2 + 4, -(PITCH_L / 2 + 4)].forEach((z) => {
    const board = new THREE.Mesh(new THREE.PlaneGeometry(PITCH_W + 8, 1), boardMat(2.5));
    board.position.set(0, 0.5, z);
    board.rotation.y = z > 0 ? Math.PI : 0;
    scene.add(board);
  });

  // Floodlight towers.
  const towerMat = new THREE.MeshLambertMaterial({ color: 0x1e221f });
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz]) => {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 34, 8), towerMat);
    tower.position.set(sx * (PITCH_W / 2 + 26), 17, sz * (PITCH_L / 2 + 22));
    scene.add(tower);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(6, 3.5, 0.8), lampMat);
    lamp.position.set(tower.position.x, 35, tower.position.z);
    lamp.lookAt(0, 0, 0);
    scene.add(lamp);
  });
}

// The big screen on stilts above the far stand.
function createScreen(toon) {
  const group = new THREE.Group();
  const { center, width, height } = SCREEN;
  const casing = new THREE.Mesh(
    new THREE.BoxGeometry(width + 1.2, height + 1.2, 0.6),
    new THREE.MeshToonMaterial({ color: 0x1b1f1c, gradientMap: toon }),
  );
  group.add(casing);
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: labelTexture("FAI  v  OPP", { bg: "#07110a", fg: "#1fa64a", width: 1024, height: 452, font: 150 }) }),
  );
  face.position.z = 0.31;
  group.add(face);
  const pillarMat = new THREE.MeshLambertMaterial({ color: 0x1e221f });
  [-1, 1].forEach((dir) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.8, center[1], 0.8), pillarMat);
    pillar.position.set(dir * width * 0.35, -center[1] / 2, -0.4);
    group.add(pillar);
  });
  group.position.set(...center);
  return group;
}

function createStars(scene) {
  const count = 900;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.42;
    const r = 260;
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi) + 20;
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const stars = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({ color: 0xffffff, size: 1.1, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.7 }),
  );
  scene.add(stars);
  return stars;
}

function buildCameraRig(stations) {
  const cams = [];
  const looks = [];
  const featured = [];
  // Who holds the ball at each station (the keeper at kickoff).
  const subjects = stations.map((s) => new THREE.Vector3(...(s.player ?? KEEPER_START)));

  stations.forEach((station) => {
    if (!station.player) {
      cams.push(new THREE.Vector3(...station.camera));
      looks.push(new THREE.Vector3(...station.look));
      return;
    }
    const p = new THREE.Vector3(...station.player);
    const offset = station.offset ?? [station.side === "left" ? 5.2 : -5.2, 2.1, 6.4];
    const cam = p.clone().add(new THREE.Vector3(...offset));
    cams.push(cam);
    looks.push(station.look ? new THREE.Vector3(...station.look) : p.clone().add(new THREE.Vector3(0, 1.15, 0)));
    featured.push({ station, position: p, camera: cam });
  });

  // One opponent beside each passing lane, on the far side from the camera (which
  // follows from behind, toward +z), so the ball is played past them and they never
  // block the shot.
  const opponents = [];
  for (let i = 0; i < subjects.length - 1; i += 1) {
    const a = subjects[i];
    const b = subjects[i + 1];
    const dir = b.clone().sub(a).setY(0).normalize();
    const perp = new THREE.Vector3(-dir.z, 0, dir.x);
    if (perp.z > 0) perp.negate();
    opponents.push(a.clone().lerp(b, 0.55).addScaledVector(perp, 3.4).setY(0));
  }

  return { cameras: cams, looks, subjects, featured, opponents };
}

export function createStadium(canvas, { reducedMotion = false, onGoalChange, onFrame } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COLORS.sky);
  scene.fog = new THREE.Fog(COLORS.sky, 90, 230);

  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 400);
  const toon = toonGradient();

  scene.add(new THREE.HemisphereLight(0xffffff, 0x1c3a24, 1.5));
  const sun = new THREE.DirectionalLight(0xffffff, 2.6);
  sun.position.set(-30, 60, 25);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 65, bottom: -65, near: 1, far: 160 });
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const pitch = new THREE.Mesh(
    new THREE.PlaneGeometry(PITCH_W + APRON * 2, PITCH_L + APRON * 2),
    new THREE.MeshLambertMaterial({ map: pitchTexture(renderer.capabilities.getMaxAnisotropy()) }),
  );
  pitch.rotation.x = -Math.PI / 2;
  pitch.receiveShadow = true;
  scene.add(pitch);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(600, 600),
    new THREE.MeshLambertMaterial({ color: 0x0a120c }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.05;
  scene.add(ground);

  scene.add(createGoal(PITCH_L / 2, toon));
  const awayGoal = createGoal(-PITCH_L / 2, toon);
  scene.add(awayGoal);
  const awayNet = awayGoal.userData.net;
  createStands(scene);
  scene.add(createScreen(toon));
  const stars = createStars(scene);

  const rig = buildCameraRig(STATIONS);
  const players = [];
  const addPlayer = (opts, position, faceTarget) => {
    const player = createPlayer({ ...opts, toon });
    player.position.copy(position);
    // Yaw only, applied before pitch, so players can later turn and lean cleanly.
    player.rotation.order = "YXZ";
    const baseYaw = faceTarget ? Math.atan2(faceTarget.x - position.x, faceTarget.z - position.z) : 0;
    player.rotation.y = baseYaw;
    player.userData.baseYaw = baseYaw;
    scene.add(player);
    players.push(player);
    return player;
  };

  const featuredPlayers = [];
  rig.featured.forEach(({ station, position, camera: cam }, i) => {
    const player = addPlayer(
      { kit: COLORS.home, shorts: COLORS.homeShorts, number: station.number, name: station.name, seed: i },
      position,
      cam,
    );
    // A soft yellow ring marks each teammate who holds a résumé section.
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.75, 0.95, 40),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(position.x, 0.03, position.z);
    scene.add(ring);
    player.userData.ring = ring;
    featuredPlayers.push(player);
  });

  rig.opponents.forEach((position, i) => {
    addPlayer(
      { kit: COLORS.away, shorts: COLORS.awayShorts, number: [5, 6, 3, 2, 11, 14, 19, 13][i % 8], seed: i + 7 },
      position,
      new THREE.Vector3(position.x, 0, position.z + 10),
    );
  });

  // Filler squad so the pitch reads as a live match from the wide opening shot.
  const filler = [
    [-20, 22, "home"], [22, 28, "home"], [-24, -4, "home"], [18, -6, "home"], [-18, -30, "home"],
    [-17, 14, "away"], [20, 2, "away"], [-22, -18, "away"], [17, -16, "away"], [-15, -38, "away"], [12, -42, "away"],
  ];
  filler.forEach(([x, z, team], i) => {
    const home = team === "home";
    addPlayer(
      {
        kit: home ? COLORS.home : COLORS.away,
        shorts: home ? COLORS.homeShorts : COLORS.awayShorts,
        number: [2, 3, 5, 6, 15, 16, 18, 20, 21, 23, 22][i],
        seed: i + 13,
      },
      new THREE.Vector3(x, 0, z),
      new THREE.Vector3(0, 0, home ? -60 : 60),
    );
  });
  const keeperPlayer = addPlayer({ kit: COLORS.keeper, shorts: COLORS.ink, number: 1, seed: 3 }, new THREE.Vector3(...KEEPER_START), new THREE.Vector3(0, 0, 0));
  addPlayer({ kit: COLORS.keeperAlt, shorts: COLORS.ink, number: 1, seed: 5 }, new THREE.Vector3(1.5, 0, -PITCH_L / 2 + 2), new THREE.Vector3(0, 0, 0));

  // One match ball. Its position is a pure function of scroll progress: the keeper
  // (0) plays it to each featured teammate in turn, and the last one, #9, shoots
  // during the final stretch of the page (last -> last + 1).
  const ball = createBall();
  scene.add(ball);
  const BALL_R = 0.22;
  const goalTarget = new THREE.Vector3(...GOAL_TARGET);
  const holders = [
    new THREE.Vector3(...KEEPER_START),
    ...rig.featured.map((f) => f.position),
  ];
  const holderPlayers = [keeperPlayer, ...featuredPlayers];
  const last = holders.length - 1;
  const towards = (pos, target, dist) => {
    const dir = new THREE.Vector3(target.x - pos.x, 0, target.z - pos.z).normalize();
    return pos.clone().addScaledVector(dir, dist).setY(BALL_R);
  };
  // Where each holder sets the ball before playing it on.
  const feet = holders.map((pos, i) => towards(pos, holders[i + 1] ?? goalTarget, 0.55));
  // Where a pass arrives: in front of the receiver, on the side facing the passer.
  const receivePoint = holders.map((pos, i) => (i === 0 ? feet[0] : towards(pos, holders[i - 1], 0.6)));

  // Every touch shares one timeline (fractions of the touch's window on the action clock).
  // Each section opens with the camera parked on the player holding the ball, long
  // enough to read their info; then the wind-up, the strike, and the flight with
  // the camera riding along; the receiver controls it as the section ends.
  // wind-up -> STRIKE (ball leaves the boot) -> flight -> ARRIVE -> first touch.
  const STRIKE = 0.45;
  const ARRIVE = 0.88;
  const SETTLE = 0.1;
  const BACKSWING = 1.15;
  const THROUGH = -1.45;
  const touches = [];
  for (let i = 0; i < last; i += 1) touches.push({ from: i, to: i + 1, start: i, end: i + 1 });
  const shot = { from: last, to: -1, start: last, end: last + 1 };
  touches.push(shot);

  const ballPos = new THREE.Vector3();
  const lastBallPos = new THREE.Vector3().copy(feet[0]);
  const spinAxis = new THREE.Vector3();
  const smooth = (x) => {
    const c = THREE.MathUtils.clamp(x, 0, 1);
    return c * c * (3 - 2 * c);
  };
  const touchFraction = (touch, progress) =>
    THREE.MathUtils.clamp((progress - touch.start) / (touch.end - touch.start), 0, 1);

  function placeBall(progress) {
    if (progress >= last + 1) return ballPos.copy(goalTarget);
    const touch = touches.find((tc) => progress >= tc.start && progress < tc.end) ?? touches[0];
    const f = touchFraction(touch, progress);
    const from = feet[touch.from];
    if (f < STRIKE) return ballPos.copy(from);
    const shooting = touch.to < 0;
    const to = shooting ? goalTarget : receivePoint[touch.to];
    if (f < ARRIVE) {
      // Struck hard, slowing slightly as it travels.
      const g = 1 - Math.pow(1 - (f - STRIKE) / (ARRIVE - STRIKE), 1.35);
      const lift = shooting ? 0.7 : Math.min(3.2, from.distanceTo(to) * 0.08);
      ballPos.lerpVectors(from, to, g);
      ballPos.y += Math.sin(Math.PI * g) * lift;
      return ballPos;
    }
    if (shooting) return ballPos.copy(goalTarget);
    // First touch: the receiver takes it across his body, ready for the next pass.
    return ballPos.lerpVectors(to, feet[touch.to], smooth((f - ARRIVE) / SETTLE));
  }

  function placeLongPass(pass) {
    const from = feet[pass.from];
    const receive = towards(holders[pass.to], holders[pass.from], 0.6);
    if (pass.f < STRIKE) return ballPos.copy(from);
    if (pass.f < ARRIVE) {
      const g = 1 - Math.pow(1 - (pass.f - STRIKE) / (ARRIVE - STRIKE), 1.2);
      const lift = Math.min(8, Math.max(4.5, from.distanceTo(receive) * 0.16));
      ballPos.lerpVectors(from, receive, g);
      ballPos.y += Math.sin(Math.PI * g) * lift;
      return ballPos;
    }
    return ballPos.lerpVectors(receive, feet[pass.to], smooth((pass.f - ARRIVE) / SETTLE));
  }

  const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const yawTo = (pos, target) => Math.atan2(target.x - pos.x, target.z - pos.z);

  // Per-frame pose for players involved in a touch. Values are blended on top of idle.
  const poses = holderPlayers.map(() => ({ yaw: null, yawWeight: 0, kick: 0, cushion: 0, effort: 0 }));

  function poseTouches(progress) {
    poses.forEach((pose) => {
      pose.yawWeight = 0;
      pose.kick = 0;
      pose.cushion = 0;
      pose.effort = 0;
    });
    const activeTouches = state.longPass
      ? [{ touch: state.longPass, f: state.longPass.f }]
      : touches.map((touch) => ({ touch, f: (progress - touch.start) / (touch.end - touch.start) }));
    activeTouches.forEach(({ touch, f }) => {
      if (f <= 0 || f >= 1.0001) return;
      const passer = poses[touch.from];
      const passerPos = holders[touch.from];
      const target = touch.to < 0 ? goalTarget : holders[touch.to];

      // Passer: square up to the target, wind up, strike, follow through, then relax.
      const turn = smooth((f - (STRIKE - 0.3)) / 0.16) * (1 - smooth((f - (STRIKE + 0.2)) / 0.3));
      if (turn > passer.yawWeight) {
        passer.yaw = yawTo(passerPos, target);
        passer.yawWeight = turn;
      }
      // Plant, draw the leg back, then whip it through the ball and hold the follow-through.
      const windupStart = STRIKE - 0.25;
      const windupEnd = STRIKE - 0.1;
      if (f < windupStart) passer.kick = 0;
      else if (f < windupEnd) passer.kick = BACKSWING * smooth((f - windupStart) / (windupEnd - windupStart));
      else if (f < STRIKE) {
        const s = (f - windupEnd) / (STRIKE - windupEnd);
        passer.kick = BACKSWING + (THROUGH - BACKSWING) * s * s;
      } else passer.kick = THROUGH * (1 - smooth((f - STRIKE - 0.06) / 0.2));
      passer.effort = Math.max(passer.effort, Math.sin(Math.PI * THREE.MathUtils.clamp((f - (STRIKE - 0.3)) / 0.54, 0, 1)));

      if (touch.to < 0) return;
      // Receiver: open up to the incoming ball, cushion it with a raised foot, turn back.
      const receiver = poses[touch.to];
      const face = smooth((f - (ARRIVE - 0.3)) / 0.14) * (1 - smooth((f - (ARRIVE + 0.06)) / 0.08));
      if (face > receiver.yawWeight) {
        receiver.yaw = yawTo(holders[touch.to], passerPos);
        receiver.yawWeight = face;
      }
      const r = (f - (ARRIVE - 0.1)) / 0.24;
      if (r > 0 && r < 1) {
        receiver.cushion = Math.sin(Math.PI * r);
        receiver.effort = Math.max(receiver.effort, receiver.cushion * 0.6);
      }
    });
  }

  // One continuous broadcast-style camera. It keeps a fixed offset behind (toward
  // our own goal) and above whatever it follows, so it never swings round to a new
  // angle: between passes it holds on the player with the ball, and during a pass
  // it glides with the ball to the receiver. The room left for each card is a
  // sideways slide of camera and aim together, spread across the whole flight.
  const FOLLOW = new THREE.Vector3(0, 4.6, 11);
  const AIM_Y = 1;
  const TRUCK = 2.1;
  const MOBILE_DROP = 1.35;
  // -1/1 = card on the left/right of the player, 0 = no card.
  const cardSide = STATIONS.map((s) => (s.player && !s.prop ? (s.side === "left" ? -1 : 1) : 0));
  const hasCard = cardSide.map((s) => (s ? 1 : 0));
  const followPoint = new THREE.Vector3();

  // Teammates face the camera, so each is seen front-on while their info is up.
  for (let k = 1; k <= last; k += 1) {
    const player = holderPlayers[k];
    player.userData.baseYaw = yawTo(holders[k], holders[k].clone().add(FOLLOW));
    player.rotation.y = player.userData.baseYaw;
  }

  // How far the camera has travelled from passer to receiver (0-1) at touch
  // fraction f: it eases off as the ball is struck and eases in as it arrives.
  const travel = (f) => smooth((f - (STRIKE - 0.04)) / (ARRIVE - (STRIKE - 0.04)));

  // Writes camPoint/lookPoint for following the play from holder a to point `to`.
  function followPose(from, to, t, a, b) {
    followPoint.lerpVectors(from, to, t).setY(0);
    camPoint.copy(followPoint).add(FOLLOW);
    camPoint.y += ballPos.y * 0.25;
    // Aim a little ahead toward the ball, rising with a lofted one.
    lookPoint.set(
      followPoint.x + (ballPos.x - followPoint.x) * 0.3,
      AIM_Y + ballPos.y * 0.35,
      followPoint.z + (ballPos.z - followPoint.z) * 0.3,
    );
    const sideA = a < 0 ? 0 : cardSide[a];
    const sideB = b < 0 ? 0 : cardSide[b];
    if (state.mobile) {
      const cardA = a < 0 ? 0 : hasCard[a];
      const cardB = b < 0 ? 0 : hasCard[b];
      lookPoint.y -= MOBILE_DROP * (cardA + (cardB - cardA) * t);
    } else {
      // Camera looks down -z, so screen-right is +x.
      const slide = (sideA + (sideB - sideA) * t) * TRUCK;
      camPoint.x += slide;
      lookPoint.x += slide;
    }
  }

  // How far a long pass's receiver card has faded in (0-1).
  const longPassSettle = (f) => smooth((f - (ARRIVE - 0.04)) / (1 - (ARRIVE - 0.04)));

  // Card timeline within a section, as fractions of that section's scroll: the
  // passer's info fades as they wind up, the receiver's as the ball arrives.
  const PASS_SHOT = { in: [0.3, 0.44], out: [0.88, 1] };
  // The opening wide shot drops down behind the keeper before his kick.
  const KICKOFF_DROP = [0.12, 0.42];
  const ramp = (x, [a, b]) => smooth((x - a) / (b - a));

  // `current` drives the camera; `action` drives the ball and the players' touches.
  const state = {
    target: 0,
    current: 0,
    actionTarget: 0,
    action: 0,
    longPass: null,
    shortcutTarget: null,
    shortcutSettle: null,
    mobile: false,
    running: true,
  };
  const lookPoint = new THREE.Vector3();
  const camPoint = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const clock = new THREE.Clock();

  function resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    state.mobile = width < 820;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = state.mobile ? 62 : 46;
    camera.updateProjectionMatrix();
    frame.width = width;
    frame.height = height;
  }

  function placeCamera(progress) {
    const n = STATIONS.length;
    if (progress > n - 1) {
      // #9's shot: glide with the ball into the net.
      followPose(holders[last], goalTarget, travel(Math.min(1, progress - last)), last, -1);
      return;
    }
    const c = THREE.MathUtils.clamp(progress, 0, n - 1);
    const i = Math.min(Math.floor(c), n - 2);
    const f = c - i;
    followPose(holders[i], holders[i + 1], travel(f), i, i + 1);
    if (i === 0) {
      const drop = ramp(f, KICKOFF_DROP);
      camPoint.lerpVectors(rig.cameras[0], camPoint, drop);
      lookPoint.lerpVectors(rig.looks[0], lookPoint, drop);
    }
  }

  // How present each station's info is (0-1): it fades in as the ball reaches that
  // player and out as the camera leaves to follow their pass.
  function presenceAt(k, progress) {
    // On a long pass only the receiver's card shows, fading in as the camera settles.
    if (state.longPass) return k === state.longPass.to ? longPassSettle(state.longPass.f) : 0;
    const c = progress;
    if (c >= k - 1 && c <= k && k > 0) return ramp(c - (k - 1), PASS_SHOT.out);
    if (c >= k && c < k + 1) return 1 - ramp(c - k, PASS_SHOT.in);
    return 0;
  }

  // After the goal the camera tilts up to the big screen.
  const screenLook = new THREE.Vector3(SCREEN.center[0], SCREEN.center[1] - 1, SCREEN.center[2]);
  const screenCam = new THREE.Vector3();
  function revealAt(action) {
    return state.longPass ? 0 : smooth((action - last - ARRIVE) / 0.09);
  }

  const projected = new THREE.Vector3();
  const toCamera = new THREE.Vector3();
  const viewDir = new THREE.Vector3();
  const frame = {
    width: 0,
    height: 0,
    mobile: false,
    stations: STATIONS.map(() => ({ presence: 0, x: 0, chestY: 0, feetY: 0, visible: false })),
    screen: { presence: 0, corners: [[0, 0], [0, 0], [0, 0], [0, 0]], visible: false },
  };
  // World -> CSS pixels. Returns false if the point is behind the camera.
  function toScreen(point, out) {
    camera.getWorldDirection(viewDir);
    if (toCamera.subVectors(point, camera.position).dot(viewDir) <= 0.05) return false;
    projected.copy(point).project(camera);
    out[0] = (projected.x * 0.5 + 0.5) * frame.width;
    out[1] = (-projected.y * 0.5 + 0.5) * frame.height;
    return true;
  }
  const tmpXY = [0, 0];
  const corner = new THREE.Vector3();
  function projectQuad(target, corners, matrix) {
    target.visible = corners.every((c, i) => {
      corner.set(c[0], c[1], c[2]);
      if (matrix) corner.applyMatrix4(matrix);
      return toScreen(corner, target.corners[i]);
    });
  }
  const sz = SCREEN.center[2] + 0.32;
  const screenCorners = [
    [SCREEN.center[0] - SCREEN.width / 2, SCREEN.center[1] + SCREEN.height / 2, sz],
    [SCREEN.center[0] + SCREEN.width / 2, SCREEN.center[1] + SCREEN.height / 2, sz],
    [SCREEN.center[0] + SCREEN.width / 2, SCREEN.center[1] - SCREEN.height / 2, sz],
    [SCREEN.center[0] - SCREEN.width / 2, SCREEN.center[1] - SCREEN.height / 2, sz],
  ];

  function reportFrame() {
    if (!onFrame) return;
    camera.updateMatrixWorld();
    frame.mobile = state.mobile;
    STATIONS.forEach((station, k) => {
      const out = frame.stations[k];
      out.presence = station.player && !station.prop ? presenceAt(k, state.current) : 0;
      if (out.presence <= 0) return;
      const pos = holders[k];
      corner.set(pos.x, 1.2, pos.z);
      out.visible = toScreen(corner, tmpXY);
      out.x = tmpXY[0];
      out.chestY = tmpXY[1];
      corner.set(pos.x, 0, pos.z);
      toScreen(corner, tmpXY);
      out.feetY = tmpXY[1];
    });
    frame.screen.presence = revealAt(state.action);
    if (frame.screen.presence > 0) projectQuad(frame.screen, screenCorners, null);
    onFrame(frame);
  }

  function render() {
    if (!state.running) return;
    const delta = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    state.current = reducedMotion
      ? state.target
      : THREE.MathUtils.damp(state.current, state.target, 3.2, delta);
    // Damped too, so a single wheel notch still plays out as a smooth kick.
    state.action = reducedMotion
      ? state.actionTarget
      : THREE.MathUtils.damp(state.action, state.actionTarget, 4, delta);
    if (state.longPass) {
      state.longPass.f = THREE.MathUtils.clamp((performance.now() - state.longPass.startedAt) / state.longPass.duration, 0, 1);
      if (state.longPass.f >= 1) {
        const destination = state.longPass.to;
        state.action = destination;
        state.current = destination;
        state.longPass = null;
      }
    }

    if (state.longPass) placeLongPass(state.longPass);
    else placeBall(state.action);
    if (state.longPass) {
      // The same gliding camera as a normal pass, just over a longer ball. It
      // blends in from wherever the camera was, in case the visitor clicked mid-pass.
      const pass = state.longPass;
      const joinIn = smooth(pass.f / 0.2);
      followPose(holders[pass.from], holders[pass.to], travel(pass.f), pass.from, pass.to);
      camPoint.lerpVectors(pass.cameraStart, camPoint, joinIn);
      lookPoint.lerpVectors(pass.lookStart, lookPoint, joinIn);
      if (pass.to === 0) {
        // Back to kickoff: ease up onto the wide opening view.
        const settle = longPassSettle(pass.f);
        camPoint.lerp(rig.cameras[0], settle);
        lookPoint.lerp(rig.looks[0], settle);
      }
    } else {
      placeCamera(state.current);
    }
    const reveal = revealAt(state.action);
    if (reveal > 0) {
      // Raised so the near stand drops out of the bottom of the frame.
      screenCam.set(0, 9, SCREEN.center[2] + (state.mobile ? 50 : 36));
      camPoint.lerp(screenCam, reveal);
      lookPoint.lerp(screenLook, reveal);
    }
    const moved = ballPos.distanceTo(lastBallPos);
    if (moved > 1e-4) {
      spinAxis.subVectors(ballPos, lastBallPos).setY(0).cross(up).normalize().negate();
      if (spinAxis.lengthSq() > 0) ball.rotateOnWorldAxis(spinAxis, moved / BALL_R);
    }
    ball.position.copy(ballPos);
    lastBallPos.copy(ballPos);
    const shotF = touchFraction(shot, state.action);
    const scored = !state.longPass && (state.action >= last + 1 || shotF >= ARRIVE);
    if (scored !== state.scored) {
      state.scored = scored;
      onGoalChange?.(scored);
    }
    // The net billows outward as the ball hits it.
    const netHit = state.action >= last + 1 ? 1 : smooth((shotF - ARRIVE) / 0.08);
    awayNet.scale.set(1, 1, 1 + netHit * 0.22);
    awayNet.position.z = Math.sign(awayGoal.position.z) * (1 + netHit * 0.22);
    camera.position.copy(camPoint);
    if (!reducedMotion) camera.position.y += Math.sin(t * 0.8) * 0.05;
    camera.lookAt(lookPoint);

    if (!reducedMotion) {
      players.forEach((player) => {
        const { legs, arms, phase, ring } = player.userData;
        const sway = Math.sin(t * 2.2 + phase);
        legs[0].rotation.x = sway * 0.12;
        legs[1].rotation.x = -sway * 0.12;
        arms[0].rotation.x = -sway * 0.18;
        arms[1].rotation.x = sway * 0.18;
        if (ring) ring.scale.setScalar(1 + Math.sin(t * 3 + phase) * 0.06);
      });
      stars.rotation.y += delta * 0.004;
    }

    // Kicks and first touches are scroll-driven, so they also play with reduced motion.
    poseTouches(state.action);
    holderPlayers.forEach((player, i) => {
      const pose = poses[i];
      const { legs, arms, baseYaw, phase } = player.userData;
      const idle = reducedMotion ? 0 : Math.sin(t * 2.2 + phase);
      const yaw = pose.yawWeight > 0 ? baseYaw + wrapAngle(pose.yaw - baseYaw) * pose.yawWeight : baseYaw;
      player.rotation.y = yaw;
      // Right leg kicks (positive = back-swing) or lifts forward to cushion.
      legs[1].rotation.x = pose.kick !== 0 ? pose.kick : -pose.cushion * 0.8 - idle * 0.12;
      legs[0].rotation.x = (pose.kick !== 0 ? -0.12 * pose.effort : 0.08 * pose.cushion) + idle * 0.12 * (1 - pose.effort);
      // Arms open for balance; the left arm drives forward against the kicking leg.
      arms[0].rotation.z = -0.12 - 0.75 * pose.effort;
      arms[1].rotation.z = 0.12 + 0.45 * pose.effort;
      arms[0].rotation.x = -0.55 * pose.effort - idle * 0.18 * (1 - pose.effort);
      arms[1].rotation.x = 0.25 * pose.effort + idle * 0.18 * (1 - pose.effort);
      // Lean back into the strike, forward over the ball when receiving.
      player.rotation.x = pose.kick < 0 ? 0.1 * pose.kick * pose.effort : 0.06 * pose.cushion;
    });

    renderer.render(scene, camera);
    reportFrame();
    requestAnimationFrame(render);
  }

  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(render);

  return {
    setProgress(value, action = value) {
      if (state.shortcutTarget !== null) {
        if (Math.abs(value - state.shortcutSettle) < 0.02) {
          state.shortcutTarget = null;
        } else {
          // Browser smooth scrolling reports every skipped section. Keep those
          // intermediate values from putting the camera back on the weave.
          state.target = state.shortcutTarget;
          return;
        }
      }
      state.target = value;
      state.actionTarget = action;
    },
    jumpTo(value) {
      state.shortcutTarget = null;
      state.target = value;
      state.current = value;
      state.actionTarget = value;
      state.action = value;
    },
    // `settle` is the scroll position the page will come to rest at (the page end
    // for #9, so his shot plays once the long ball lands).
    longPass(from, to, settle = to) {
      if (from === to || from < 0 || to < 0 || from > last || to > last) return;
      const distance = holders[to].distanceTo(holders[from]);
      state.shortcutTarget = to;
      state.shortcutSettle = settle;
      state.target = to;
      state.actionTarget = to;
      state.longPass = {
        from,
        to,
        f: 0,
        cameraStart: camPoint.clone(),
        lookStart: lookPoint.clone(),
        startedAt: performance.now(),
        duration: THREE.MathUtils.clamp(1400 + distance * 10, 1700, 2300),
      };
    },
    dispose() {
      state.running = false;
      window.removeEventListener("resize", resize);
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((m) => {
          if (!m) return;
          if (m.map) m.map.dispose();
          m.dispose();
        });
      });
      renderer.dispose();
    },
  };
}
