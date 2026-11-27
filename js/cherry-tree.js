// Plays the Pixel Play cherry tree on a <canvas>. No dependencies.
const W = 258, H = 194, COLS = 15, FPS = 12;
const FALL_1_FRAMES = 315;

const load = (src) =>
  new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => rej(new Error("Could not load " + src));
    img.src = src;
  });

export async function mountCherry(canvas, base = "/cherry") {
  const names = ["ground", "grass", "idle", "breeze", "shake", "fall_1", "fall_2", "drift"];
  const img = {};
  await Promise.all(names.map(async (n) => (img[n] = await load(`${base}/cherry_${n}.png`))));

  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const draw = (image, i) =>
    ctx.drawImage(image, (i % COLS) * W, Math.floor(i / COLS) * H, W, H, 0, 0, W, H);

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let shakeStart = null;
  let visible = true;
  let raf = 0;
  let destroyed = false;

  const frame = (now) => {
    if (destroyed) return;
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    const f = Math.floor((now / 1000) * FPS);

    ctx.clearRect(0, 0, W, H);
    draw(img.ground, 0);

    if (reduced) {
      draw(img.idle, 0);
      draw(img.grass, 0);
      return;
    }

    if (shakeStart === null) {
      draw(img.breeze, f % 59);
      draw(img.grass, 0);
      draw(img.drift, f % 60);
    } else {
      const k = Math.floor(((now - shakeStart) / 1000) * FPS);
      if (k < 21) draw(img.shake, k);
      else draw(img.idle, 0); // shake ends on idle
      draw(img.grass, 0);
      if (k < 427) {
        if (k < FALL_1_FRAMES) draw(img.fall_1, k);
        else draw(img.fall_2, k - FALL_1_FRAMES);
      } else {
        shakeStart = null; // back to the breeze
      }
    }
  };
  raf = requestAnimationFrame(frame);

  const shake = () => {
    if (!reduced) shakeStart = performance.now();
  };
  canvas.addEventListener("pointerdown", shake);

  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
  io.observe(canvas);

  return () => {
    destroyed = true;
    cancelAnimationFrame(raf);
    canvas.removeEventListener("pointerdown", shake);
    io.disconnect();
  };
}
