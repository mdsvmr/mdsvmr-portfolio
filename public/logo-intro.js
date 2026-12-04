// The 3D logo intro, on the first visit and on a refresh (the head script adds is-logo-intro).
//
// Like a coin toss: the logo flies in small and spinning very fast, slows almost to a stop at
// its biggest (a slow-motion moment where it turns from steel to black), then speeds up again
// while it falls into the header logo. intro.js waits for
// "logo-intro:done" and reveals the menu and the page after it.
//
// No real-time 3D: the logo was rendered once at high quality (/logo-3d/bake.html) into a sprite
// of 47 angles. Here a 2D canvas draws the two frames nearest to the current angle, blended,
// with their width corrected to the exact angle and a motion blur made of several samples.
// (The previous real-time WebGL version is kept in /logo-3d/logo-intro-webgl.js.)

import { ANGLES, SPRITE } from "/logo-sprite.js";

const root = document.documentElement;
let finished = false;
function done(ok) {
  if (finished) return;
  finished = true;
  root.classList.remove("is-logo-intro");
  window.__logoIntro = { ok };
  window.dispatchEvent(new CustomEvent("logo-intro:done", { detail: { ok } }));
}

const READY_MS = 1500; // the sprite not decoded by then: skip the intro
const HERO_PX = 320; // the logo's width at its biggest (half the screen at most)
const LOGO_ASPECT = 224 / 90;
const clamp01 = (x) => Math.min(1, Math.max(0, x));

// ---------- The toss: angle, scale and fall over time ----------
const TOSS = {
  duration: 1800, // ms
  peakAt: 0.6, // where in the toss the logo is biggest
  startScale: 0.15,
  approachIn: 1.6, approachPow: 5, // the growth towards the peak
  fallPow: 1.3, // the fall into the header
  halfTurns: 5, launchSpin: 2, launchEase: 3, // spin: 5 half turns, plus 2 that run out early
  peakAngle: -10, // facing almost front at the peak, where it catches the light (steel)
  slowmo: 20, slowWidth: 0.03, slowOffset: -0.005, // time runs 20× slower around the peak
  fadeFrom: 0.95, // the flat logo takes over in the last 5% of the fall
  shutter: 1.5, // motion blur
};

function createToss(e) {
  // scene time: real time, slowed down around the peak (a bell curve of slow motion)
  const mid = e.peakAt + e.slowOffset;
  const rate = (x) => 1 + (e.slowmo - 1) * Math.exp(-0.5 * ((x - mid) / e.slowWidth) ** 2);
  const N = 1024, acc = new Float64Array(N + 1);
  for (let k = 1; k <= N; k++) acc[k] = acc[k - 1] + (rate((k - 1) / N) + rate(k / N)) / 2 / N;
  const total = acc[N];
  const sceneAt = (ms) => {
    const r = clamp01(ms / e.duration) * total;
    let lo = 0, hi = N;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (acc[m] <= r) lo = m; else hi = m; }
    return (lo + (r - acc[lo]) / (acc[hi] - acc[lo] || 1)) / N;
  };
  // the turn: steady in scene time (so it slows in the slow motion), ending on a whole half turn
  const spin = 180 * e.halfTurns;
  const rateDeg = (180 * Math.round((e.peakAngle + spin * (1 - e.peakAt)) / 180) - e.peakAngle) / (1 - e.peakAt);
  const p = N * e.peakAt, pi = Math.min(N - 1, Math.floor(p));
  const peakMs = ((acc[pi] + (acc[pi + 1] - acc[pi]) * (p - pi)) / total) * e.duration;
  const fallMs = e.duration - peakMs;
  const turnAt = (ms) => {
    const a = e.peakAngle + rateDeg * (sceneAt(ms) - e.peakAt);
    if (ms >= peakMs) return a;
    const r = 1 - Math.max(0, ms) / peakMs;
    return a - 180 * e.launchSpin * r ** e.launchEase; // extra fast turns at the launch
  };
  return {
    peakMs, fallMs, turnAt,
    // degrees swept during one 60 fps frame, faded in above a few degrees
    blurAt(ms) {
      if (ms >= peakMs) return 0;
      const d = turnAt(ms) - turnAt(ms - 1000 / 60), r = clamp01((Math.abs(d) - 4) / 8);
      return d * e.shutter * r * r * (3 - 2 * r);
    },
    at(ms, endScale) {
      const s = sceneAt(ms), turn = turnAt(ms);
      let scale, drift = 0;
      if (ms <= peakMs) {
        // growth on a log scale (an even zoom to the eye), easing in and out
        const r = clamp01(ms / peakMs), k = 1 - (1 - r ** e.approachIn) ** e.approachPow;
        scale = e.startScale ** (1 - k);
      } else {
        // the fall: moving away in depth, so size and position change together
        drift = clamp01((s - e.peakAt) / (1 - e.peakAt)) ** e.fallPow;
        scale = 1 / (1 + (1 / endScale - 1) * drift);
      }
      const fall = ms <= peakMs ? 0 : clamp01((ms - peakMs) / fallMs);
      return { turn, scale, drift, flat: clamp01((fall - e.fadeFrom) / (1 - e.fadeFrom)) };
    },
  };
}
const toss = createToss(TOSS);

const edgeOn = (deg) => Math.max(0.02, Math.abs(Math.cos((deg * Math.PI) / 180)));
// any angle → the front-facing range −90° … 90° (the back reads like the front)
const faceAngle = (deg) => ((((deg + 90) % 180) + 180) % 180) - 90;

// ---------- The sprite player ----------
function createPlayer(img, canvas) {
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = Math.round(canvas.offsetWidth * dpr);
  canvas.height = Math.round(canvas.offsetHeight * dpr);
  ctx.imageSmoothingQuality = "high";
  const fw = SPRITE.frameW, fh = SPRITE.frameH, cols = SPRITE.cols;
  const cos = (d) => Math.cos((d * Math.PI) / 180);
  const frame = (i, alpha, angle) => {
    if (alpha <= 0) return;
    // stretch the frame from its own angle to the exact one (not near edge-on, where frames are dense)
    const k = Math.abs(ANGLES[i]) >= 70 ? 1 : Math.min(2, Math.max(0.5, cos(angle) / cos(ANGLES[i])));
    const w = canvas.width * k;
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, (i % cols) * fw, Math.floor(i / cols) * fh, fw, fh, (canvas.width - w) / 2, 0, w, canvas.height);
  };
  const at = (deg, alpha) => {
    const a = faceAngle(deg), last = ANGLES.length - 1;
    let i = last;
    while (i > 0 && ANGLES[i] > a) i--;
    const j = (i + 1) % ANGLES.length;
    const span = (j === 0 ? ANGLES[0] + 180 : ANGLES[j]) - ANGLES[i];
    const f = clamp01((a - ANGLES[i]) / span);
    frame(i, (1 - f) * alpha, a);
    frame(j, f * alpha, a);
  };
  return {
    // the logo at this angle; blur = degrees swept, drawn as up to 16 samples added together
    render(deg, blur = 0) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = "lighter";
      const n = Math.min(16, Math.max(1, Math.ceil(Math.abs(blur) / 3)));
      for (let k = 0; k < n; k++) at(deg - (blur * k) / n, 1 / n);
    },
  };
}

async function run() {
  const logoEl = document.querySelector(".left__content .logo");
  const markSrc = logoEl && logoEl.querySelector("svg");
  if (!markSrc) throw new Error("no logo");

  const wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));
  const img = new Image();
  const loaded = new Promise((r) => { img.onload = () => r(true); img.onerror = () => r(false); });
  img.src = SPRITE.url;
  if (!(await Promise.race([loaded, wait(READY_MS, false)]))) throw new Error("sprite not ready");
  // decode it ahead of the first frame if the browser does so promptly (a hidden tab may not)
  await Promise.race([img.decode().catch(() => {}), wait(300)]);

  // overlay: stage (centred) > lift (scale, fall) > coin (logo box) > canvas + flat mark
  const stage = document.createElement("div");
  stage.className = "logo-intro";
  stage.setAttribute("aria-hidden", "true");
  const lift = document.createElement("div");
  lift.className = "logo-intro__lift";
  const coin = document.createElement("div");
  coin.className = "logo-intro__coin";
  const canvas = document.createElement("canvas");
  canvas.className = "logo-intro__canvas";
  Object.assign(canvas.style, {
    width: `${SPRITE.canvasW}%`, height: `${SPRITE.canvasH}%`,
    left: `${(100 - SPRITE.canvasW) / 2}%`, top: `${(100 - SPRITE.canvasH) / 2}%`,
  });
  const mark = markSrc.cloneNode(true);
  mark.setAttribute("class", "logo-intro__mark");
  coin.append(canvas, mark);
  lift.append(coin);
  stage.append(lift);

  const heroW = Math.min(HERO_PX, innerWidth * 0.5);
  coin.style.width = `${heroW}px`;
  coin.style.height = `${heroW / LOGO_ASPECT}px`;
  document.body.appendChild(stage);
  const player = createPlayer(img, canvas);

  // where the header logo is, from the coin's centre, and its size as a share of the coin
  const c = coin.getBoundingClientRect(), h = logoEl.getBoundingClientRect();
  const goal = {
    dx: h.left + h.width / 2 - (c.left + c.width / 2),
    dy: h.top + h.height / 2 - (c.top + c.height / 2),
    endScale: h.height / c.height,
  };

  // for testing: ?logo-intro-at=1.2 holds the intro at that second
  const hold = new URLSearchParams(location.search).get("logo-intro-at");

  return new Promise((resolve) => {
    let start = null;
    const tick = (now) => {
      if (start === null) start = now;
      const ms = hold !== null ? Math.min(+hold * 1000, TOSS.duration - 1) : Math.min(now - start, TOSS.duration);
      const a = toss.at(ms, goal.endScale);
      lift.style.transform = a.drift > 0
        ? `translate(${goal.dx * a.drift}px, ${goal.dy * a.drift}px) scale(${a.scale})`
        : `scale(${a.scale})`;
      player.render(a.turn, toss.blurAt(ms));
      canvas.style.opacity = String(1 - a.flat);
      mark.style.opacity = String(a.flat);
      mark.style.transform = `scaleX(${edgeOn(a.turn)})`;

      if (ms < TOSS.duration) { requestAnimationFrame(tick); return; }
      // landed: the header logo takes over
      logoEl.style.opacity = "1";
      stage.remove();
      done(true);
      resolve();
    };
    requestAnimationFrame(tick);
  });
}

if (root.classList.contains("is-logo-intro")) {
  run().catch((err) => {
    window.__logoIntroError = String(err); // why it was skipped, for debugging
    done(false);
  });
}
