// Adapted from the project’s portal-v2.tsx and vertical-portal-open.tsx. Coordinates in 3840 × 2160.
(() => {
  // <stdin>
  var KEYHOLE_PATH = "M201.07 173.31 C201.07 149.80 182.01 130.74 158.50 130.74 C135.00 130.74 115.94 149.80 115.94 173.31 C115.94 188.08 123.47 201.08 134.90 208.72 L122.79 292.99 L158.50 292.99 L194.22 292.99 L182.11 208.72 C193.54 201.08 201.07 188.08 201.07 173.31 Z", rng = (seed) => {
    let a = seed | 0;
    return () => {
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  };
  var CXB = 158.5, CYB = 173.31;
  var K = 525 / 42.57, R_LOGO = 96, K_LOGO = R_LOGO / 525, Z_END = 1968, DELTA_Z = 300, N_LAYERS = 12, LAYER_FADE = 16, DEPTH_FADE = 4400, FLIGHT_EXTRA = 380, LAYER_BIRTH = Array.from({ length: N_LAYERS }, (_, j) => 84 + Math.round(j * 66 / (N_LAYERS - 1))), GROW_FROM = 137, GROW_TO = 160, GROW_TO_R = 2270, GROW_POWER = 1.8, growAt = (frame) => {
    let t = clamp01((frame - GROW_FROM) / (GROW_TO - GROW_FROM));
    if (t <= 0) return 1;
    let rFar = 525 * kOf(zAt(GROW_TO) - DELTA_Z * (N_LAYERS - 1));
    return 1 + (GROW_TO_R / rFar - 1) * Math.pow(t, GROW_POWER);
  }, OUT_K = [1.32, 1.72, 2.25], OUT_BIRTH = [100, 104, 108], OUT_FADE = 12;
  var OUT_CULL = 2700;
  var DRAW_VEL = [0.96, 0.78, 0.84, 1.05, 1.35, 1.12, 0.82, 1.08], DRAW_TOTAL = DRAW_VEL.reduce((a, b) => a + b, 0), STROKE_PX_START = 1.15, STROKE_PX_FAST = 1.65, STROKE_PX_END = 1.37, STROKE_PX_FAST_FRAME = 88, STROKE_UNITS = STROKE_PX_END / (K * K_LOGO), FEATHER_PX_START = 0.35, FEATHER_PX_END = 3, FEATHER_RAMP_END = 128, featherPx = (frame) => FEATHER_PX_START + (FEATHER_PX_END - FEATHER_PX_START) * Math.pow(clamp01((frame - 92) / (FEATHER_RAMP_END - 92)), 1.4), MASK_GROW_END = 96.5;
  var OVERSHOOT = 0.03, OVERSHOOT_FROM = 106, BLUR_NEAR = 14, BLUR_FAR = 0.6, blurFor = (j) => BLUR_NEAR + (BLUR_FAR - BLUR_NEAR) * (j / (N_LAYERS - 1));
  var SPEC_ALPHA = 1, SPEC_SEED = 57, SPEC_R_MIN = 0.9, SPEC_R_MAX = 2.2, SPEC_HZ_MIN = 3, SPEC_HZ_MAX = 8, SPEC_LIFE_MIN = 24, SPEC_LIFE_MAX = 32, N_LINE = 460, N_BURST = 140, N_FLIGHT = 800, BURST_FROM = 90, BURST_TO = 93.5, FLIGHT_FROM = 92, FLIGHT_TO = 150, DUST_A_MIN = 7, DUST_A_MAX = 16, DUST_RATE_MIN = 0.22, DUST_RATE_MAX = 0.28, DUST_SPREAD = 28 * Math.PI / 180, DUST_RAD_MAX = 14, DUST_GROW = 0.34;
  var DUST_STREAK = 0.6, DUST_ALPHA_MIN = 0.6, DUST_PEN_LEAD = 0.8, DUST_FADE_IN = 0.6, DUST_SEAM = 0.968, SPEC_LAYERS = [
    { r: 0.95, amp: 1, op: 1 },
    { r: 1, amp: 0.85, op: 0.92 },
    { r: 1.1, amp: 0.7, op: 0.82 }
  ];
  var clamp01 = (x) => Math.max(0, Math.min(1, x)), zAt = (f) => {
    let x = f - 112, soft = clamp01(x / 3), ramp = soft * soft * (3 - 2 * soft), p = clamp01((x - 1.5 + 1.5 * ramp) / 25), base = Z_END * p;
    if (f <= 137) return base;
    let u = clamp01((f - 137) / 38);
    return base + FLIGHT_EXTRA * u;
  }, kOf = (z) => 2500 / (2500 - z), kFront = (f) => {
    if (f < 100) return K_LOGO;
    if (f < 112) {
      let q = (f - 100) / 12, base = K_LOGO + (1 - K_LOGO) * Math.pow(q, 1.6), w = clamp01((f - OVERSHOOT_FROM) / (112 - OVERSHOOT_FROM));
      return base * (1 + OVERSHOOT * Math.sin(Math.PI * w));
    }
    return kOf(zAt(f));
  }, zFront = (f) => 2500 * (1 - 1 / kFront(f)), maskGrow = (f) => {
    if (f <= 92) return 0;
    let u = clamp01((f - 92) / (MASK_GROW_END - 92));
    return 1 - (1 - u) * (1 - u);
  };
  var BASE_TRANSFORM = `translate(1920 1081) scale(${K}) translate(${-CXB} ${-CYB})`;
  var drawP = (frame) => {
    if (frame <= 84) return 0;
    if (frame >= 92) return 1;
    let x = frame - 84, i = Math.floor(x), p = (DRAW_VEL.slice(0, i).reduce((a, b) => a + b, 0) + DRAW_VEL[i] * (x - i)) / DRAW_TOTAL;
    return clamp01(p);
  }, strokeUnitsFor = (frame) => frame >= 92 ? STROKE_UNITS : (frame <= STROKE_PX_FAST_FRAME ? STROKE_PX_START + (STROKE_PX_FAST - STROKE_PX_START) * (frame - 84) / (STROKE_PX_FAST_FRAME - 84) : STROKE_PX_FAST + (STROKE_PX_END - STROKE_PX_FAST) * (frame - STROKE_PX_FAST_FRAME) / (92 - STROKE_PX_FAST_FRAME)) / (K * K_LOGO), layerOpacity = (frame, j) => j === 0 ? 1 : clamp01((frame - LAYER_BIRTH[j]) / LAYER_FADE), depthOpacity = (j) => clamp01(1 - DELTA_Z * j / DEPTH_FADE), STACK_CUT_FADE = 7, stackFade = (frame) => clamp01((175 - frame) / STACK_CUT_FADE), blurMix = (frame) => clamp01((frame - 100) / 12), PATH_SEGS = [
    { cubic: !0, p: [[201.07, 173.31], [201.07, 149.8], [182.01, 130.74], [158.5, 130.74]] },
    { cubic: !0, p: [[158.5, 130.74], [135, 130.74], [115.94, 149.8], [115.94, 173.31]] },
    { cubic: !0, p: [[115.94, 173.31], [115.94, 188.08], [123.47, 201.08], [134.9, 208.72]] },
    { cubic: !1, p: [[134.9, 208.72], [122.79, 292.99]] },
    { cubic: !1, p: [[122.79, 292.99], [158.5, 292.99]] },
    { cubic: !1, p: [[158.5, 292.99], [194.22, 292.99]] },
    { cubic: !1, p: [[194.22, 292.99], [182.11, 208.72]] },
    { cubic: !0, p: [[182.11, 208.72], [193.54, 201.08], [201.07, 188.08], [201.07, 173.31]] }
  ], PATH_POINTS = (() => {
    let out = [], at = (seg, u) => {
      if (!seg.cubic)
        return [seg.p[0][0] + (seg.p[1][0] - seg.p[0][0]) * u, seg.p[0][1] + (seg.p[1][1] - seg.p[0][1]) * u];
      let [p0, c1, c2, p3] = seg.p, v = 1 - u;
      return [
        v * v * v * p0[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * p3[0],
        v * v * v * p0[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * p3[1]
      ];
    }, s = 0, prev = at(PATH_SEGS[0], 0);
    out.push({ x: prev[0], y: prev[1], s: 0 });
    let STEP = 1 / 48;
    for (let seg of PATH_SEGS)
      for (let u = STEP; u <= 1.0001; u += STEP) {
        let p = at(seg, Math.min(1, u));
        s += Math.hypot(p[0] - prev[0], p[1] - prev[1]), out.push({ x: p[0], y: p[1], s }), prev = p;
      }
    let total = s;
    for (let p of out) p.s /= total;
    return out;
  })(), pathAt = (s) => {
    let q = clamp01(s), i = 0;
    for (; i < PATH_POINTS.length - 2 && PATH_POINTS[i + 1].s < q; ) i++;
    let a = PATH_POINTS[i], b = PATH_POINTS[Math.min(PATH_POINTS.length - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
    return { x: a.x, y: a.y, nx: -dy / len, ny: dx / len };
  }, KEY_CX = 158.5, KEY_CY = 205, contourAt = (s) => {
    let p = pathAt(s), side = p.nx * (p.x - KEY_CX) + p.ny * (p.y - KEY_CY) >= 0 ? 1 : -1;
    return { x: p.x, y: p.y, ox: p.nx * side, oy: p.ny * side };
  }, CENTRE = { dx: 0, dy: 0 };
  var projectPoint = (x, y, k, a = CENTRE) => ({
    x: 1920 + a.dx + (x - CXB) * K * k,
    y: 1081 + a.dy + (y - CYB) * K * k
  }), hash01 = (n) => {
    let s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  }, smoothNoise = (x) => {
    let i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    return hash01(i) * (1 - u) + hash01(i + 1) * u;
  }, flicker = (m, sec) => {
    let x = sec * m.hz + m.ph, n = 0.68 * smoothNoise(x) + 0.32 * smoothNoise(x * 2.17 + 5.3);
    return clamp01((n - 0.12) / 0.76);
  }, penFrame = (s) => {
    for (let f = 84; f < 92; f++) {
      let p1 = drawP(f + 1);
      if (p1 >= s) {
        let p0 = drawP(f), u = p1 > p0 ? (s - p0) / (p1 - p0) : 0;
        return f + u;
      }
    }
    return 92;
  }, SPECKS = (() => {
    let rnd = rng(SPEC_SEED), out = [], add = (birth, s, layer) => {
      let L = SPEC_LAYERS[layer], c = contourAt(1 - s), ang = (rnd() * 2 - 1) * DUST_SPREAD, ca = Math.cos(ang), sa = Math.sin(ang), p = projectPoint(c.x, c.y, kFront(birth));
      out.push({
        id: out.length,
        birth,
        s: clamp01(s),
        x: p.x,
        y: p.y,
        ox: c.ox * ca - c.oy * sa,
        oy: c.ox * sa + c.oy * ca,
        amp: (DUST_A_MIN + rnd() * (DUST_A_MAX - DUST_A_MIN)) * L.amp,
        rate: DUST_RATE_MIN + rnd() * (DUST_RATE_MAX - DUST_RATE_MIN),
        life: SPEC_LIFE_MIN + rnd() * (SPEC_LIFE_MAX - SPEC_LIFE_MIN),
        r: Math.min(SPEC_R_MAX, SPEC_R_MIN + Math.pow(rnd(), 1.4) * (SPEC_R_MAX - SPEC_R_MIN)) * L.r,
        hz: SPEC_HZ_MIN + rnd() * (SPEC_HZ_MAX - SPEC_HZ_MIN),
        ph: rnd() * 9,
        op: L.op
      });
    };
    for (let i = 0; i < N_LINE; i++) {
      let s = (i + rnd() * 0.9) / N_LINE;
      add(Math.max(84 - DUST_PEN_LEAD, penFrame(s) - DUST_PEN_LEAD), s, i % SPEC_LAYERS.length);
    }
    for (let i = 0; i < N_BURST; i++) add(BURST_FROM + (BURST_TO - BURST_FROM) * rnd(), DUST_SEAM + rnd() * (1 - DUST_SEAM), i % SPEC_LAYERS.length);
    for (let i = 0; i < N_FLIGHT; i++) add(FLIGHT_FROM + (FLIGHT_TO - FLIGHT_FROM) * rnd(), rnd(), i % SPEC_LAYERS.length);
    return out;
  })(), lineScalesAt = (f) => {
    let g = growAt(f), km = kFront(f), z = zFront(f), res = [];
    for (let j = 0; j < N_LAYERS; j++) {
      if (f < LAYER_BIRTH[j]) continue;
      let op = layerOpacity(f, j) * depthOpacity(j) * stackFade(f);
      op <= 0 || res.push({ id: `stack-${j}`, k: kOf(z - DELTA_Z * j) * g, op });
    }
    return OUT_K.forEach((ok, oi) => {
      if (f < OUT_BIRTH[oi]) return;
      let op = clamp01((f - OUT_BIRTH[oi]) / OUT_FADE) * stackFade(f);
      op <= 0 || 525 * km * ok * g > OUT_CULL || res.push({ id: `out-${oi}`, k: km * ok * g, op });
    }), res;
  };
  var dustAt = (m, frame) => {
    let age = frame - m.birth, g = Math.expm1(m.rate * age), g0 = Math.expm1(m.rate * Math.max(0, age - DUST_STREAK)), reach = m.amp * g, rad = Math.min(DUST_RAD_MAX, m.r * (1 + DUST_GROW * g)), bucket = rad < 3 ? 0 : rad < 7 ? 1 : rad < 12 ? 2 : 3, a = clamp01(age / DUST_FADE_IN) * clamp01((m.life - age) / 3) * (DUST_ALPHA_MIN + (1 - DUST_ALPHA_MIN) * flicker(m, age / 25)) * m.op * SPEC_ALPHA;
    return {
      x: m.x + m.ox * reach,
      y: m.y + m.oy * reach,
      px: m.x + m.ox * m.amp * g0,
      py: m.y + m.oy * m.amp * g0,
      rad,
      bucket,
      a,
      reach
    };
  }, KEYHOLE_FIT = 0.655, FEATHER_BOOST = 40, OPACITY_FROM = 86, OPACITY_STEPS = 50, FIT_HOLD_TO = 96, smooth01 = (x) => {
    let t = Math.max(0, Math.min(1, x));
    return t * t * (3 - 2 * t);
  }, openingKeyholeFit = (f) => f <= FIT_HOLD_TO ? KEYHOLE_FIT : f >= 112 ? 1 : KEYHOLE_FIT + (1 - KEYHOLE_FIT) * smooth01((f - FIT_HOLD_TO) / (112 - FIT_HOLD_TO)), openingMaskFeather = (f) => {
    let u = Math.max(0, Math.min(1, (f - 92) / 45));
    return 1 + FEATHER_BOOST * u * u;
  }, openingMaskOpacity = (f) => f <= OPACITY_FROM ? 0 : Math.min(1, (f - OPACITY_FROM) / OPACITY_STEPS);
  window.portalMath = { K, CXB, CYB, CX: 1920, CY: 1081, KEYHOLE_PATH, kFront, maskGrow, openingKeyholeFit, openingMaskFeather, openingMaskOpacity, featherPx, drawP, lineScalesAt, dustAt, SPECKS, stackFade, blurMix, blurFor, strokeUnitsFor };
})();
