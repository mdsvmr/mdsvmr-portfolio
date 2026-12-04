// The 3D logo intro, on the first visit and on a refresh (the head script adds is-logo-intro).
// After the reference: the steel FRS logo spins in small at the centre, grows to hero size
// while it changes dark → steel → dark, makes one last turn while it shrinks, and lands
// exactly on the header logo, which then takes over. intro.js waits for "logo-intro:done"
// and reveals the menu and the page after it.
//
// The logo is sized and placed by moving it in depth (never scaled), so the ray marcher's
// pixel maths stays exact; near the end it faces the camera ray, so it lands flat.

const root = document.documentElement;
let finished = false;
function done(ok) {
  if (finished) return;
  finished = true;
  root.classList.remove("is-logo-intro");
  window.__logoIntro = { ok };
  window.dispatchEvent(new CustomEvent("logo-intro:done", { detail: { ok } }));
}

const READY_MS = 2000; // three.js not loaded and set up by then: skip the intro
const T_LAND = 1.8; // seconds: the logo is in its header spot
const FADE_MS = 70; // 3D logo → flat header logo: almost a cut, as in the reference

// keyframes [time s, value], eased in and out between keys
function track(keys) {
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1] = keys[i];
      if (t <= t1) {
        const [t0, v0] = keys[i - 1];
        const x = (t - t0) / (t1 - t0);
        const e = x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
        return v0 + (v1 - v0) * e;
      }
    }
    return keys[keys.length - 1][1];
  };
}
const clamp01 = (x) => Math.min(Math.max(x, 0), 1);
const easeOut = (x) => 1 - Math.pow(1 - clamp01(x), 3);
const easeInOut = (x) => { x = clamp01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

// Smooth curve through measured points (monotone cubic: no overshoot, no stops at the keys)
function curve(keys) {
  const n = keys.length, ts = keys.map((k) => k[0]), vs = keys.map((k) => k[1]);
  const d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((vs[i + 1] - vs[i]) / (ts[i + 1] - ts[i]));
  m.push(d[0]);
  for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2);
  m.push(d[n - 2]);
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], h = a * a + b * b;
    if (h > 9) { const k = 3 / Math.sqrt(h); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; }
  }
  return (t) => {
    if (t <= ts[0]) return vs[0];
    if (t >= ts[n - 1]) return vs[n - 1];
    let i = 0;
    while (t > ts[i + 1]) i++;
    const hh = ts[i + 1] - ts[i], x = (t - ts[i]) / hh, x2 = x * x, x3 = x2 * x;
    return (2 * x3 - 3 * x2 + 1) * vs[i] + (x3 - 2 * x2 + x) * hh * m[i] + (-2 * x3 + 3 * x2) * vs[i + 1] + (x3 - x2) * hh * m[i + 1];
  };
}
const DEG = Math.PI / 180;

// All timings measured from the reference video, frame by frame at 30 fps.
// Size (logo height) as a share of the hero size; the header logo is 21% of it.
const HEADER = 0.21;
const HERO_PX = 320; // the logo's width at its biggest
// growth at a steady rate (no sudden jump), then the measured slow decline and shrink
const size = curve([[0, 0.19], [0.1, 0.23], [0.3, 0.39], [0.5, 0.57], [0.7, 0.76], [0.85, 0.92], [0.95, 1],
  [1.2, 0.92], [1.4, 0.87], [1.5, 0.82], [1.567, 0.73], [1.6, 0.62], [1.633, 0.48],
  [1.667, 0.37], [1.7, 0.31], [1.75, 0.265], [1.8, HEADER]]);
// centre → header spot: still until the last turn, then picking up speed until it lands
// (the reference drifts a little first, but its header logo is centred; ours is on the side)
const move = curve([[1.5, 0], [1.567, 0.058], [1.6, 0.148], [1.633, 0.27], [1.667, 0.41],
  [1.7, 0.545], [1.733, 0.68], [1.767, 0.84], [1.8, 1]]);
// 0 = satin steel, 1 = glossy black
const dark = track([[0, 0.3], [0.54, 0.3], [0.6, 1], [0.74, 1], [0.92, 0], [1.18, 0], [1.38, 1]]);

// Spin, only around the vertical axis, never stopping: only the speed changes.
//  0–0.9 s     very fast while small (blurred), slowing down as it grows
//  0.9–1.43 s  slow, steady turn while it is big
//  1.43–1.8 s  speeding up again while it shrinks, landing face-on at full speed
const W_START = 30, W_SLOW = 2.5, W_LAND = 24; // rad/s
const C_START = 1.43;
function speedAt(t) {
  const slowDown = 1 - Math.pow(1 - clamp01(t / 0.9), 2); // 0 → 1, quick at first
  const speedUp = Math.pow(clamp01((t - C_START) / (T_LAND - C_START)), 1.3);
  return W_SLOW + (W_START - W_SLOW) * (1 - slowDown) + (W_LAND - W_SLOW) * speedUp;
}
// yaw = the speed added up, scaled a touch so it ends on whole turns (face-on at the landing)
const YAW_STEP = 0.002;
const yawTable = (() => {
  const n = Math.ceil(T_LAND / YAW_STEP), a = new Float64Array(n + 1);
  for (let i = 1; i <= n; i++) a[i] = a[i - 1] + speedAt((i - 0.5) * YAW_STEP) * YAW_STEP;
  const k = (Math.round(a[n] / (2 * Math.PI)) * 2 * Math.PI) / a[n];
  for (let i = 0; i <= n; i++) a[i] = (a[i] - a[n]) * k; // ends at 0
  return a;
})();
function yaw(t) {
  const x = Math.min(Math.max(t, 0), T_LAND) / YAW_STEP, i = Math.min(Math.floor(x), yawTable.length - 2);
  return yawTable[i] + (yawTable[i + 1] - yawTable[i]) * (x - i);
}

async function run() {
  const logoEl = document.querySelector(".left__content .logo");
  if (!logoEl) throw new Error("no logo");
  const t0 = performance.now();
  const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.186.1/build/three.module.js");
  const { createLogo, W } = await import("/logo-3d/logo3d.js?v=2");
  if (performance.now() - t0 > READY_MS) throw new Error("too slow");

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, premultipliedAlpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  const canvas = renderer.domElement;
  canvas.className = "logo-intro";
  canvas.setAttribute("aria-hidden", "true");

  const FOV = 30;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 1e6);
  const scene = new THREE.Scene();
  const logo = createLogo(THREE, renderer, { res: 6 });
  scene.add(logo.mesh);
  if (performance.now() - t0 > READY_MS) { renderer.dispose(); throw new Error("too slow"); }

  let iw = 0, ih = 0, focal = 1;
  function resize() {
    iw = innerWidth; ih = innerHeight;
    camera.aspect = iw / ih;
    camera.updateProjectionMatrix();
    renderer.setSize(iw, ih, false);
    logo.setPx(FOV, ih, renderer.getPixelRatio());
    focal = ih / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  }
  resize();
  addEventListener("resize", resize);
  document.body.appendChild(canvas);

  const spin = new THREE.Quaternion(), euler = new THREE.Euler();
  // the logo's centre at screen point (x, y), w px wide, turned by yaw (and pitch) from facing the camera
  function place(x, y, w, ry, rx) {
    const d = (W * focal) / w;
    logo.mesh.position.set(((x - iw / 2) * d) / focal, (-(y - ih / 2) * d) / focal, -d);
    logo.mesh.lookAt(0, 0, 0);
    logo.mesh.quaternion.multiply(spin.setFromEuler(euler.set(rx, ry, 0)));
    logo.mesh.updateMatrixWorld();
    logo.update();
  }

  // for testing: ?logo-intro-at=1.2 holds the intro at that second
  const hold = new URLSearchParams(location.search).get("logo-intro-at");
  return new Promise((resolve) => {
    let start = null, landed = false;
    renderer.setAnimationLoop((now) => {
      // the first frame compiles the shader (can take a moment): the clock starts after it
      const t = hold !== null ? Math.min(+hold, T_LAND - 1e-3) : start === null ? 0 : Math.min((now - start) / 1000, T_LAND);
      const r = logoEl.getBoundingClientRect();
      // biggest size: 320 px wide (half the screen at most on narrow screens); the curve is
      // mapped between the header size and this
      const hero = Math.min(HERO_PX, iw * 0.5);
      const w = r.width + (hero - r.width) * (size(t) - HEADER) / (1 - HEADER);
      const p = move(t);
      const x = iw / 2 + (r.left + r.width / 2 - iw / 2) * p;
      const y = ih / 2 + (r.top + r.height / 2 - ih / 2) * p;
      place(x, y, w, yaw(t), 0);
      logo.mat.uniforms.uDark.value = dark(t);
      // a little motion blur only during the first fast turns, while the logo is still small
      const speed = Math.abs(yaw(t + 0.008) - yaw(t)) / 0.008; // rad/s
      const blur = Math.min(1.2, Math.max(0, speed - 12) / 20);
      const filter = blur > 0.1 ? `blur(${blur.toFixed(2)}px)` : "";
      if (canvas.style.filter !== filter) canvas.style.filter = filter;
      renderer.render(scene, camera);
      if (start === null) start = performance.now();

      if (t >= T_LAND && !landed) {
        landed = true;
        logoEl.style.opacity = "1";
        logoEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE_MS, easing: "ease-out" });
        done(true);
        canvas.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE_MS, easing: "ease-in", fill: "forwards" })
          .finished.then(() => {
            renderer.setAnimationLoop(null);
            removeEventListener("resize", resize);
            canvas.remove();
            renderer.dispose();
            renderer.forceContextLoss();
            resolve();
          });
      }
    });
  });
}

if (root.classList.contains("is-logo-intro")) {
  run().catch(() => done(false));
}
