// The Packaging tab: hinged watch box QS-JM013Z (180 x 140 x 80 mm, supplier catalogue) in Dunston black and maroon, on a table.
// SHAPE follows the official catalogue photo: outside size, lid split, wall thickness, round push button just under the seam, catch, corner hinges with a rod.
// LOOK follows the generated mockup: black leatherette, maroon velvet, silver wordmark and frame line, watch on the left, card holder on the right.
// Only 180 x 140 x 80 is a published size. Everything in EST is read off a small photo: replace it when better photos or a sample arrive.
// Box coordinates: millimetres, x across, front toward -y, z up, 0 = underside of the box. The whole group is turned so z points up on screen.
const W = 180, DEEP = 140, HIGH = 80;
const EST = { seam: 50.7, gap: 0.4, wall: 10, top: 5, floor: 4, corner: 2.5, edge: 1.8, insertTop: 44, buttonR: 7.4, buttonBelowSeam: 13, lidOpens: 98 };
const FLOOR = 2;      // thickness of the outer sleeve's wall; the box stands on it while the sleeve is on

export async function buildPackaging(THREE, { renderer }) {
  const D = await (await fetch('model/packaging.json?v=' + Date.now())).json();
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const group = new THREE.Group(); group.rotation.x = -Math.PI / 2; group.visible = false;

  /* ---------- surface textures ---------- */
  function rnd(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
  function canvasTex(n, draw, mm, srgb) { const cv = document.createElement('canvas'); cv.width = cv.height = n; draw(cv.getContext('2d'), n); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / mm, 1 / mm); t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }
  const grain = (mm, soft) => canvasTex(512, (g, n) => { const r = rnd(913 + mm); g.fillStyle = '#808080'; g.fillRect(0, 0, n, n); for (let i = 0; i < 26000; i++) { const v = r() > 0.5 ? 255 : 0, x = r() * n, y = r() * n, l = 1 + r() * soft; g.fillStyle = `rgba(${v},${v},${v},${0.04 + r() * 0.1})`; const an = r() * 6.28; g.save(); g.translate(x, y); g.rotate(an); g.fillRect(0, 0, l, 1.2); g.restore(); } }, mm);
  const pebble = canvasTex(1024, (g, n) => { const r = rnd(4177); g.fillStyle = '#707070'; g.fillRect(0, 0, n, n); for (let i = 0; i < 9000; i++) { const x = r() * n, y = r() * n, q = 5 + r() * 11, v = 120 + r() * 135; for (const [dx, dy] of [[0, 0], [n, 0], [0, n], [n, n]]) { const X = x - (x > n / 2 ? dx : -0) , Y = y - (y > n / 2 ? dy : 0); const gr = g.createRadialGradient(X, Y, 0, X, Y, q); gr.addColorStop(0, `rgba(${v},${v},${v},.75)`); gr.addColorStop(0.7, `rgba(${v},${v},${v},.45)`); gr.addColorStop(1, 'rgba(60,60,60,0)'); g.fillStyle = gr; g.fillRect(X - q, Y - q, 2 * q, 2 * q); } } }, 30);
  // velvet: the pile lies in slightly different directions, so it shows soft lighter and darker patches
  const pile = canvasTex(512, (g, n) => { const r = rnd(881); g.fillStyle = '#dcdcdc'; g.fillRect(0, 0, n, n); for (let i = 0; i < 150; i++) { const x = r() * n, y = r() * n, q = 30 + r() * 80, v = r() > 0.5 ? 255 : 150; for (const X of [x - n, x, x + n]) for (const Y of [y - n, y, y + n]) { const gr = g.createRadialGradient(X, Y, 0, X, Y, q); gr.addColorStop(0, `rgba(${v},${v},${v},.16)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = gr; g.fillRect(X - q, Y - q, 2 * q, 2 * q); } } }, 110, true);
  const loader = new THREE.TextureLoader(), oak = async (f, srgb) => { let t = await loader.loadAsync('art/table_oak_' + f + '.jpg');
    if (srgb) { const i = t.image, cv = document.createElement('canvas'); cv.width = i.width; cv.height = i.height; const g = cv.getContext('2d'); g.filter = 'saturate(0.68) contrast(0.8) brightness(0.84)'; g.drawImage(i, 0, 0); t = new THREE.CanvasTexture(cv); }   // calmer, less orange oak so the box is what you look at
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 1830, 1 / 1830); t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const [oakC, oakR, oakN] = await Promise.all([oak('diff', true), oak('rough'), oak('nor_gl')]);

  const image = async (f) => { const t = await loader.loadAsync('art/' + f); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t; };
  const [wordmark, cardArt] = await Promise.all([image('wordmark.png'), image('company_card.jpg')]);

  /* ---------- materials ---------- */
  const std = (o) => new THREE.MeshPhysicalMaterial({ metalness: 0, ...o }), ink = { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 };
  const M = {
    leather: std({ color: '#302f2f', roughness: 0.58, bumpMap: pebble, bumpScale: 1.5, specularIntensity: 0.6 }),
    velvet: std({ color: '#4b171d', map: pile, roughness: 1, bumpMap: grain(42, 6), bumpScale: 2, specularIntensity: 0.12, sheen: 0.5, sheenRoughness: 0.5, sheenColor: new THREE.Color('#7a2a32') }),
    sleeve: std({ color: '#2b2b2a', roughness: 0.66, bumpMap: grain(34, 5), bumpScale: 0.3, specularIntensity: 0.5 }),
    steel: std({ color: '#eef0f2', metalness: 1, roughness: 0.24, side: THREE.DoubleSide }),
    satin: std({ color: '#c4c6c9', metalness: 1, roughness: 0.32 }),
    hole: std({ color: '#050505', roughness: 0.9, specularIntensity: 0.1 }),
    card: std({ color: '#0c0b0b', roughness: 0.55, specularIntensity: 0.4 }), cardFace: std({ color: '#ffffff', map: cardArt, roughness: 0.5, specularIntensity: 0.4 }),
    table: std({ color: '#ffffff', map: oakC, roughnessMap: oakR, normalMap: oakN, roughness: 1, specularIntensity: 0.5 }),
    silver: std({ color: '#dfe0e2', metalness: 1, roughness: 0.36, ...ink }), silverInk: std({ color: '#d8d5d0', metalness: 0.25, roughness: 0.55, ...ink }),
  };

  /* ---------- geometry helpers: every surface gets exact normals so flat board stays flat and wrapped edges catch the light ---------- */
  class Geo {
    constructor() { this.p = []; this.n = []; this.u = []; }
    v(p, n, u) { this.p.push(...p); this.n.push(...n); this.u.push(...u); }
    tri(a, b, c) { const [A, B, C] = [a[0], b[0], c[0]], x = [0, 1, 2].map((i) => B[i] - A[i]), y = [0, 1, 2].map((i) => C[i] - A[i]), g = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], s = [0, 1, 2].reduce((t, i) => t + g[i] * (a[1][i] + b[1][i] + c[1][i]), 0); for (const q of s < 0 ? [a, c, b] : [a, b, c]) this.v(...q); }   // always faces the way its normals point
    quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); }
    // flat rectangle: corner, two edge vectors (normal = e1 x e2)
    rect(o, e1, e2) { const n = new THREE.Vector3(...e1).cross(new THREE.Vector3(...e2)).normalize().toArray(), l1 = Math.hypot(...e1), l2 = Math.hypot(...e2), at = (s, t) => [o.map((v, i) => v + e1[i] * s + e2[i] * t), n, [l1 * s, l2 * t]]; this.quad(at(0, 0), at(1, 0), at(1, 1), at(0, 1)); }
    box(x0, y0, z0, x1, y1, z1) { const X = x1 - x0, Y = y1 - y0, Z = z1 - z0; this.rect([x0, y0, z1], [X, 0, 0], [0, Y, 0]); this.rect([x0, y1, z0], [X, 0, 0], [0, -Y, 0]); this.rect([x0, y0, z0], [X, 0, 0], [0, 0, Z]); this.rect([x1, y1, z0], [-X, 0, 0], [0, 0, Z]); this.rect([x1, y0, z0], [0, Y, 0], [0, 0, Z]); this.rect([x0, y1, z0], [0, -Y, 0], [0, 0, Z]); }
    flat(shape, z, up) { const g = new THREE.ShapeGeometry(shape), a = g.attributes.position, ix = g.index.array, n = [0, 0, up ? 1 : -1]; for (let i = 0; i < ix.length; i += 3) { const q = [ix[i], up ? ix[i + 1] : ix[i + 2], up ? ix[i + 2] : ix[i + 1]].map((k) => [[a.getX(k), a.getY(k), z], n, [a.getX(k), a.getY(k)]]); this.tri(...q); } }
    done(map) { const g = new THREE.BufferGeometry(); if (map) for (let i = 0; i < this.p.length; i += 3) { const q = map(this.p.slice(i, i + 3)), m = map(this.n.slice(i, i + 3), true); this.p.splice(i, 3, ...q); this.n.splice(i, 3, ...m); } g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); return g; }
  }
  const EDGE = 0.8; let SEG = 6;
  // outline of a w x d rectangle with R corners, pushed in by i; sx = extra points along the front and back so openings can be cut
  function outline(w, d, i, R, sx) {
    const r = Math.max(R - i, 0.0001), hx = w / 2 - i, hy = d / 2 - i, o = [];
    const arc = (cx, cy, a0) => { for (let k = 0; k <= SEG; k++) { const a = a0 + (Math.PI / 2) * k / SEG; o.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a), nx: Math.cos(a), ny: Math.sin(a) }); } };
    for (const x of sx) o.push({ x, y: -hy, nx: 0, ny: -1 });
    arc(hx - r, -hy + r, -Math.PI / 2); arc(hx - r, hy - r, 0); for (const x of [...sx].reverse()) o.push({ x, y: hy, nx: 0, ny: 1 }); arc(-hx + r, hy - r, Math.PI / 2); arc(-hx + r, -hy + r, Math.PI); return o;
  }
  // profile = [{i: how far in, z, ni: normal outward part, nz}], joined in order; drop(x,y,z,n) leaves a hole
  function sweep(G, w, d, prof, { sx = [], drop, cy = 0, R = EDGE } = {}) {
    let v = 0; for (let k = 0; k + 1 < prof.length; k++) {
      const A = prof[k], B = prof[k + 1], dv = Math.hypot(B.i - A.i, B.z - A.z); if (A.cut || dv < 1e-6) continue;
      const a = outline(w, d, A.i, R, sx), b = outline(w, d, B.i, R, sx); let u = 0;
      for (let j = 0; j < a.length; j++) { const j2 = (j + 1) % a.length, P = (o, q, uu, vv) => [[o.x, o.y + cy, q.z], [o.nx * q.ni, o.ny * q.ni, q.nz], [uu, vv]], du = Math.hypot(a[j2].x - a[j].x, a[j2].y - a[j].y);
        const mx = (a[j].x + a[j2].x) / 2, my = (a[j].y + a[j2].y) / 2 + cy, mz = (A.z + B.z) / 2; if (!(drop && drop(mx, my, mz, A.ni * a[j].nx, A.ni * a[j].ny))) G.quad(P(a[j], A, u, v), P(a[j2], A, u + du, v), P(b[j2], B, u + du, v + dv), P(b[j], B, u, v + dv)); u += du; }
      v += dv;
    }
  }
  const arcP = (ci, cz, r, a0, a1) => Array.from({ length: SEG + 1 }, (_, k) => { const a = a0 + (a1 - a0) * k / SEG; return { i: ci - r * Math.cos(a), z: cz + r * Math.sin(a), ni: Math.cos(a), nz: Math.sin(a) }; });
  const H = Math.PI / 2;
  const rrect = (w, d, i, cy, R = EDGE) => new THREE.Shape(outline(w, d, i, R, []).map((p) => new THREE.Vector2(p.x, p.y + cy)));
  // foam / card layer with outlines from the CAD, edges rounded by b at the top
  const ccw = (L) => { let s = 0; L.forEach((p, i) => { const q = L[(i + 1) % L.length]; s += p[0] * q[1] - q[0] * p[1]; }); return s > 0 ? L : [...L].reverse(); };
  function layer(G, outer, holes, z0, z1, b) {
    const loops = [[ccw(outer), 1], ...holes.map((h) => [ccw(h), -1])], tops = [];
    for (const [L, side] of loops) {
      const n = L.length, en = L.map((p, i) => { const q = L[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l * side, -(q[0] - p[0]) / l * side]; });
      const at = (i, e) => { const a = en[(i + n - 1) % n], c = en[i], smooth = a[0] * c[0] + a[1] * c[1] > 0.8; const s = smooth ? [a[0] + c[0], a[1] + c[1]] : en[e], l = Math.hypot(...s); return [s[0] / l, s[1] / l]; };
      const inset = (i, d) => { const a = en[(i + n - 1) % n], c = en[i], k = 1 + a[0] * c[0] + a[1] * c[1]; const f = k > 0.2 ? d / k : d; return [L[i][0] - (a[0] + c[0]) * f, L[i][1] - (a[1] + c[1]) * f]; };
      const steps = [{ d: 0, z: z0, c: 1, s: 0 }]; for (let k = 0; k <= (b ? 5 : 0); k++) { const a = H * k / 5; steps.push({ d: b * (1 - Math.cos(a)), z: z1 - b + b * Math.sin(a), c: Math.cos(a), s: Math.sin(a) }); }
      let u = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n, du = Math.hypot(L[j][0] - L[i][0], L[j][1] - L[i][1]), ni = at(i, i), nj = at(j, i);
        for (let k = 0; k + 1 < steps.length; k++) { const A = steps[k], B = steps[k + 1], P = (q, nn, S, uu) => { const p = inset(q, S.d); return [[p[0], p[1], S.z], [nn[0] * S.c, nn[1] * S.c, S.s], [uu, S.z]]; }; const q = [P(i, ni, A, u), P(j, nj, A, u + du), P(j, nj, B, u + du), P(i, ni, B, u)]; side > 0 ? G.quad(...q) : G.quad(q[1], q[0], q[3], q[2]); } u += du; }
      tops.push(L.map((_, i) => new THREE.Vector2(...inset(i, b))));
    }
    const s = new THREE.Shape(tops[0]); for (const h of tops.slice(1)) s.holes.push(new THREE.Path(h)); G.flat(s, z1, true);
  }
  // turned part: profile [radius, height], smooth where it curves, crisp at corners
  function turned(G, prof, N = 72) {
    const sn = prof.slice(1).map((p, k) => { const a = prof[k], l = Math.hypot(p[0] - a[0], p[1] - a[1]); return [(p[1] - a[1]) / l, -(p[0] - a[0]) / l]; });
    const nrm = (k, s) => { const o = s === k ? sn[k - 1] : sn[k], m = sn[s]; if (!o || o[0] * m[0] + o[1] * m[1] < 0.75) return m; const q = [o[0] + m[0], o[1] + m[1]], l = Math.hypot(...q); return [q[0] / l, q[1] / l]; };
    for (let k = 0; k + 1 < prof.length; k++) for (let j = 0; j < N; j++) { const v = (q, a) => { const n = nrm(q, k), [r, h] = prof[q]; return [[r * Math.cos(a), r * Math.sin(a), h], [n[0] * Math.cos(a), n[0] * Math.sin(a), n[1]], [a * 5, h]]; }, a = j / N * 2 * Math.PI, b = (j + 1) / N * 2 * Math.PI; G.quad(v(k, a), v(k, b), v(k + 1, b), v(k + 1, a)); }
    return G;
  }
  const round = (cr, ch, r, a0, a1, n = 6) => Array.from({ length: n + 1 }, (_, k) => { const a = a0 + (a1 - a0) * k / n; return [cr + r * Math.cos(a), ch + r * Math.sin(a)]; });
  const rodX = (G, x0, x1, r) => { const g = turned(new Geo(), [[0.001, x0], [r, x0], [r, x1], [0.001, x1]], 24).done(([a, b, c]) => [c, a, b]); return g; };
  const rr = (cx, cy, w, h, R) => { const o = []; for (const [sx, sy, a0] of [[1, -1, -H], [1, 1, 0], [-1, 1, H], [-1, -1, 2 * H]]) for (let k = 0; k <= 8; k++) { const a = a0 + H * k / 8; o.push([cx + sx * (w / 2 - R) + R * Math.cos(a), cy + sy * (h / 2 - R) + R * Math.sin(a)]); } return o; };

  /* ---------- parts ---------- */
  const P = {}; const part = (name, label, parent = group) => { const g = new THREE.Group(); parent.add(g); g.userData.label = label; P[name] = g; return g; };
  const add = (g, geo, mat, label) => { const m = new THREE.Mesh(geo, mat); m.castShadow = !mat.transparent; m.receiveShadow = true; m.userData.label = label || g.userData.label; g.add(m); return m; };
  const decal = (parent, w, h, map, mat, x, y, z, label) => { const k = mat.clone(); k.map = map; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), k); m.position.set(x, y, z); m.receiveShadow = true; m.renderOrder = 3; m.userData.label = label; parent.add(m); return m; };
  const E = EST, zs = E.seam, zl = E.seam + E.gap, R = E.corner, e = E.edge, es = 0.9, iw = W / 2 - E.wall - 0.6, id = DEEP / 2 - E.wall - 0.6;
  const box = part('box', 'Box'), sleeve = part('sleeve', 'Outer sleeve'), watch = part('watch', 'Pillow'), card = part('card', 'Company card');

  // base: black leatherette outside and over the rim, velvet inside
  { const G = new Geo(), I = new Geo(), o = { R }; sweep(G, W, DEEP, [...arcP(e, e, e, -H, 0), ...arcP(es, zs - es, es, 0, H), { i: E.wall, z: zs, ni: 0, nz: 1, cut: 1 }, { i: E.wall, z: zs, ni: -1, nz: 0 }, { i: E.wall, z: E.floor, ni: -1, nz: 0 }], o);
    G.flat(rrect(W, DEEP, e, 0, R), 0, false); sweep(I, W, DEEP, [{ i: E.wall, z: zs - 1.2, ni: 0, nz: 1 }, { i: E.wall + 0.6, z: zs - 1.2, ni: 0, nz: 1, cut: 1 }, { i: E.wall + 0.6, z: zs - 1.2, ni: -1, nz: 0 }, { i: E.wall + 0.6, z: E.floor + 0.5, ni: -1, nz: 0 }], o); I.flat(rrect(W, DEEP, E.wall, 0, R), E.floor + 0.5, true);
    add(box, G.done(), M.leather, 'Box base · black leatherette'); add(box, I.done(), M.velvet, 'Lining · maroon velvet'); }
  // custom insert: watch well on the left, card holder on the right, cut for a 3.5 x 2 in card
  const WX = -48.5, CX = 28.5, CY = -3, T = E.insertTop;
  { const G = new Geo(), outer = [[-iw, -id], [iw, -id], [iw, id], [-iw, id]], well = rr(WX, 0, 47, 94, 3), cf = CY - 27, slot = (() => { const L = rr(CX, CY, 92, 54, 4), i = L.findIndex((p) => p[0] > CX && p[1] < cf + 0.001); const q = [[CX - 9, cf], [CX - 9, cf - 3.5], [CX - 8.4, cf - 4.6], [CX - 7.5, cf - 5], [CX + 7.5, cf - 5], [CX + 8.4, cf - 4.6], [CX + 9, cf - 3.5], [CX + 9, cf]]; return [...L.slice(0, i), ...q, ...L.slice(i)]; })(), thumb = [[CX - 9, cf - 5], [CX + 9, cf - 5], [CX + 9, cf + 7], [CX - 9, cf + 7]];
    layer(G, outer, [well], E.floor + 0.5, T - 5.6, 0); layer(G, outer, [well, thumb], T - 5.6, T - 2.6, 0); layer(G, outer, [well, slot], T - 2.6, T, 0.8);
    add(box, G.done(), M.velvet, 'Custom insert · watch well and card holder, maroon velvet'); }
  // company card 88.9 x 50.8, the black design, printed art from the print file
  { const G = new Geo(), F = new Geo(), L = rr(0, 0, 88.9, 50.8, 3); layer(G, L, [], 0, 0.5, 0.05); F.flat(new THREE.Shape(L.map((p) => new THREE.Vector2(...p))), 0.52, true); const f = F.done(), u = f.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 88.9 + 0.5, u.getY(i) / 50.8 + 0.5);
    add(card, G.done(), M.card, 'Company card · 3.5 × 2 in'); add(card, f, M.cardFace, 'Company card · 3.5 × 2 in'); }

  // lid, hung on the back edge
  const pivot = new THREE.Group(); pivot.position.set(0, DEEP / 2 - 1, zs + E.gap / 2); box.add(pivot); const lid = part('lid', 'Lid', pivot); lid.position.copy(pivot.position).negate();
  const ceil = HIGH - E.top - 0.6;
  { const G = new Geo(), I = new Geo(), o = { R }; sweep(G, W, DEEP, [{ i: E.wall, z: ceil, ni: -1, nz: 0 }, { i: E.wall, z: zl, ni: -1, nz: 0, cut: 1 }, { i: E.wall, z: zl, ni: 0, nz: -1 }, ...arcP(es, zl + es, es, -H, 0), ...arcP(e, HIGH - e, e, 0, H)], o); G.flat(rrect(W, DEEP, e, 0, R), HIGH, true);
    const a = E.wall + 0.6, b = a + 6, z1 = zl + 1.2, z2 = ceil - 2.6; sweep(I, W, DEEP, [{ i: E.wall, z: z1, ni: 0, nz: -1 }, { i: a, z: z1, ni: 0, nz: -1, cut: 1 }, { i: a, z: z1, ni: -1, nz: 0 }, { i: a, z: z2, ni: -1, nz: 0, cut: 1 }, { i: a, z: z2, ni: 0, nz: -1 }, ...arcP(b - 1, z2 + 1, 1, -H, -2 * H).map((p) => ({ ...p }))  , { i: b, z: ceil, ni: -1, nz: 0 }], o); I.flat(rrect(W, DEEP, b, 0, R), ceil, false);
    add(lid, G.done(), M.leather, 'Lid · black leatherette'); add(lid, I.done(), M.velvet, 'Lid lining · maroon velvet'); }
  // silver frame line and wordmark on top, wordmark on the lining
  { const G = new Geo(), o = 13, k = 0.45, x = W / 2 - o, y = DEEP / 2 - o, z = HIGH + 0.02; G.rect([-x, -y, z], [2 * x, 0, 0], [0, k, 0]); G.rect([-x, y - k, z], [2 * x, 0, 0], [0, k, 0]); G.rect([-x, -y + k, z], [k, 0, 0], [0, 2 * y - 2 * k, 0]); G.rect([x - k, -y + k, z], [k, 0, 0], [0, 2 * y - 2 * k, 0]); const m = add(lid, G.done(), M.silver, 'Frame line · silver'); m.renderOrder = 3; }
  const wr = wordmark.image.height / wordmark.image.width; decal(lid, 92, 92 * wr, wordmark, M.silver, 0, 0, HIGH + 0.03, 'Dunston Precan wordmark · silver');
  { const m = decal(lid, 92, 92 * wr, wordmark, M.silverInk, 0, 0, ceil - 0.05, 'Dunston Precan wordmark · on the lid lining'); m.rotation.x = Math.PI; }    // reads upright when the lid stands open

  // push button on the front, just under the seam
  const button = new THREE.Group(); button.position.set(0, -DEEP / 2, zs - E.buttonBelowSeam); button.rotation.x = H; button.userData.label = 'Push button · opens the lid'; box.add(button);
  add(button, turned(new Geo(), [[5.8, -0.2], [5.8, 0.9], [5.4, 1.2], [4, 1.2]]).done(), M.steel); const cap = new THREE.Group(); cap.userData.label = button.userData.label; button.add(cap);
  { const r = E.buttonR; add(cap, turned(new Geo(), [[4, 0.5], [4, 2.6], ...round(r - 0.6, 3.2, 0.6, -H, 0), ...round(r - 0.8, 4.6, 0.8, 0, H), [r - 2, 5.4], [r - 2.2, 5.1], ...Array.from({ length: 11 }, (_, k) => { const a = H * k / 10; return [Math.max(0.001, (r - 2.4) * Math.cos(a)), 5.1 + 1.9 * Math.sin(a)]; })], 96).done(), M.steel); }
  // catch: stud on the lid, ringed hole in the base rim
  { const s = turned(new Geo(), [[3, 0], [3, 0.35], [2, 0.5], [2, 1.6], ...round(0, 1.6, 2.1, 0.2, H)], 40).done(([x, y, z], dir) => dir ? [x, -y, -z] : [x, -y - 65, zl - z]); add(lid, s, M.steel, 'Catch');
    add(box, turned(new Geo(), [[2.4, 0.02], [2.5, 0.16], [3.1, 0.16], [3.2, 0]], 40).done(([x, y, z], dir) => dir ? [x, y, z] : [x, y - 65, zs + z]), M.steel, 'Catch'); add(box, turned(new Geo(), [[2.45, 0.05], [0.001, 0.05]], 40).done(([x, y, z], dir) => dir ? [x, y, z] : [x, y - 65, zs + z]), M.hole, 'Catch'); }
  // corner hinges, thin rod between them, folding stays on the side walls
  { const py = DEEP / 2 - 1, pz = zs + E.gap / 2; const r = add(box, rodX(null, -76, 76, 0.7), M.steel, 'Hinge rod'); r.position.set(0, py, pz);
    for (const s of [-1, 1]) { const x0 = s > 0 ? 50 : -76, x1 = x0 + 26; for (let k = 0; k < 5; k++) { const c = add(k % 2 ? lid : box, rodX(null, x0 + k * 5.2 + 0.15, x0 + k * 5.2 + 5.05, 1.25), M.steel, 'Hinge'); c.position.set(0, py, pz); }
      const A = new Geo(), B = new Geo(); A.box(x0, py - 10, zs, x1, py - 0.8, zs + 0.17); B.box(x0, py - 10, zl - 0.17, x1, py - 0.8, zl); add(box, A.done(), M.satin, 'Hinge'); add(lid, B.done(), M.satin, 'Hinge'); } }
  const stays = [], PB = [50, 47.2], PL = [50, 59], LEN = 20.2;
  for (const s of [-1, 1]) { const x = s * (iw - 0.5), pl = (y0, z0, y1, z1) => { const G = new Geo(); G.box(x - 0.45, y0, z0, x + 0.45, y1, z1); return G.done(); }; add(box, pl(44, T + 0.4, 56, zs - 0.6), M.satin, 'Lid stay'); add(lid, pl(44, 56, 56, 62), M.satin, 'Lid stay');
    const bar = (off) => { const G = new Geo(), xx = x - s * off; const g = new THREE.Group(); G.box(xx - 0.4, -1.6, -1.6, xx + 0.4, LEN + 1.6, 1.6); box.add(g); add(g, G.done(), M.steel, 'Lid stay'); return g; }; stays.push([bar(1), bar(1.9)]); }

  // outer sleeve: slides off sideways, open at both ends. Deeper at the front so it clears the button.
  const SF = -DEEP / 2 - 8, SB = DEEP / 2 + 1, SD = SB - SF + 2 * FLOOR, SH = HIGH + 1.5 + 2 * FLOOR, SY = (SF + SB) / 2, SZ = SH / 2 - FLOOR;
  { const G = new Geo(), L = W / 2, r = 0.7; sweep(G, SD, SH, [...arcP(r, -L + r, r, -H, 0), ...arcP(r, L - r, r, 0, H), ...arcP(FLOOR - r, L - r, r, H, 2 * H), ...arcP(FLOOR - r, -L + r, r, 2 * H, 3 * H), { i: r, z: -L, ni: 0, nz: -1 }], { R: 1 });
    add(sleeve, G.done(([a, b, c], dir) => dir ? [c, a, b] : [c, a + SY, b + SZ]), M.sleeve, 'Outer sleeve · black, silver wordmark'); decal(sleeve, 82, 82 * wr, wordmark, M.silver, 0, SY, SH - FLOOR + 0.03, 'Dunston Precan wordmark · silver'); }

  // pillow and watch: the bracelet closes round a flat pillow, so the head sits just above the insert as in the catalogue photo
  const t = D.tilt * Math.PI / 180, seat = new THREE.Group(); watch.add(seat); const mount = new THREE.Group(); seat.add(mount);
  { SEG = 24; const G = new Geo(), ph = D.inner, hw = 22; sweep(G, 72, ph, [...arcP(2.5, -hw + 2.5, 2.5, -H, 0), ...arcP(2.5, hw - 2.5, 2.5, 0, H)], { R: ph / 2 }); G.flat(rrect(72, ph, 2.5, 0, ph / 2), hw, true); G.flat(rrect(72, ph, 2.5, 0, ph / 2), -hw, false); SEG = 6;
    add(seat, G.done(([a, b, c], dir) => dir ? [c, a, b] : [c, a, b - 7.5 - ph / 2]), M.velvet, 'Pillow · maroon velvet'); }

  /* ---------- table ---------- */
  const TZ = -FLOOR, TR = 470, TH = 30; { const prof = [[0, 0], [TR - 5, 0]]; for (let k = 1; k <= 8; k++) { const a = H * k / 8; prof.push([TR - 5 + 5 * Math.sin(a), -5 + 5 * Math.cos(a)]); } for (let k = 0; k <= 8; k++) { const a = H * k / 8; prof.push([TR - 5 + 5 * Math.cos(a), -TH + 5 - 5 * Math.sin(a)]); } prof.push([0, -TH]);
    const G = new Geo(), N = 160; for (let k = 0; k + 1 < prof.length; k++) for (let j = 0; j < N; j++) { const a = j / N * 2 * Math.PI, b = (j + 1) / N * 2 * Math.PI, nrm = (q) => { const [r, z] = prof[q]; if (q < 2) return [0, 1]; if (q === prof.length - 1) return [0, -1]; const top = q <= 9, c = top ? [TR - 5, -5] : [TR - 5, -TH + 5]; return [(r - c[0]) / 5, (z - c[1]) / 5]; };
      const v = (q, th) => { const [r, z] = prof[q], n = nrm(q), x = r * Math.cos(th), y = r * Math.sin(th); return [[x, y, z + TZ], [n[0] * Math.cos(th), n[0] * Math.sin(th), n[1]], [y + 300, x + (q < 2 ? 0 : z) + 700]]; }; G.quad(v(k, b), v(k, a), v(k + 1, a), v(k + 1, b)); }
    const tb = part('table', 'Table'); tb.position.set(35, -20, 0); const m = add(tb, G.done(), M.table, 'Table · light oak, for display only'); m.castShadow = false; }

  /* ---------- light: a soft box overhead to the left, drawn as several small lamps so shadows have soft edges ---------- */
  const lamps = []; for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * Math.PI, l = new THREE.DirectionalLight('#fffaf2', 0.5); l.position.set(-380 + 90 * Math.cos(a), -430 + 90 * Math.sin(a), 640); l.target.position.set(20, 0, 0); l.castShadow = true; const c = l.shadow.camera; c.left = -520; c.right = 520; c.top = 520; c.bottom = -520; c.near = 150; c.far = 1400; l.shadow.mapSize.set(2048, 2048); l.shadow.radius = 5; l.shadow.bias = -0.0004; l.shadow.normalBias = 0.7; group.add(l, l.target); lamps.push(l); }

  /* ---------- unboxing ---------- */
  const ease = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); }, span = (v, a, b) => ease((v - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
  const inBox = E.floor + 0.5 - D.low, onTable = 64.15 - D.pose.lift - FLOOR;       // height of the watch when its clasp rests on the well floor / on the table
  function pose(s) {          // 0 closed, 1 sleeve off, 2 lid open, 3 watch out, 4 card out
    const a = Math.min(1, s), b = Math.min(1, Math.max(0, s - 1)), c = Math.min(1, Math.max(0, s - 2)), d = Math.min(1, Math.max(0, s - 3));
    const out = span(a, 0, 0.6), turn = span(a, 0.55, 1); sleeve.position.set(mix(205 * out, 232, turn), 22 * turn, 0); sleeve.rotation.z = -0.3 * turn;
    const drop = -FLOOR * span(a, 0.48, 0.6); box.position.z = drop;
    cap.position.z = -1.6 * span(b, 0, 0.12) * (1 - span(b, 0.2, 0.36));                                         // the button goes in, the lid springs up
    const open = -E.lidOpens * Math.PI / 180 * span(b, 0.1, 1); pivot.rotation.x = open;
    const ry = PL[0] - pivot.position.y, rz = PL[1] - pivot.position.z, ly = pivot.position.y + ry * Math.cos(open) - rz * Math.sin(open), lz = pivot.position.z + ry * Math.sin(open) + rz * Math.cos(open);
    const dy = ly - PB[0], dz = lz - PB[1], dist = Math.min(Math.hypot(dy, dz), 2 * LEN - 0.01), h = Math.sqrt(LEN * LEN - dist * dist / 4), ey = PB[0] + dy / 2 - dz / dist * h, ez = PB[1] + dz / 2 + dy / dist * h;   // elbow folds toward the front
    for (const [p, q] of stays) { p.position.set(0, PB[0], PB[1]); p.rotation.x = Math.atan2(ez - PB[1], ey - PB[0]); q.position.set(0, ey, ez); q.rotation.x = Math.atan2(lz - ez, ly - ey); }
    const wu = span(c, 0, 0.42), wo = span(c, 0.3, 0.82), wd = span(c, 0.64, 1), z0 = inBox + drop;
    watch.position.set(mix(WX, -190, wo), -38 * wo, mix(z0 + 95 * wu, onTable, wd)); seat.rotation.x = t * (1 - wo); watch.rotation.z = 0.22 * wo;
    const cu = span(d, 0, 0.4), co = span(d, 0.25, 0.85), cd = span(d, 0.6, 1), k0 = T - 2.6 + drop; card.position.set(mix(CX, 20, co), mix(CY, -128, co), mix(k0 + 40 * cu, -FLOOR + 0.05, cd)); card.rotation.z = 0.1 * co; card.rotation.x = 0.5 * cu * (1 - cd);
  }
  return { group, parts: P, mount, pose, lamps, data: D, M, EST };
}
