// The FRS logo (Figma "LOGO2", 224 × 90) as a solid satin-steel object, for three.js r186.
// Shared by the prototype page (/logo-3d/) and the site intro (/logo-intro.js).
//
// Shape: the 2D logo becomes a signed distance field; the 3D body is that outline extruded
// with a small round bevel, ray marched per pixel inside a box mesh (no triangles). Face-on
// it is exactly the Figma logo. Look: physically based steel reflecting a photo studio
// (PMREM cube map) plus two lamps close to the logo; uDark blends it to glossy black.
//
// const logo = createLogo(THREE, renderer, { res: 10 });  scene.add(logo.mesh);
// every frame: logo.mesh.updateMatrixWorld(); logo.update(); renderer.render(...)
// on resize:   logo.setPx(fovDegrees, canvasHeightCss, renderer.getPixelRatio())

export const W = 224, H = 90;
const PAD = 12;   // field margin around the logo (units)
export const LOGO_PATH = 'M27.4662 69V21H72.7162V26H33.4662V42H70.935V47H33.4662V69H27.4662ZM79.0312 21H111.156C115.844 21 119.615 21.2083 122.469 21.625C125.344 22.0417 127.521 22.7604 129 23.7812C130.479 24.8021 131.479 26.1979 132 27.9688C132.521 29.7396 132.781 31.9792 132.781 34.6875V35.9375C132.781 38.4375 132.479 40.5938 131.875 42.4062C131.292 44.1979 130.156 45.6562 128.469 46.7812C126.781 47.8854 124.281 48.6667 120.969 49.125L131.406 69H125.406L115.188 49.5625C114.771 49.5833 114.333 49.5938 113.875 49.5938C113.438 49.5938 112.979 49.5938 112.5 49.5938H85.0312V69H79.0312V21ZM85.0312 44.4062H111.562C115.125 44.4062 117.927 44.2917 119.969 44.0625C122.031 43.8125 123.542 43.3854 124.5 42.7812C125.479 42.1771 126.104 41.3229 126.375 40.2188C126.646 39.1146 126.781 37.6875 126.781 35.9375V34.6875C126.781 32.7083 126.594 31.1458 126.219 30C125.844 28.8542 125.094 28.0104 123.969 27.4688C122.844 26.9271 121.167 26.5833 118.938 26.4375C116.708 26.2708 113.729 26.1875 110 26.1875H85.0312V44.4062ZM192.69 55.125C192.69 53.2708 192.544 51.8125 192.253 50.75C191.961 49.6875 191.305 48.9062 190.284 48.4062C189.263 47.8854 187.68 47.5521 185.534 47.4062C183.388 47.2396 180.45 47.125 176.721 47.0625L159.346 46.8125C155.055 46.75 151.607 46.4896 149.003 46.0312C146.398 45.5729 144.43 44.8542 143.096 43.875C141.763 42.875 140.867 41.5417 140.409 39.875C139.971 38.2083 139.752 36.125 139.752 33.625C139.752 30.8958 140.055 28.6458 140.659 26.875C141.284 25.1042 142.398 23.7188 144.002 22.7188C145.627 21.7188 147.919 21.0208 150.878 20.625C153.836 20.2083 157.659 20 162.346 20H175.721C179.971 20 183.513 20.1354 186.346 20.4062C189.18 20.6771 191.43 21.3021 193.096 22.2812C194.763 23.2604 195.95 24.7812 196.659 26.8438C197.388 28.9062 197.753 31.7396 197.753 35.3438H191.753C191.753 32.5521 191.482 30.4479 190.94 29.0312C190.419 27.5938 189.544 26.6146 188.315 26.0938C187.107 25.5729 185.471 25.2917 183.409 25.25C181.346 25.2083 178.784 25.1875 175.721 25.1875H162.659C158.93 25.1875 155.94 25.2604 153.69 25.4062C151.461 25.5521 149.773 25.8854 148.627 26.4062C147.482 26.9271 146.711 27.7604 146.315 28.9062C145.94 30.0521 145.752 31.625 145.752 33.625C145.752 35.3125 145.888 36.6667 146.159 37.6875C146.43 38.7083 147.034 39.4896 147.971 40.0312C148.93 40.5521 150.398 40.9167 152.378 41.125C154.357 41.3125 157.055 41.4271 160.471 41.4688L179.096 41.7188C183.471 41.7812 186.961 42.0417 189.565 42.5C192.19 42.9375 194.148 43.6562 195.44 44.6562C196.753 45.6562 197.617 47.0104 198.034 48.7188C198.471 50.4062 198.69 52.5417 198.69 55.125C198.69 57.9375 198.419 60.3021 197.878 62.2188C197.357 64.1146 196.336 65.6354 194.815 66.7812C193.294 67.9271 191.096 68.75 188.221 69.25C185.346 69.75 181.565 70 176.878 70H162.253C157.982 70 154.398 69.8125 151.503 69.4375C148.607 69.0625 146.294 68.3125 144.565 67.1875C142.857 66.0417 141.627 64.3438 140.877 62.0938C140.127 59.8438 139.752 56.8438 139.752 53.0938H145.752C145.752 56.0312 145.992 58.3021 146.471 59.9062C146.95 61.5104 147.784 62.6667 148.971 63.375C150.18 64.0625 151.857 64.4792 154.003 64.625C156.169 64.75 158.919 64.8125 162.253 64.8125H176.565C180.294 64.8125 183.242 64.6979 185.409 64.4688C187.575 64.2188 189.18 63.7604 190.221 63.0938C191.263 62.4062 191.93 61.4271 192.221 60.1562C192.534 58.8854 192.69 57.2083 192.69 55.125Z';

export function createLogo(THREE, renderer, o = {}) {
  const ROUND = o.round ?? 0.9;    // bevel radius on the edges
  const DEPTH = o.depth ?? 5.5;    // straight part of the side, between the bevels
  const ROUGH = o.rough ?? 0.35;   // 0 = mirror; ~0.3–0.45 = satin steel
  const COAT = o.coat ?? 0.1;      // a faint clear sheen on top
  const EDGE = o.edge ?? 0.25;     // extra light line along the bevels
  const LIGHT = o.light ?? 2.5;    // the two lamps close to the logo
  const TINT = o.tint ?? 0.4;      // steel reflectance: 0.4 is the grey satin steel of the reference
  const RES = o.res ?? 10;         // field pixels per unit
  const HD = DEPTH / 2;
  const envTex = buildStudio(THREE, renderer);
  const box = new THREE.BoxGeometry(W + 1, H + 1, 2 * (HD + ROUND) + 1);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uField: { value: buildField(THREE, RES) },
      uEnv: { value: envTex },
      uInvModel: { value: new THREE.Matrix4() },
      uLogoPos: { value: new THREE.Vector3() },
      uPx: { value: 1 },
      uTint: { value: new THREE.Color(TINT, TINT * 1.01, TINT * 1.035) },
      uRough: { value: ROUGH },
      uCoat: { value: COAT },
      uEdge: { value: EDGE },
      uLight: { value: LIGHT },
      uDark: { value: o.dark ?? 0 },
      uDarkRough: { value: o.darkRough ?? 0.3 },   // the black look: how satin it is
      uDarkCoat: { value: o.darkCoat ?? 0.5 },        // ... and how much clear gloss on top
      uLampRough: { value: o.lampRough ?? 0.12 },   // lamps spread at least this wide over the faces
      uFrostSteel: { value: o.frostSteel ?? 0.1 },  // share of the frost on the steel
      uFrost: { value: o.frost ?? 8 },              // frosted sheen: the key lamp spread very wide,
                                                    // a soft light-to-dark wash across the flat faces
    },
    defines: cubeUVDefines(envTex),
    vertexShader: `
      varying vec3 vWorld;
      void main(){
        vec4 w = modelMatrix * vec4(position, 1.);
        vWorld = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
  fragmentShader: `
    uniform sampler2D uField;
    uniform sampler2D uEnv;
    #include <cube_uv_reflection_fragment>
    uniform mat4 uInvModel;
    uniform float uPx, uRough, uCoat, uDark, uEdge, uLight, uDarkRough, uDarkCoat, uLampRough, uFrost, uFrostSteel;
    uniform vec3 uLogoPos;   // world position of the logo centre: the lamps move with it
    // two lamps standing close to the logo (world space, Figma units). Being close, their light
    // falls off across the logo — bright on the left, dark on the right — and the bright patches
    // slide over the faces as the logo turns: the big light-to-dark changes of the reference.
    const vec3 KEY = vec3(-150., 80., 90.);    // key: front left, above
    const vec3 RIM = vec3(250., 20., -110.);    // rim: behind on the right, lights the sides as they turn
    // a lamp's highlight on metal: GGX microfacets (the model three.js uses), falling off with distance
    vec3 lamp(vec3 pos, vec3 lp, vec3 n, vec3 v, float rough, vec3 F0, float power){
      vec3 L = normalize(lp - pos), h = normalize(L - v);
      float NoL = max(dot(n, L), 0.), NoH = max(dot(n, h), 0.), NoV = max(dot(n, -v), 1e-3), VoH = max(dot(-v, h), 0.);
      float a2 = pow(rough, 4.);
      float dd = NoH * NoH * (a2 - 1.) + 1.;
      float D = a2 / (3.14159 * dd * dd);
      float k = (rough + 1.) * (rough + 1.) / 8.;
      float G = NoL / (NoL * (1. - k) + k) * NoV / (NoV * (1. - k) + k);
      vec3 F = F0 + (1. - F0) * pow(1. - VoH, 5.);
      return D * G * F / (4. * NoV) * power * 40000. / dot(lp - pos, lp - pos);
    }
    // split-sum environment BRDF (three.js DFGApprox): how much of the env a rough metal returns
    vec2 dfg(float NoV, float rough){
      vec4 r = rough * vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04);
      float a004 = min(r.x * r.x, exp2(-9.28 * NoV)) * r.x + r.y;
      return vec2(-1.04, 1.04) * a004 + r.zw;
    }
    uniform vec3 uTint;
    varying vec3 vWorld;
    const float W = ${W.toFixed(1)}, H = ${H.toFixed(1)}, PAD = ${PAD.toFixed(1)};
    const float R = ${ROUND.toFixed(3)}, HD = ${HD.toFixed(3)};

    float field(vec2 xy){
      float letters = texture(uField, (xy + vec2(W, H) * .5 + PAD) / (vec2(W, H) + 2. * PAD)).r;
      // the ring, exact: Figma's 219 × 85 rect with 42.5 radius (a stadium), stroked 5 wide
      vec2 q = abs(xy) - vec2(109.5 - 42.5, 0.);
      float ring = abs(length(max(q, 0.)) + min(max(q.x, q.y), 0.) - 42.5) - 2.5;
      return min(letters, ring);
    }
    // the outline pushed in by R, extruded, then rounded by R: face-on it is exactly the outline
    float sdf(vec3 p){
      vec2 w = vec2(field(p.xy) + R, abs(p.z) - HD);
      return min(max(w.x, w.y), 0.) + length(max(w, 0.)) - R;
    }
    vec3 normalAt(vec3 p){
      const vec2 e = vec2(.08, 0.);
      return normalize(vec3(sdf(p+e.xyy)-sdf(p-e.xyy), sdf(p+e.yxy)-sdf(p-e.yxy), sdf(p+e.yyx)-sdf(p-e.yyx)));
    }
    // a little ambient occlusion where letters meet or the round edge turns inward
    float occlusion(vec3 p, vec3 n){
      float o = 0., s = 1.;
      for (int i = 1; i <= 4; i++) {
        float h = .6 * float(i);
        o += (h - sdf(p + n * h)) * s; s *= .6;
      }
      return clamp(1. - .35 * o, .4, 1.);
    }
    void main(){
      vec3 ro = (uInvModel * vec4(cameraPosition, 1.)).xyz;
      vec3 rd = normalize((uInvModel * vec4(vWorld, 1.)).xyz - ro);

      vec3 bmax = vec3(W * .5 + .5, H * .5 + .5, HD + R + .5);
      vec3 t0 = (-bmax - ro) / rd, t1 = (bmax - ro) / rd;
      vec3 tmn = min(t0, t1), tmx = max(t0, t1);
      float tn = max(max(tmn.x, tmn.y), tmn.z), tf = min(min(tmx.x, tmx.y), tmx.z);
      if (tn > tf || tf < 0.) discard;

      float t = max(tn, 0.), best = 1e9, bestT = t;
      bool hit = false;
      for (int i = 0; i < 240; i++) {
        float d = sdf(ro + rd * t);
        float pix = d / (t * uPx);         // distance in pixels
        if (pix < best) { best = pix; bestT = t; }
        if (pix < .25) { hit = true; break; }
        t += d * .9;
        if (t > tf) break;
      }
      if (best > 1.) discard;
      float alpha = hit ? 1. : clamp(.5 - best, 0., 1.);   // smooth silhouette

      vec3 p = ro + rd * bestT;
      vec3 nO = normalAt(p);
      vec3 n = normalize(transpose(mat3(uInvModel)) * nO);   // object → world normal
      vec3 v = normalize(vWorld - cameraPosition);
      vec3 r = reflect(v, n);
      float NoV = max(dot(n, -v), 1e-3);
      // steel → glossy near-black as uDark goes 0 → 1
      // the change sweeps across: the right side turns first (exact 0 and 1 at the ends)
      float dark = clamp(uDark * 1.6 - .3 + .6 * p.x / W, 0., 1.);
      vec3 F0 = mix(uTint, vec3(.04), dark);
      float rough = mix(uRough, uDarkRough, dark);
      vec2 ab = dfg(NoV, rough);
      vec3 col = textureCubeUV(uEnv, r, rough).rgb * (F0 * ab.x + ab.y);
      // a thin clear layer on top (strong on the black, faint on the steel)
      float coat = mix(uCoat, uDarkCoat, dark) * (.04 + .96 * pow(1. - NoV, 5.));
      col = col * (1. - coat) + textureCubeUV(uEnv, r, .06).rgb * coat;
      // the two lamps near the logo: highlights that slide over the metal as it turns
      vec3 pW = cameraPosition + v * bestT;              // hit point in world space (no scale)
      col += uLight * (lamp(pW, uLogoPos + KEY, n, v, max(rough, uLampRough), F0, 2.2) + lamp(pW, uLogoPos + RIM, n, v, max(rough, uLampRough), F0, 1.6));
      // frost: a very broad lobe of the key lamp (strong on the black, faint on the steel)
      col += uFrost * mix(uFrostSteel, 1., dark) * lamp(pW, uLogoPos + KEY, n, v, .7, F0, 2.2);
      col *= occlusion(p, nO);
      // the bevels catch a thin line of light all around, brightest where they face the key light
      float bevel = smoothstep(.1, .45, abs(nO.z)) * smoothstep(.97, .7, abs(nO.z));
      float key = .45 + .55 * max(dot(n, normalize(vec3(-.35, .8, .5))), 0.);
      col += uEdge * bevel * key * mix(F0, vec3(.3), dark);

      gl_FragColor = vec4(col, alpha);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
  const mesh = new THREE.Mesh(box, mat);
  mesh.frustumCulled = false;
  return {
    mesh, mat,
    // world size of one device pixel at distance 1
    setPx(fov, heightCss, dpr) {
      mat.uniforms.uPx.value = 2 * Math.tan(THREE.MathUtils.degToRad(fov / 2)) / (heightCss * dpr);
    },
    // after the mesh moved: call with its world matrix up to date
    update() {
      mat.uniforms.uInvModel.value.copy(mesh.matrixWorld).invert();
      mat.uniforms.uLogoPos.value.setFromMatrixPosition(mesh.matrixWorld);
    },
  };
}

// ---------- 1. The 2D distance field ----------
function buildField(THREE, RES) {
  const d = LOGO_PATH;
  const fw = (W + 2 * PAD) * RES, fh = (H + 2 * PAD) * RES;
  const cv = document.createElement('canvas');
  cv.width = fw; cv.height = fh;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.setTransform(RES, 0, 0, RES, PAD * RES, PAD * RES);
  g.fillStyle = '#000';
  const letters = new Path2D(d);
  g.fill(letters);                 // letters only: the ring is exact math in the shader
  const a = g.getImageData(0, 0, fw, fh).data;

  // Felzenszwalb–Huttenlocher distance transform with sub-pixel edges (as in mapbox/tiny-sdf)
  const INF = 1e20, n = fw * fh;
  const outer = new Float64Array(n), inner = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const al = a[i * 4 + 3] / 255;
    if (al >= 1) { outer[i] = 0; inner[i] = INF; }          // inside the logo
    else if (al <= 0) { outer[i] = INF; inner[i] = 0; }     // outside
    else { const e = 0.5 - al; outer[i] = e > 0 ? e * e : 0; inner[i] = e < 0 ? e * e : 0; }
  }
  const m = Math.max(fw, fh);
  const f = new Float64Array(m), z = new Float64Array(m + 1), v = new Uint32Array(m);
  function edt1d(grid, offset, stride, length) {
    v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 0; q < length; q++) f[q] = grid[offset + q * stride];
    for (let q = 1, k = 0, s = 0; q < length; q++) {
      do {
        const r = v[k];
        s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2;
      } while (s <= z[k] && --k > -1);
      k++; v[k] = q; z[k] = s; z[k + 1] = INF;
    }
    for (let q = 0, k = 0; q < length; q++) {
      while (z[k + 1] < q) k++;
      const r = v[k], qr = q - r;
      grid[offset + q * stride] = f[r] + qr * qr;
    }
  }
  for (let x = 0; x < fw; x++) { edt1d(outer, x, fw, fh); edt1d(inner, x, fw, fh); }
  for (let y = 0; y < fh; y++) { edt1d(outer, y * fw, 1, fw); edt1d(inner, y * fw, 1, fw); }
  const field = new Float32Array(n);
  for (let i = 0; i < n; i++) field[i] = (Math.sqrt(outer[i]) - Math.sqrt(inner[i])) / RES; // units, <0 inside

  // The raster distance above is only good to about a pixel, which shows up as little blocks
  // in the reflections. Near the letters' edges, replace it with the exact distance to the
  // vector outline (the SVG path, flattened into short straight pieces).
  const segs = flattenPath(d);                         // [x0, y0, x1, y1, ...] in logo units, y down
  const BAND = 2.5, CELL = 1;                          // exact within 2.5 units of the edge
  const gw = Math.ceil(W / CELL) + 8, gh = Math.ceil(H / CELL) + 8;
  const bins = Array.from({ length: gw * gh }, () => []);
  for (let s = 0; s < segs.length; s += 4) {
    const x0 = Math.min(segs[s], segs[s + 2]) - BAND, x1 = Math.max(segs[s], segs[s + 2]) + BAND;
    const y0 = Math.min(segs[s + 1], segs[s + 3]) - BAND, y1 = Math.max(segs[s + 1], segs[s + 3]) + BAND;
    for (let cy = Math.floor(y0 / CELL) + 4; cy <= Math.floor(y1 / CELL) + 4; cy++)
      for (let cx = Math.floor(x0 / CELL) + 4; cx <= Math.floor(x1 / CELL) + 4; cx++)
        if (cx >= 0 && cy >= 0 && cx < gw && cy < gh) bins[cy * gw + cx].push(s);
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  for (let py = 0; py < fh; py++) for (let px = 0; px < fw; px++) {
    const i = py * fw + px, coarse = field[i];
    if (Math.abs(coarse) > BAND - 0.3) continue;
    const x = (px + 0.5) / RES - PAD, y = (py + 0.5) / RES - PAD;
    const cx = Math.floor(x / CELL) + 4, cy = Math.floor(y / CELL) + 4;
    if (cx < 0 || cy < 0 || cx >= gw || cy >= gh) continue;
    let best = Infinity;
    for (const s of bins[cy * gw + cx]) {
      const ax = segs[s], ay = segs[s + 1], bx = segs[s + 2] - ax, by = segs[s + 3] - ay;
      const len = bx * bx + by * by;
      const t = len > 0 ? Math.max(0, Math.min(1, ((x - ax) * bx + (y - ay) * by) / len)) : 0;
      const dx = x - ax - bx * t, dy = y - ay - by * t;
      const dd = dx * dx + dy * dy;
      if (dd < best) best = dd;
    }
    if (best === Infinity) continue;
    const inside = Math.abs(coarse) > 0.35 ? coarse < 0 : g.isPointInPath(letters, x, y);
    field[i] = inside ? -Math.sqrt(best) : Math.sqrt(best);
  }
  // canvas rows run top-down; flip so texture v runs bottom-up like the logo's y
  const flipped = new Float32Array(n);
  for (let y = 0; y < fh; y++) flipped.set(field.subarray(y * fw, y * fw + fw), (fh - 1 - y) * fw);
  const tex = new THREE.DataTexture(flipped, fw, fh, THREE.RedFormat, THREE.FloatType);
  tex.minFilter = tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

// SVG path → straight segments [x0, y0, x1, y1, ...]; curves cut into short pieces
function flattenPath(d) {
  const tok = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g);
  const out = [];
  let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, cx2 = 0, cy2 = 0;
  const num = () => +tok[i++];
  const line = (nx, ny) => { out.push(x, y, nx, ny); x = nx; y = ny; };
  const cubic = (x1, y1, x2, y2, x3, y3) => {
    const x0 = x, y0 = y;
    const n = Math.max(8, Math.ceil(Math.hypot(x3 - x0, y3 - y0) / 0.15));
    for (let k = 1; k <= n; k++) {
      const t = k / n, u = 1 - t;
      line(u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
           u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3);
    }
    cx2 = x2; cy2 = y2;
  };
  while (i < tok.length) {
    if (/[a-zA-Z]/.test(tok[i])) cmd = tok[i++];
    const rel = cmd === cmd.toLowerCase(), ox = rel ? x : 0, oy = rel ? y : 0;
    switch (cmd.toUpperCase()) {
      case 'M': x = sx = num() + ox; y = sy = num() + oy; cmd = rel ? 'l' : 'L'; break;
      case 'L': line(num() + ox, num() + oy); break;
      case 'H': line(num() + ox, y); break;
      case 'V': line(x, num() + oy); break;
      case 'C': cubic(num() + ox, num() + oy, num() + ox, num() + oy, num() + ox, num() + oy); break;
      case 'S': { const a = 2 * x - cx2, b = 2 * y - cy2; cubic(a, b, num() + ox, num() + oy, num() + ox, num() + oy); break; }
      case 'Q': { const qx = num() + ox, qy = num() + oy, ex = num() + ox, ey = num() + oy;
        cubic(x + 2 / 3 * (qx - x), y + 2 / 3 * (qy - y), ex + 2 / 3 * (qx - ex), ey + 2 / 3 * (qy - ey), ex, ey); break; }
      case 'Z': line(sx, sy); break;
      default: throw new Error('path command ' + cmd);
    }
    if (cmd.toUpperCase() !== 'C' && cmd.toUpperCase() !== 'S' && cmd.toUpperCase() !== 'Q') { cx2 = x; cy2 = y; }
  }
  return out;
}


function buildStudio(THREE, renderer) {
  const studio = new THREE.Scene();
  const lum = (v) => new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v, v), side: THREE.DoubleSide });
  // the room: dark walls with a soft gradient from floor to ceiling
  const room = new THREE.Mesh(
    new THREE.SphereGeometry(100, 64, 32),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
      fragmentShader: `varying vec3 vP; void main(){
        vec3 d = normalize(vP);
        float y = d.y;
        float c = mix(.05, .22, smoothstep(-.25, .75, y));
        c += .55 * smoothstep(-.3, .7, d.z) * smoothstep(-.35, .2, y);   // the camera side of the room is lighter
        c *= 1. - .55 * exp(-pow(y / .07, 2.));                 // darker horizon line
        gl_FragColor = vec4(vec3(c), 1.);
      }`,
    }),
  );
  studio.add(room);
  const panel = (w, h, v, pos, look) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lum(v));
    m.position.set(...pos); m.lookAt(...look); studio.add(m);
  };
  panel(90, 50, 6, [0, 45, 5], [0, 0, 0]);               // big overhead softbox
  panel(10, 70, 4, [-48, 8, 12], [0, 0, 0]);             // left strip
  panel(10, 70, 3, [48, 8, 12], [0, 0, 0]);              // right strip
  panel(7, 50, 2.2, [-30, 10, -40], [0, 0, 0]);          // back-left kicker
  panel(7, 50, 2.2, [30, 10, -40], [0, 0, 0]);           // back-right kicker
  // the wall behind the camera, which the front faces mirror: soft daylight, as from a big
  // window on the left, fading towards the right and the floor
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(150, 80), new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying vec2 vUv; void main(){
      float c = mix(1.5, .1, smoothstep(.15, .85, WALL_X)) * mix(.45, 1., smoothstep(.1, .9, vUv.y));
      gl_FragColor = vec4(vec3(c), 1.);
    }`,
    defines: { WALL_X: '(1. - vUv.x)' },
  }));
  wall.position.set(0, 6, 62); wall.lookAt(0, 0, 0); studio.add(wall);
  panel(110, 14, 2.6, [0, 34, 56], [0, 0, 0]);           // brighter band at its top edge
  panel(120, 120, 0.05, [0, -40, 0], [0, 0, 0]);         // dark floor

  // PMREM: the studio prefiltered for every roughness, the way three.js lights rough materials
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(studio, 0, 0.1, 500).texture;
  pmrem.dispose();
  return env;
}


// the same constants three.js sets for a PMREM env map, so the built-in textureCubeUV() works
function cubeUVDefines(tex) {
  const h = tex.image.height, maxMip = Math.log2(h) - 2;
  return {
    ENVMAP_TYPE_CUBE_UV: '',
    CUBEUV_TEXEL_WIDTH: 1 / (3 * Math.max(Math.pow(2, maxMip), 7 * 16)),
    CUBEUV_TEXEL_HEIGHT: 1 / h,
    CUBEUV_MAX_MIP: maxMip + '.0',
  };
}
