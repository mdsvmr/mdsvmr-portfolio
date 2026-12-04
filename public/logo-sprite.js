// The baked 3D logo sprite (made by /logo-3d/bake.html), shared by the bake page and the intro.
// One frame per angle; the logo is 224 × 90, and each frame shows a box a little wider (room
// for the depth when turned) and 120% as tall, centred on the logo.

const LOGO_ASPECT = 224 / 90;
const boxW = Math.ceil(LOGO_ASPECT * 100 + 8) / 100; // box width, in logo heights
const boxH = 1.2; // box height, in logo heights

// −90° … +88° in 2° steps: every step near edge-on (fast width change), every 4° in between,
// every 8° face-on (the intro blends neighbours)
export const ANGLES = Array.from({ length: 90 }, (_, i) => -90 + 2 * i).filter(
  (a) => Math.abs(a) >= 70 || (a + 90) % (a > -36 && a < 28 ? 8 : 4) === 0
);

export const SPRITE = {
  url: "/assets/logo-sprite.webp",
  cols: 10,
  frameW: 520,
  frameH: Math.round(520 / (boxW / boxH)),
  boxW,
  boxH,
  // the canvas, as a share of the logo box (logo width × logo height)
  canvasW: (boxW / LOGO_ASPECT) * 100,
  canvasH: boxH * 100,
};
