import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {createIndustrialMaterials} from "./materials"
const finishes=createIndustrialMaterials()
const tau = 2 * Math.PI;
export const v = (...a: number[]) => new T.Vector3(...a);
function alloy(color: number, metalness = 0.8, roughness = 0.24) {
  return new T.MeshStandardMaterial({
    color,
    metalness,
    roughness,
    side: T.DoubleSide,
  });
}
const silver = alloy(0x9cadbf),
  rim = alloy(0xf4fafc, 0.96, 0.17),
  dark = alloy(0x334357, 0.64),
  teal = alloy(0x065881, 0.48),
  gold = alloy(0xf6ad38, 0.55),
  cu = alloy(0xe58950, 0.75),
  water = alloy(0x168f98, 0.27),
  white = alloy(0xe7eaeb, 0.31);
function put(
  g: T.Object3D,
  geo: T.BufferGeometry,
  m: T.Material,
  x: number,
  y: number,
  z: number,
) {
  const obj = new T.Mesh(geo, m);
  obj.position.set(x, y, z);
  g.add(obj);
  return obj;
}
function group(g: T.Object3D, x = 0, y = 0, z = 0) {
  let a = new T.Group();
  a.position.set(x, y, z);
  g.add(a);
  return a;
}
function box(g, x, y, z, w, h, d, m = silver) {
  return put(g, new T.BoxGeometry(w, h, d), m, x, y, z);
}
function cyl(g, y, r, h, m = silver, x = 0, z = 0, n = 64) {
  return put(g, new T.CylinderGeometry(r, r, h, n), m, x, y, z);
}
function ring(g, y, r, w, m = rim) {
  put(g, new T.TorusGeometry(r, w, 10, 72), m, 0, y, 0).rotation.x =
    Math.PI / 2;
}
function cap(g, y, r, m = silver) {
  put(g, new T.SphereGeometry(r, 56, 24), m, 0, y, 0).scale.y = 0.44;
}
function around(n, r, fn) {
  for (let i = 0; i < n; i++)
    fn(r * Math.sin((tau * i) / n), r * Math.cos((tau * i) / n), (tau * i) / n);
}
function flange(g, y, r, n = 24) {
  if (r > 1.07) {
    const loop = new T.Shape();
    loop.absarc(0, 0, r, 0, tau, false);
    const bore = new T.Path();
    bore.absarc(0, 0, r - 0.22, 0, tau, true);
    loop.holes.push(bore);
    put(
      g,
      new T.ExtrudeGeometry(loop, {
        depth: 0.115,
        bevelEnabled: false,
        curveSegments: 36,
      }),
      silver,
      0,
      y - 0.057,
      0,
    ).rotation.x = -Math.PI / 2;
  } else {
    cyl(g, y, r, 0.115, silver);
    cyl(g, y - 0.06, r, 0.018, dark);
  }
  ring(g, y + 0.051, r - 0.012, 0.012);
  around(n, r - 0.071, (x, z) => {
    cyl(g, y + 0.085, 0.046, 0.077, dark, x, z, 6);
    cyl(g, y + 0.13, 0.026, 0.03, rim, x, z, 10);
    cyl(g, y - 0.09, 0.043, 0.055, rim, x, z, 6);
  });
}
function nozzle(g, y, r, a = 0) {
  const arm = group(g, 0, y);
  arm.rotation.y = a;
  const f = group(arm, 0, 0, r + 0.19);
  f.rotation.x = Math.PI / 2;
  cyl(f, 0, 0.14, 0.48, rim);
  flange(f, 0.24, 0.262, 8);
  cyl(f, 0.302, 0.115, 0.012, dark);
}
function shell(g, y, r, h, cut = false) {
  if (cut) {
    const points = [
      [r, -h / 2],
      [r, h / 2],
      [r - 0.06, h / 2],
      [r - 0.06, -h / 2],
      [r, -h / 2],
    ].map(([a, b]) => new T.Vector2(a, b));
    put(g, new T.LatheGeometry(points, 128, 1.39, tau - 2.05), r>1.2?finishes.vesselStainless:finishes.towerMetal, 0, y, 0);
  } else put(g, new T.CylinderGeometry(r, r, h, 72, 1, true), silver, 0, y, 0);
  if(!cut) for (let i = 0; i <= 4; i++) ring(g, y - h / 2 + (i * h) / 4, r, 0.014);
}
function motor(g, y, r = 0.52) {
  cyl(g, y, r, 1.04, teal);
  around(
    36,
    r,
    (x, z, a) => (box(g, x, y, z, 0.032, 0.89, 0.115, teal).rotation.y = a),
  );
  for (let s of [-1, 1]) cyl(g, y + s * 0.54, r + 0.05, 0.09, dark);
  cap(g, y + 0.56, r, teal);
  box(g, r, y, 0.18, 0.31, 0.46, 0.44, teal);
  box(g, r + 0.16, y, 0.18, 0.025, 0.32, 0.31, gold);
  cyl(g, y - 0.81, r * 0.68, 0.46, dark);
  flange(g, y - 1.03, r, 12);
}
function tray(g, y) {
  cyl(g, y, 1.025, 0.053, teal);
  ring(g, y + 0.024, 1, 0.028);
  for (let x = -3; x <= 3; x++)
    for (let z = -3; z <= 3; z++) {
      if (x * x + z * z > 10 || x === 3) continue;
      cyl(g, y + 0.165, 0.027, 0.016, dark, x * 0.273, z * 0.273, 6);
      for (let n = 0; n < 10; n++) {
        const a = (n * tau) / 10;
        box(
          g,
          x * 0.273 + 0.083 * Math.sin(a),
          y + 0.081,
          z * 0.273 + 0.083 * Math.cos(a),
          0.031,
          0.061,
          0.017,
          cu,
        ).rotation.y = a;
      }
      cyl(g, y + 0.07, 0.062, 0.11, rim, x * 0.273, z * 0.273, 12);
      cyl(g, y + 0.132, 0.095, 0.055, gold, x * 0.273, z * 0.273, 16);
    }
  box(g, 0.86, y - 0.215, 0, 0.048, 0.6, 0.94, silver);
  box(g, 0.937, y - 0.215, 0, 0.1, 0.57, 0.88, teal);
}
function bundle(g, plates) {
  for (let y of [-1.82, 1.82]) flange(g, y, 1.02);
  for (let j = -4; j <= 4; j++)
    for (let k = -4; k <= 4; k++) {
      if (j * j + k * k > 18) continue;
      let x = j * 0.198,
        z = k * 0.198;
      cyl(g, 0, 0.064, 3.85, finishes.copperBundle, x, z, 20);
      for (let side of [-1, 1])
        cyl(g, side * 1.886, 0.076, 0.024, rim, x, z, 20);
      for (let s of [-1, 1]) cyl(g, s * 1.929, 0.047, 0.015, dark, x, z, 16);
    }
  for (let i = -2; i <= 2; i++) {
    const q = group(plates, 0, i * 0.64);
    q.rotation.y = i % 2 ? Math.PI : 0;
    const path = new T.Shape();
    path.absarc(0, 0, 0.935, -0.76, Math.PI + 0.76, false);
    path.closePath();
    put(
      q,
      new T.ExtrudeGeometry(path, {
        depth: 0.06,
        bevelEnabled: false,
        curveSegments: 36,
      }),
      silver,
      0,
      0,
      0,
    ).rotation.x = -Math.PI / 2;
  }
}
function hx(g) {
  cyl(g, 0, 1, 3.45);
  for (let k of [-1, 1]) {
    flange(g, k * 1.73, 1.14);
    cap(g, k * 1.81, 1);
    nozzle(g, k * 1.2, 1, k * 1.57);
  }
}
function compact(root: T.Group) {
  const by = new Map<T.Material, T.BufferGeometry[]>();
  root.updateWorldMatrix(true, true);
  const inv = root.matrixWorld.clone().invert();
  root.traverse((o: any) => {
    if (!o.isMesh) return;
    let b = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    b.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    o.geometry.dispose();
    if (!by.has(o.material)) by.set(o.material, []);
    by.get(o.material).push(b);
  });
  root.clear();
  by.forEach((list, m) => {
    const geo = mergeGeometries(list);
    put(root, geo, m, 0, 0, 0);
    list.forEach((b) => b.dispose());
  });
}
export const names = [
  "搅拌反应釜",
  "泡罩精馏塔",
  "管壳式换热器",
  "精馏回流系统",
  "生化水处理",
];
export const codes = ["R-201", "T-301", "E-301", "D-300", "WW-01"];
export function assembly(id: number) {
  const root = new T.Group();
  root.name = names[id];
  const parts: {
    g: T.Group;
    name: string;
    desc: string;
    p: T.Vector3;
    d: T.Vector3;
  }[] = [];
  const flows: { path: T.CurvePath<T.Vector3>; dots: T.Mesh[] }[] = [];
  function part(title: string, p: number[], d: number[] = []) {
    const [name, desc] = title.split(" ");
    const g = group(root);
    g.name = name;
    parts.push({ g, name, desc, p: v(...p), d: v(...d) });
    return g;
  }
  function pipe(pts: number[][], color: number, r = 0.081) {
    const path = new T.CurvePath<T.Vector3>(),
      a = pts.map((p) => v(...p));
    let prev = a[0];
    for (let i = 1; i < a.length - 1; i++) {
      let b = a[i],
        l = b
          .clone()
          .lerp(a[i - 1], Math.min(0.45, 0.2 / b.distanceTo(a[i - 1]))),
        h = b
          .clone()
          .lerp(a[i + 1], Math.min(0.45, 0.2 / b.distanceTo(a[i + 1])));
      path.add(new T.LineCurve3(prev, l));
      path.add(new T.QuadraticBezierCurve3(l, b, h));
      prev = h;
    }
    path.add(new T.LineCurve3(prev, a[a.length - 1]));
    const m = alloy(color, 0.24);
    m.emissive.setHex(color);
    m.emissiveIntensity = 0.37;
    put(root, new T.TubeGeometry(path, 120, r, 16, false), m, 0, 0, 0);
    let dots = Array.from({ length: Math.ceil(path.getLength() / 1.65) }, () =>
      put(
        root,
        new T.SphereGeometry(r * 1.33, 12, 8),
        new T.MeshBasicMaterial({ color: 0xffffdb }),
        0,
        0,
        0,
      ),
    );
    flows.push({ path, dots });
  }
  if (id === 0) {
    let a = part("驱动电机 提供轴功率", [0.5, 3, 0], [0, 2.21, 0]);
    motor(a, 3.32);
    around(18, 0.45, (x, z) => cyl(a, 3.89, 0.033, 0.086, rim, x, z, 6));
    for (let i = 0; i < 4; i++)
      ring(a, 3.93 + i * 0.046, 0.46 - i * 0.045, 0.018, dark);
    const badge = group(a, 0, 3.29, 0.6);
    box(badge, 0, 0, 0, 0.47, 0.37, 0.026, dark);
    for (let j = 0; j < 6; j++)
      box(
        badge,
        -0.03,
        j * 0.044 - 0.12,
        0.018,
        0.3 - (j % 3) * 0.048,
        0.013,
        0.009,
        j === 5 ? gold : rim,
      );
    for (const x of [-0.2, 0.2])
      for (const y of [-0.145, 0.145])
        box(badge, x, y, 0.023, 0.027, 0.027, 0.02, rim);

    let b = part("机械密封 限制轴端泄漏", [0, 2.06, 0.25], [0, 1.67, 0]);
    for (let i = 0; i < 7; i++)
      cyl(b, 1.82 + i * 0.072, i % 2 ? 0.23 : 0.32, 0.069, i % 2 ? dark : gold);
    around(10, 0.267, (x, z) => {
      cyl(b, 2.045, 0.023, 0.58, rim, x, z, 12);
      cyl(b, 2.335, 0.042, 0.055, dark, x, z, 6);
    });
    let c = part("上封头 带进料接管", [1, 1.36, 0], [0, 1, 0]);
    flange(c, 1.2, 1.51);
    cap(c, 1.23, 1.35);
    for (let x of [-0.85, 0.85]) {
      let j = group(c, x, 1.76);
      cyl(j, 0, 0.163, 0.46);
      flange(j, 0.22, 0.27, 8);
      cyl(j, 0.293, 0.118, 0.024, dark);
      ring(j, 0.29, 0.13, 0.018, cu);
    }
    let d = part("三层桨叶 轴向与径向混合", [0.46, 0.49, 0], [1.93, 0.32, 0]);
    cyl(d, 0.03, 0.099, 4.55, rim);
    for (let y of [-1.99, -0.75, 0.49]) {
      cyl(d, y, 0.183, 0.27, dark);
      ring(d, y + 0.12, 0.177, 0.018, rim);
      ring(d, y - 0.12, 0.177, 0.018, rim);
      around(8, 0.14, (x, z) => cyl(d, y + 0.155, 0.023, 0.043, gold, x, z, 6));
      around(4, 0.57, (x, z, a) => {
        let b = group(d, x, y, z);
        b.rotation.y = a;
        box(b, 0, 0, 0, 0.35, 0.062, 0.86, gold).rotation.z = 0.56;
      });
    }
    let e = part("釜体剖面 观察内部空间", [-1.22, -0.45, 0], [-0.95, -0.45, 0]);
    shell(e, -0.8, 1.35, 3.86, true);
    for (let k = 0; k < 9; k++) {
      let theta = 1.46 + k * 0.493;
      const rib = group(
        e,
        1.354 * Math.sin(theta),
        -0.8,
        1.354 * Math.cos(theta),
      );
      rib.rotation.y = theta;
      box(rib, 0, 0, 0, 0.042, 3.76, 0.027, dark);
      for (let l = -4; l <= 4; l++)
        box(rib, 0, 0.42 * l, 0.023, 0.036, 0.036, 0.018, rim);
    }
    for (let y of [-2.44, 0.86]) {
      ring(e, y, 1.348, 0.038, dark);
      ring(e, y + 0.034, 1.35, 0.016, rim);
    }

    for (let y of [-2.73, 1.13]) flange(e, y, 1.49);
    nozzle(e, -1.68, 1.35, -1.57);
    let f = part("下封头 底部出料", [0, -3.1, 0.8], [0, -1.54, 0]);
    cap(f, -2.8, 1.35);
    flange(f, -2.83, 1.49);
    cyl(f, -3.57, 0.19, 0.56);
    flange(f, -3.81, 0.33, 10);
  } else if (id === 1) {
    let a = part("塔顶封头 蒸气出口", [0, 3.86, 0], [0, 1.55, 0]);
    cap(a, 3.25, 1.1);
    flange(a, 3.24, 1.24);
    cyl(a, 3.9, 0.2, 0.55);
    flange(a, 4.13, 0.36, 10);
    let b = part("塔节剖面 连接进料与回流", [-1, 1, 0], [-2.32, 0, 0]);
    shell(b, 0, 1.1, 6.29, true);
    // Split insulation bands and longitudinal fastening strips follow the cutaway.
    for (const y of [-2.42,-1.56,-.77,.77,1.56,2.42]){
      put(b,new T.CylinderGeometry(1.111,1.111,.044,112,1,true,1.39,tau-2.05),rim,0,y,0)
    }
    for(const a of [1.405, 3.14, tau-.675]){
      const x=1.109*Math.sin(a), z=1.109*Math.cos(a)
      box(b,x,0,z,.065,6.18,.021,dark).rotation.y=a
      for(let i=-12;i<=12;i++){
        const pin=cyl(b,.245*i,.016,.03,rim,x*1.018,z*1.018,6)
        pin.quaternion.setFromUnitVectors(v(0,1,0),v(Math.sin(a),0,Math.cos(a)))
      }
    }
    for (let s of [-1, 1]) {
      flange(b, 3.14 * s, 1.24);
      nozzle(b, 2.64 * s, 1.1, -1.55);
    }
    nozzle(b, 0, 1.1, -1.55);
    for (let i = 0; i < 3; i++) {
      let c = part(
        ["上段塔盘 气液接触", "泡罩组件 分散上升蒸气", "降液管 液体逐层下行"][
          i
        ],
        [i === 2 ? -0.9 : 0, 1.48 - i * 1.75, 0],
        [1.15, (1 - i) * 0.94, 0],
      );
      for (let j = -1; j <= (i === 0 ? 2 : 1); j++) {
        const row = group(c);
        row.rotation.y = (i + j) % 2 ? Math.PI : 0;
        tray(row, 1.48 - i * 1.75 + j * 0.582);
      }
    }
    let d = part("塔釜 液相汇集", [0, -3.45, 0.45], [0, -1.4, 0]);
    flange(d, -3.26, 1.24);
    cap(d, -3.28, 1.1);
    cyl(d, -3.98, 0.92, 0.66, dark);
    flange(d, -4.31, 1.13);
  } else if (id === 2) {
    function axial(title, x, dx) {
      const a = part(title, [x, 0, 0.45], [dx, 0, 0]);
      return group(a);
    }
    for (let s of [-1, 1]) {
      let a = axial(
        s < 0 ? "前管箱 管程入口" : "后管箱 管程出口",
        s * 2.38,
        s < 0 ? -4.6 : 1.42,
      );
      a.rotation.z = -Math.PI / 2;
      cyl(a, s * 2.1, 1.04, 0.44, teal);
      cap(a, s * 2.31, 1.04, teal);
      flange(a, s * 1.95, 1.16);
      nozzle(a, s * 2.22, 1.04, 1.57 * s);
    }
    let b = axial("壳体 壳程流体通道", 0.64, 0);
    b.rotation.z = -Math.PI / 2;
    put(b,new T.CylinderGeometry(1.08,1.08,3.45,128,1,true),finishes.vesselStainless,0,0,0)
    for (let y of [-1.62,-.96,.96,1.62]) ring(b,y,1.083,.017,rim)
    for (let y of [-.99,.99]){
      for (let z of [-.52,.52]){
        box(b,1.32,y,z,.37,.085,.07,dark)
        for(let d of [-1,1]){
          const nut=group(b,1.444,y+d*.19,z)
          nut.rotation.z=Math.PI/2
          cyl(nut,0,.054,.043,dark,0,0,6)
          cyl(nut,.026,.03,.024,rim)
        }
      }
    }
    for (let k of [-1, 1]) {
      flange(b, k * 1.716, 1.16);
      nozzle(b, 1.21 * k, 1.08, -1.57);
      box(b, 1.19, k * 0.99, 0, 0.6, 0.21, 1.34, dark);
      box(b, 1.5, k * 0.99, 0, 0.09, 0.52, 1.62, teal);
    }
    let c = axial("管束与管板 隔开两侧流体", -1.68, -3.97);
    c.rotation.z = -Math.PI / 2;
    const plates = axial("弓形折流板 改变壳程流向", 0.64, -3.97);
    plates.rotation.z = -Math.PI / 2;
    bundle(c, plates);
    parts[4].p.set(0.64, 0.36, 0.82);
  } else if (id === 3) {
    let a = part("精馏塔 分离示例进料", [-2.5, 1, 0]);
    a.position.x = -2.5;
    shell(a, 0, 0.88, 6.4, true);
    for (let y of [-3.22, 3.22]) {
      cap(a, y, 0.88);
      flange(a, y, 0.99);
    }
    for (let j = 0; j < 10; j++) {
      let t = group(a, 0, -2.82 + j * 0.605);
      t.scale.setScalar(0.81);
      t.rotation.y = (j % 2) * Math.PI;
      tray(t, 0);
    }
    for (let y of [-2.98, -0.1, 2.85]) {
      ring(a, y, 1.12, 0.154, dark);
      ring(a, y + 0.44, 1.25, 0.031, gold);
      ring(a, y + 0.23, 1.25, 0.019, gold);
      around(16, 1.25, (x, z) => cyl(a, y + 0.22, 0.016, 0.43, gold, x, z, 8));
    }
    let b = part("塔顶冷凝器 蒸气冷凝", [1.08, 3.62, 0]);
    b.position.set(1.08, 3.62, 0);
    b.rotation.z = 1.57;
    b.scale.setScalar(0.52);
    hx(b);
    let c = part("回流罐 收集冷凝液", [3.82, 1.72, 0]);
    c.position.set(3.82, 1.72, 0);
    c.rotation.z = 1.57;
    cyl(c, 0, 0.53, 1.91);
    for (let s of [-1, 1]) {
      cap(c, s * 0.95, 0.53);
      ring(c, s * 0.63, 0.535, 0.047, teal);
      box(c, -0.63, s * 0.63, 0, 0.43, 0.14, 0.8, dark);
    }
    let d = part("回流泵 采出与回流分配", [3.83, -0.64, 0]);
    d.position.set(3.83, -0.64, 0);
    d.rotation.x = 1.57;
    d.scale.setScalar(0.68);
    motor(d, -0.77);
    cyl(d, 0.14, 0.65, 0.6, teal);
    flange(d, 0.45, 0.59);
    let e = part("再沸器 塔釜液部分汽化", [0.81, -3, 0]);
    e.position.set(0.81, -3, 0);
    e.rotation.z = 1.57;
    e.rotation.y = Math.PI;
    e.scale.setScalar(0.61);
    hx(e);
    let f = part("进料口 饱和液体示例", [-4.25, 0, 0]);
    f.position.x = -4.25;
    f.rotation.z = 1.57;
    flange(f, 0, 0.29, 8);
    const hot = 0xff8236,
      cold = 0x16dfc1;
    pipe(
      [
        [-5.8, 0, 0],
        [-3.3, 0, 0],
      ],
      0x51aaff,
    );
    pipe(
      [
        [-2.5, 3.4, 0],
        [-2.5, 4.66, 0],
        [0.42, 4.66, 0],
        [0.42, 4, 0],
      ],
      hot,
    );
    pipe(
      [
        [1.73, 3.3, 0],
        [1.73, 2.63, 0],
        [3.82, 2.63, 0],
        [3.82, 2, 0],
      ],
      cold,
    );
    pipe(
      [
        [3.82, 1.3, 0],
        [3.82, -0.64, 0],
        [3.82, -0.64, 0.59],
      ],
      cold,
    );
    pipe(
      [
        [3.82, -0.64, 0.59],
        [2.43, -0.64, 0.59],
        [2.43, 1.92, 0.59],
        [-1.94, 1.92, 0.59],
      ],
      cold,
    );
    pipe(
      [
        [3.82, -0.64, 0.59],
        [5.7, -0.64, 0.59],
      ],
      cold,
    );
    pipe(
      [
        [-2.5, -3.49, 0],
        [-2.5, -4.44, 0],
        [0.1, -4.44, 0],
        [0.1, -3.57, 0],
      ],
      cold,
    );
    pipe(
      [
        [-2.5, -4.44, 0],
        [-5.8, -4.44, 0],
      ],
      cold,
    );
    pipe(
      [
        [1.55, -2.5, 0],
        [1.55, -1.63, 0],
        [-1.77, -1.63, 0],
      ],
      hot,
    );
  } else {
    let a = part("曝气池 好氧生化处理", [-3.45, 0.36, 1]);
    a.position.x = -3.45;
    const concrete=alloy(0x8c999e,.06,.85)
    for(const side of [-1,1]){
      for(let i=-3;i<=3;i++)box(a,side*2.32,-.22,i*.91,.12,1.58,.11,concrete)
      for(let i=-5;i<=5;i++)cyl(a,1.03,.018,.96,gold,side*2.2,i*.57,10)
      for(const y of [1.07,1.51])box(a,side*2.2,y,0,.043,.043,5.74,gold)
    }
    box(a, 0, -1, 0, 4.6, 0.26, 6, dark);
    box(a, 0, 0.2, 0, 4.36, 0.15, 5.8, water);
    for (let s of [-1, 1]) {
      box(a, s * 2.22, -0.23, 0, 0.16, 1.6, 6, concrete);
      box(a, 0, -0.23, s * 2.91, 4.5, 1.6, 0.18, concrete);
    }
    for (let x of [-1.7, -0.57, 0.57, 1.7]) {
      let y = group(a, x, 0.72, 0);
      y.rotation.x = 1.57;
      cyl(y, 0, 0.07, 5.9);
      for (let z = -2.4; z <= 2.4; z += 0.8)
        cyl(a, 0.48, 0.036, 0.53, rim, x, z);
    }
    for (let i = 0; i < 680; i++)
      cyl(
        a,
        0.28 + Math.sin(i) * 0.028,
        0.015 + (i % 7) * 0.008,
        0.026,
        rim,
        Math.sin(i * 2.31) * 2.04,
        Math.cos(i * 0.215) * 2.75,
        7,
      );
    let b = part("二沉池 泥水分离", [2.95, 0.3, 1.94]);
    b.position.x = 2.95;
    cyl(b, -0.25, 2.68, 1.45, concrete);
    around(22,2.68,(x,z,theta)=>{box(b,x,-.25,z,.108,1.45,.14,concrete).rotation.y=theta})
    ring(b,-.88,2.69,.045,dark);ring(b,.42,2.69,.035,rim)
    cyl(b, 0.49, 2.51, 0.056, water);
    ring(b, 0.55, 2.56, 0.068, dark);
    ring(b, 0.85, 2.63, 0.027, gold);
    around(52, 2.63, (x, z) => cyl(b, 0.64, 0.019, 0.44, gold, x, z, 8));
    let c = part("刮泥桥 中心传动示意", [2.95, 1.16, 0]);
    c.position.x = 2.95;
    box(c, 0, 0.95, 0, 5.46, 0.11, 0.58, dark);
    cyl(c, 0.91, 0.42, 0.97);
    cyl(c, 1.58, 0.24, 0.4, teal);
    for (let s of [-1, 1]) {
      box(c, 0, 1.45, s * 0.29, 5.46, 0.04, 0.04, gold);
      for (let i = -5; i <= 5; i++)
        box(c, i * 0.53, 1.22, s * 0.29, 0.035, 0.47, 0.035, gold);
    }
    let d = part("回流污泥 返回曝气池", [-0.3, 0.62, 3.86]);
    d.position.set(-0.3, 0.38, 3.86);
    d.scale.setScalar(0.52);
    motor(d, 0.46);
    pipe(
      [
        [-6.8, 0.71, 0],
        [-5.54, 0.71, 0],
        [-5.54, 0.19, 0],
      ],
      0x48afff,
    );
    pipe(
      [
        [-1.56, 0.23, 0],
        [-1.56, 0.97, 0],
        [0.95, 0.97, 0],
        [0.95, 0.46, 0],
      ],
      0x38dcdd,
    );
    pipe(
      [
        [5.19, 0.5, 0],
        [5.19, 1, 0],
        [6.63, 1, 0],
      ],
      0x38dcdd,
    );
    pipe(
      [
        [2.95, -0.6, 2.5],
        [2.95, -0.6, 3.86],
        [2.95, 0.38, 3.86],
        [-3.45, 0.38, 3.86],
        [-3.45, 0.92, 3.86],
        [-3.45, 0.92, 2.53],
        [-3.45, 0.23, 2.53],
      ],
      0xff9239,
    );
    pipe(
      [
        [2.95, 0.38, 3.86],
        [6, 0.38, 3.86],
      ],
      0xff9239,
    );
  }
  const bubbles: T.Mesh[] = [];
  if (id === 4) {
    const m = new T.MeshBasicMaterial({
      color: 0xd8fff9,
      transparent: true,
      opacity: 0.72,
    });
    const geo = new T.SphereGeometry(0.026, 6, 5);
    for (let i = 0; i < 210; i++)
      bubbles.push(
        put(
          root,
          geo,
          m,
          -3.45 + 1.96 * Math.sin(i * 1.49),
          0.3,
          2.67 * Math.cos(i * 5.841),
        ),
      );
  }
  const origins = new Map<T.Group, T.Vector3>();
  for (let { g } of parts)
    if (!origins.has(g)) {
      compact(g);
      origins.set(g, g.position.clone());
    }
  return {
    root,
    parts,
    update(t: number, q: number, ratio = 1.5, returnFlow = 50) {
      bubbles.forEach((b, i) => {
        const f = (i * 0.617 + t * (1.3 + (i % 7) * 0.13)) % 1;
        b.position.y = 0.26 + 0.24 * f;
        b.scale.setScalar(1.45 * Math.sin(f * Math.PI));
      });
      for (let { g, d } of parts)
        g.position.copy(origins.get(g)).addScaledVector(d, q);
      if (id === 4) parts[2].g.rotation.y = t * 0.086;
      flows.forEach(({ dots, path }, j) => {
        const speed =
          id === 4 && j === 3
            ? (returnFlow * 1.48) / 50
            : id !== 3
              ? 1.48
              : j === 4 || j === 8
                ? ratio
                : j === 1 || j === 2 || j === 3
                  ? 0.6 * (1 + ratio)
                  : 1.18;
        dots.forEach((obj, i) => {
          obj.visible = speed > 0;
          obj.position.copy(
            path.getPoint(
              (i / dots.length + (t * speed) / path.getLength()) % 1,
            ),
          );
        });
      });
    },
  };
}
