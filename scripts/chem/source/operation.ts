import * as T from "three";
import "./operation.css";

// Illustrative transport paths in each part's local frame, separate from the exported assembly.
const tau = 2 * Math.PI;
const blue = 0x22dfff,
  amber = 0xff6720;
const legends = [
  ["轴向循环", "桨叶旋转 · 30 rpm"],
  ["液相横流与下降", "蒸气上升"],
  ["壳程折返", "管程直通"],
];
export function operation(
  id: number,
  asset,
  scene: T.Scene,
  host: HTMLElement,
  controls: HTMLElement,
) {
  const root = new T.Group();
  root.name = "教学流向";
  scene.add(root);
  const legend = document.createElement("div");
  legend.className = "opLegend";
  legend.innerHTML =
    "<span>" +
    legends[id][0] +
    "</span><span>" +
    legends[id][1] +
    "</span><small></small>";
  host.append(legend);
  const play = document.createElement("button"),
    speed = document.createElement("button");
  play.className = "opPlay";
  speed.className = "opSpeed";
  controls.append(play, speed);
  let playing = true,
    rate = 1,
    elapsed = 0,
    mode = "";
  function sync() {
    play.textContent = playing ? "Ⅱ 暂停演示" : "▶ 运行动画";
    play.title = "工作原理演示，独立于拆解与复装";
    play.setAttribute("aria-pressed", String(playing));
    speed.textContent = rate + "×";
    speed.title = "切换演示速度";
  }
  play.onclick = () => {
    playing = !playing;
    sync();
  };
  speed.onclick = () => {
    rate = rate === 1 ? 0.5 : rate === 0.5 ? 2 : 1;
    sync();
  };
  sync();
  const matrix = new T.Matrix4();
  const pool = (count: number, color: number, depth = true) => {
    const obj = new T.InstancedMesh(
      new T.SphereGeometry(1, 9, 6),
      new T.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: depth ? 0.94 : 0.88,
        depthTest: depth,
        depthWrite: false,
        toneMapped: false,
      }),
      count,
    );
    obj.frustumCulled = false;
    obj.renderOrder = 15;
    obj.instanceMatrix.setUsage(T.DynamicDrawUsage);
    obj.count = 0;
    root.add(obj);
    return obj;
  };
  const cool = pool(780, blue, id !== 2),
    hot = pool(760, amber, id !== 2);
  function bead(
    batch: typeof cool,
    x: number,
    y: number,
    z: number,
    r: number,
    sy = r,
    sx = r,
  ) {
    matrix.makeScale(sx, sy, r).setPosition(x, y, z);
    batch.setMatrixAt(batch.count++, matrix);
  }
  const films: T.Mesh[] = [];
  const filmMat = new T.MeshStandardMaterial({
    color: 0x00aed8,
    metalness: 0.17,
    roughness: 0.17,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
    side: T.DoubleSide,
  });
  if (id === 1) {
    const geo = new T.CylinderGeometry(0.996, 0.996, 0.087, 56);
    for (let i = 0; i < 10; i++) {
      const m = new T.Mesh(geo, filmMat);
      films.push(m);
      root.add(m);
    }
  }
  const trays = [];
  for (let i = 0; i < 3; i++)
    for (let j = -1; j <= (i === 0 ? 2 : 1); j++) {
      trays.push({
        index: i + 2,
        y: 1.48 - i * 1.75 + j * 0.582,
        sign: (i + j) % 2 ? -1 : 1,
      });
    }
  function tower(t: number) {
    trays.forEach(({ index, y, sign }, n) => {
      const pos = asset.parts[index].g.position;
      const h = y + pos.y,
        x = pos.x;
      films[n].position.set(x, h + 0.078, 0);
      // Gas issues at the rims of bubble caps. Each tray has an independent local phase.
      for (let u = -2; u <= 2; u++)
        for (let v = -2; v <= 2; v++) {
          const seed = (u * 17 + v * 13 + n * 7 + 208) * 0.618;
          const f = (t * 1.38 + seed) % 1,
            phi = seed * tau;
          const r = 0.043 * Math.sin(Math.PI * f) ** 0.46;
          bead(
            hot,
            x + u * 0.273 + 0.104 * Math.sin(phi + f * 0.46),
            h + 0.11 + 0.425 * f,
            v * 0.273 + 0.104 * Math.cos(phi + f * 0.46),
            r,
            r * 1.42,
          );
        }
      // Liquid crosses the deck before turning down its alternating side channel.
      for (let row = -2; row <= 2; row++)
        for (let k = 0; k < 5; k++) {
          const z = row * 0.18,
            f = (k * 0.2 + t * 0.44 + n * 0.43 + row * 0.071 + 3) % 1;
          const dx = f < 0.74 ? -0.79 + (1.71 * f) / 0.74 : 0.921;
          const dy = f < 0.74 ? 0.113 : 0.113 - ((f - 0.74) / 0.26) * 0.58;
          const fall = f >= 0.74;
          bead(
            cool,
            x + sign * (fall ? 1.006 : dx),
            h + dy,
            z,
            0.024,
            fall ? 0.065 : 0.023,
            fall ? 0.022 : 0.056,
          );
        }
    });
  }
  function stir(t: number) {
    const rotor = asset.parts[3].g;
    rotor.rotation.y = t * Math.PI;
    const p = rotor.position;
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 10; i++)
        for (let k = 0; k < 9; k++) {
          const f = (i * 0.1 + t * 0.38 + j * 0.173 - k * 0.004 + 1) % 1;
          const a = i * 2.4 + j + t * 1.75 + f * 2.2;
          const r = 0.84 + 0.34 * Math.cos(tau * f),
            y = 0.49 - j * 1.24 + 0.52 * Math.sin(tau * f);
          bead(
            cool,
            p.x + Math.cos(a) * r,
            p.y + y,
            Math.sin(a) * r,
            0.032 * (1 - k / 11),
          );
        }
  }
  function exchange(t: number) {
    const p = asset.parts[3].g.position;
    // The tube bundle and baffles travel together. Use an X-ray overlay for the internal paths.
    for (let j = -3; j <= 3; j++)
      for (let n = 0; n < 5; n++)
        for (let k = 0; k < 6; k++) {
          const f = (t * 0.39 + n * 0.2 + j * 0.027 - k * 0.005 + 1) % 1;
          bead(hot, p.x - 1.9 + 3.8 * f, j * 0.198, 0.396, 0.044 * (1 - k / 8));
        }
    // Alternating windows are at +/- Z, since the bundle axis is X.
    for (let j = -1; j <= 1; j++)
      for (let i = 0; i < 16; i++)
        for (let k = 0; k < 6; k++) {
          const f = (t * 0.21 + i / 16 - k * 0.0024 + j * 0.018 + 1) % 1;
          const x = 1.53 - 3.06 * f;
          bead(
            cool,
            p.x + x,
            j * 0.15 + 0.26 * Math.sin((x * Math.PI) / 0.64),
            0.75 * Math.cos((Math.PI * x) / 0.64),
            0.042 * (1 - k / 8),
          );
        }
  }
  function update(dt: number, q: number) {
    if (playing) elapsed += dt * rate;
    const text =
      (playing ? "运行动画" : "已暂停") +
      (q > 0.01 ? " · 分段示意" : " · 原理示意");
    if (text !== mode) {
      legend.querySelector("small").textContent = text;
      mode = text;
    }
    cool.count = hot.count = 0;
    if (id === 0) stir(elapsed);
    else if (id === 1) tower(elapsed);
    else exchange(elapsed);
    cool.instanceMatrix.needsUpdate = hot.instanceMatrix.needsUpdate = true;
  }
  function dispose() {
    if (id === 0) asset.parts[3].g.rotation.y = 0;
    root.removeFromParent();
    for (const b of [cool, hot]) {
      b.dispose();
      b.geometry.dispose();
      b.material.dispose();
    }
    films[0]?.geometry.dispose();
    filmMat.dispose();
    legend.remove();
    play.remove();
    speed.remove();
  }
  return {
    update,
    dispose,
    reset: () => {
      elapsed = 0;
      rate = 1;
      playing = true;
      sync();
    },
    running: () => playing,
    rate: () => rate,
  };
}
