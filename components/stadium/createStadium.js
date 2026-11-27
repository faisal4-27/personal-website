import * as THREE from "three";

// Pitch is 68m x 105m; +z is Faisal's own goal, the camera travels toward -z.
const PITCH_W = 68;
const PITCH_L = 105;

const COLORS = {
  sky: 0x050806,
  grassA: "#2f9a48",
  grassB: "#278a3f",
  apron: 0x1c6a33,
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

// Featured teammates: one per résumé section. `side` is where the HTML card
// sits on desktop; the camera frames the player on the opposite side.
export const STATIONS = [
  { id: "kickoff", camera: [0, 17, 70], look: [0, 0, 20] },
  { id: "about", player: [-7, 0, 32], number: 10, offset: [5.2, 2.1, 6.4], side: "left" },
  { id: "experience", player: [9, 0, 11], number: 8, offset: [-5.2, 2.1, 6.4], side: "right" },
  { id: "projects", player: [-8, 0, -10], number: 7, offset: [5.2, 2.2, 6.6], side: "left" },
  { id: "skills", player: [8, 0, -28], number: 4, offset: [-5.2, 2.1, 6.4], side: "right" },
  // Camera lines up behind #9 and aims between him and the net so the shot stays in frame.
  { id: "contact", player: [3, 0, -40], number: 9, offset: [1.5, 2.6, 8.5], side: "left", look: [-0.5, 1.2, -46] },
];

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

function pitchTexture() {
  const scale = 16;
  const canvas = document.createElement("canvas");
  canvas.width = PITCH_W * scale;
  canvas.height = PITCH_L * scale;
  const ctx = canvas.getContext("2d");
  const m = (v) => v * scale;

  const stripes = 14;
  for (let i = 0; i < stripes; i += 1) {
    ctx.fillStyle = i % 2 ? COLORS.grassA : COLORS.grassB;
    ctx.fillRect(0, (canvas.height / stripes) * i, canvas.width, canvas.height / stripes + 1);
  }

  ctx.strokeStyle = "rgba(255,255,255,0.95)";
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.lineWidth = m(0.14);
  const inset = m(1);
  const w = canvas.width - inset * 2;
  const h = canvas.height - inset * 2;
  ctx.strokeRect(inset, inset, w, h);
  ctx.beginPath();
  ctx.moveTo(inset, canvas.height / 2);
  ctx.lineTo(canvas.width - inset, canvas.height / 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(canvas.width / 2, canvas.height / 2, m(9.15), 0, Math.PI * 2);
  ctx.stroke();

  const spot = (x, y) => {
    ctx.beginPath();
    ctx.arc(x, y, m(0.25), 0, Math.PI * 2);
    ctx.fill();
  };
  spot(canvas.width / 2, canvas.height / 2);

  [inset, canvas.height - inset].forEach((goalLine, index) => {
    const dir = index === 0 ? 1 : -1;
    const box = (bw, bd) => {
      ctx.strokeRect(
        canvas.width / 2 - m(bw / 2),
        dir > 0 ? goalLine : goalLine - m(bd),
        m(bw),
        m(bd),
      );
    };
    box(40.3, 16.5);
    box(18.3, 5.5);
    const penaltyY = goalLine + dir * m(11);
    spot(canvas.width / 2, penaltyY);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, dir > 0 ? goalLine + m(16.5) : 0, canvas.width, dir > 0 ? canvas.height : goalLine - m(16.5));
    ctx.clip();
    ctx.beginPath();
    ctx.arc(canvas.width / 2, penaltyY, m(9.15), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });

  [[inset, inset], [canvas.width - inset, inset], [inset, canvas.height - inset], [canvas.width - inset, canvas.height - inset]].forEach(
    ([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, m(1), 0, Math.PI * 2);
      ctx.stroke();
    },
  );

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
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

function pick(list, i) {
  return list[i % list.length];
}

function createPlayer({ kit, shorts, number, seed, toon }) {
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
    plate.position.set(0, 1.38, 0.2);
    group.add(plate);
    const back = plate.clone();
    back.position.z = -0.2;
    back.rotation.y = Math.PI;
    group.add(back);
  }

  group.userData = { legs, arms, phase: seed * 1.7 };
  return group;
}

function createBall(toon) {
  const ball = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.22, 1),
    new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: toon }),
  );
  const patches = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.225, 0),
    new THREE.MeshBasicMaterial({ color: COLORS.ink, wireframe: true }),
  );
  ball.add(patches);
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
    const cam = p.clone().add(new THREE.Vector3(...station.offset));
    cams.push(cam);
    looks.push(station.look ? new THREE.Vector3(...station.look) : p.clone().add(new THREE.Vector3(0, 1.15, 0)));
    featured.push({ station, position: p, camera: cam });
  });

  // Between stations the camera pulls up and out to a broadcast-style overview of
  // the passing lane (same framing as the long-pass shortcut), so both passer and
  // receiver stay readable, then settles back in behind the receiver.
  const camPoints = [];
  const lookPoints = [];
  const opponents = [];
  for (let i = 0; i < cams.length; i += 1) {
    camPoints.push(cams[i]);
    lookPoints.push(looks[i]);
    if (i === cams.length - 1) break;
    const from = subjects[i];
    const to = subjects[i + 1];
    const route = to.clone().sub(from).setY(0);
    const distance = route.length();
    const laneMid = from.clone().lerp(to, 0.5).setY(1.2);
    const side = new THREE.Vector3(-route.z, 0, route.x).normalize();
    const camSide = cams[i].clone().add(cams[i + 1]).multiplyScalar(0.5).sub(laneMid);
    if (side.dot(camSide) < 0) side.negate();
    // Lean the overview back toward the attacking direction's rear so it reads as
    // a raised behind-the-play view rather than a hard cut to the touchline.
    side.add(new THREE.Vector3(0, 0, 0.6)).normalize();
    const overview = laneMid
      .clone()
      .addScaledVector(side, THREE.MathUtils.clamp(distance * 0.6, 14, 30))
      .setY(THREE.MathUtils.clamp(distance * 0.42, 10, 20));
    camPoints.push(overview);
    lookPoints.push(laneMid);

    // Opponents stay where the old low weave placed them so the pitch layout is unchanged.
    const swing = i % 2 === 0 ? -1 : 1;
    const mid = cams[i].clone().lerp(cams[i + 1], 0.5);
    mid.x += swing * 3.2;
    opponents.push(new THREE.Vector3(mid.x - swing * 2.2, 0, mid.z - 1.5));
  }

  return {
    camCurve: new THREE.CatmullRomCurve3(camPoints, false, "centripetal"),
    lookCurve: new THREE.CatmullRomCurve3(lookPoints, false, "centripetal"),
    cameras: cams,
    pointCount: camPoints.length,
    featured,
    opponents,
  };
}

export function createStadium(canvas, { reducedMotion = false, onGoalChange } = {}) {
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

  const apron = new THREE.Mesh(
    new THREE.PlaneGeometry(PITCH_W + 20, PITCH_L + 20),
    new THREE.MeshLambertMaterial({ color: COLORS.apron }),
  );
  apron.rotation.x = -Math.PI / 2;
  apron.position.y = -0.02;
  apron.receiveShadow = true;
  scene.add(apron);

  const pitch = new THREE.Mesh(
    new THREE.PlaneGeometry(PITCH_W + 2, PITCH_L + 2),
    new THREE.MeshLambertMaterial({ map: pitchTexture() }),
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
      { kit: COLORS.home, shorts: COLORS.homeShorts, number: station.number, seed: i },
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
      { kit: COLORS.away, shorts: COLORS.awayShorts, number: [5, 6, 3, 2, 11][i % 5], seed: i + 7 },
      position,
      new THREE.Vector3(position.x, 0, position.z + 10),
    );
  });

  // Filler squad so the pitch reads as a live match from the wide opening shot.
  const filler = [
    [-20, 22, "home"], [22, 28, "home"], [-24, -4, "home"], [18, -6, "home"], [-18, -30, "home"],
    [-12, 8, "away"], [20, 2, "away"], [-22, -18, "away"], [16, -18, "away"], [-8, -34, "away"], [10, -40, "away"],
  ];
  filler.forEach(([x, z, team], i) => {
    const home = team === "home";
    addPlayer(
      {
        kit: home ? COLORS.home : COLORS.away,
        shorts: home ? COLORS.homeShorts : COLORS.awayShorts,
        number: [2, 3, 5, 6, 11, 14, 17, 20, 21, 23, 15][i],
        seed: i + 13,
      },
      new THREE.Vector3(x, 0, z),
      new THREE.Vector3(0, 0, home ? -60 : 60),
    );
  });
  const keeperPlayer = addPlayer({ kit: COLORS.keeper, shorts: COLORS.ink, number: 1, seed: 3 }, new THREE.Vector3(...KEEPER_START), new THREE.Vector3(0, 0, 0));
  addPlayer({ kit: COLORS.keeperAlt, shorts: COLORS.ink, number: 1, seed: 5 }, new THREE.Vector3(1.5, 0, -PITCH_L / 2 + 2), new THREE.Vector3(0, 0, 0));

  // One match ball. Its position is a pure function of scroll progress:
  // keeper (0) -> #10 (1) -> #8 (2) -> #7 (3) -> #4 (4) -> #9, who shoots (5).
  const ball = createBall(toon);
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
  // The camera holds on the passer for the first 30% of a section, so the wind-up and
  // strike happen in full view; the ball then flies as the camera follows and lands
  // as the camera reaches the receiver.
  // wind-up -> STRIKE (ball leaves the boot) -> flight -> ARRIVE -> first touch.
  const STRIKE = 0.3;
  const ARRIVE = 0.86;
  const SETTLE = 0.12;
  const BACKSWING = 1.15;
  const THROUGH = -1.45;
  const SHOT_START = 0.55; // share of the last section spent on the pass to #9
  const touches = [];
  for (let i = 0; i < last - 1; i += 1) touches.push({ from: i, to: i + 1, start: i, end: i + 1 });
  touches.push({ from: last - 1, to: last, start: last - 1, end: last - 1 + SHOT_START });
  const shot = { from: last, to: -1, start: last - 1 + SHOT_START, end: last };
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
    if (progress >= last) return ballPos.copy(goalTarget);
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
      const turn = smooth(f / (STRIKE * 0.55)) * (1 - smooth((f - 0.5) / 0.3));
      if (turn > passer.yawWeight) {
        passer.yaw = yawTo(passerPos, target);
        passer.yawWeight = turn;
      }
      // Plant, draw the leg back, then whip it through the ball and hold the follow-through.
      const windupStart = STRIKE * 0.18;
      const windupEnd = STRIKE * 0.68;
      if (f < windupStart) passer.kick = 0;
      else if (f < windupEnd) passer.kick = BACKSWING * smooth((f - windupStart) / (windupEnd - windupStart));
      else if (f < STRIKE) {
        const s = (f - windupEnd) / (STRIKE - windupEnd);
        passer.kick = BACKSWING + (THROUGH - BACKSWING) * s * s;
      } else passer.kick = THROUGH * (1 - smooth((f - STRIKE - 0.06) / 0.2));
      passer.effort = Math.max(passer.effort, Math.sin(Math.PI * THREE.MathUtils.clamp(f / (STRIKE + 0.24), 0, 1)));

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

  // `current` drives the camera; `action` drives the ball and the players' touches.
  const state = {
    target: 0,
    current: 0,
    actionTarget: 0,
    action: 0,
    longPass: null,
    shortcutTarget: null,
    mobile: false,
    running: true,
  };
  const lookPoint = new THREE.Vector3();
  const camPoint = new THREE.Vector3();
  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();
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
  }

  function frameShift(progress) {
    // Shift the look point so the featured player sits beside the HTML card
    // (desktop) or above it (mobile).
    const index = Math.round(progress);
    const station = STATIONS[index];
    const closeness = 1 - Math.min(1, Math.abs(progress - index) * 2.2);
    if (!station?.player || closeness <= 0) return;
    forward.subVectors(lookPoint, camPoint).normalize();
    right.crossVectors(forward, up).normalize();
    if (state.mobile) {
      lookPoint.y -= 1.35 * closeness;
    } else {
      const dir = station.side === "left" ? -1 : 1;
      lookPoint.addScaledVector(right, dir * 2.1 * closeness);
    }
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
        // Arriving at #9 leaves enough action clock for his shot to play normally.
        state.action = destination === last ? shot.start : destination;
        state.current = destination;
        state.longPass = null;
      }
    }

    const u = THREE.MathUtils.clamp(state.current / (STATIONS.length - 1), 0, 1);
    rig.camCurve.getPoint(u, camPoint);
    rig.lookCurve.getPoint(u, lookPoint);
    if (!state.longPass) frameShift(state.current);

    if (state.longPass) placeLongPass(state.longPass);
    else placeBall(state.action);
    if (state.longPass) {
      // Establish the entire passing lane and let the ball travel across the
      // frame. Only after it arrives do we cut in toward the receiver.
      const pullUp = smooth((state.longPass.f - 0.02) / 0.22);
      const zoomIn = smooth((state.longPass.f - (ARRIVE - 0.1)) / (1 - (ARRIVE - 0.1)));
      camPoint.lerpVectors(state.longPass.cameraStart, state.longPass.overviewPoint, pullUp);
      camPoint.lerp(rig.cameras[state.longPass.to], zoomIn);
      lookPoint.lerpVectors(state.longPass.sourceLook, state.longPass.overviewLook, pullUp);
      lookPoint.lerp(state.longPass.receiverLook, zoomIn);
    }
    const moved = ballPos.distanceTo(lastBallPos);
    if (moved > 1e-4) {
      spinAxis.subVectors(ballPos, lastBallPos).setY(0).cross(up).normalize().negate();
      if (spinAxis.lengthSq() > 0) ball.rotateOnWorldAxis(spinAxis, moved / BALL_R);
    }
    ball.position.copy(ballPos);
    lastBallPos.copy(ballPos);
    const shotF = touchFraction(shot, state.action);
    const scored = !state.longPass && (state.action >= last || shotF >= ARRIVE);
    if (scored !== state.scored) {
      state.scored = scored;
      onGoalChange?.(scored);
    }
    // The net billows outward as the ball hits it.
    const netHit = state.action >= last ? 1 : smooth((shotF - ARRIVE) / 0.08);
    awayNet.scale.set(1, 1, 1 + netHit * 0.22);
    awayNet.position.z = Math.sign(awayGoal.position.z) * (1 + netHit * 0.22);
    if (!reducedMotion) camPoint.y += Math.sin(t * 0.8) * 0.05;
    camera.position.copy(camPoint);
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
    requestAnimationFrame(render);
  }

  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(render);

  return {
    setProgress(value, action = value) {
      if (state.shortcutTarget !== null) {
        if (Math.abs(value - state.shortcutTarget) < 0.02) {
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
    longPass(from, to) {
      if (from === to || from < 0 || to < 0 || from > last || to > last) return;
      const route = holders[to].clone().sub(holders[from]).setY(0);
      const distance = route.length();
      const side = new THREE.Vector3(-route.z, 0, route.x).normalize();
      if (side.dot(camera.position.clone().sub(holders[from])) < 0) side.negate();
      const overviewLook = holders[from].clone().lerp(holders[to], 0.5).setY(1.2);
      const overviewPoint = overviewLook
        .clone()
        .addScaledVector(side, THREE.MathUtils.clamp(distance * 0.55, 14, 38))
        .setY(THREE.MathUtils.clamp(distance * 0.38, 11, 26));
      state.shortcutTarget = to;
      state.target = to;
      state.actionTarget = to;
      state.longPass = {
        from,
        to,
        f: 0,
        cameraStart: camera.position.clone(),
        sourceLook: holders[from].clone().setY(1.2),
        receiverLook: holders[to].clone().setY(1.2),
        overviewPoint,
        overviewLook,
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
