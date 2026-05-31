export function formatDate() {
  return new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function applyFilterToCanvas(ctx, filter, w, h) {
  if (filter === "none") return;
  const imageData = ctx.getImageData(0, 0, w, h);
  const d = imageData.data;
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i], g = d[i + 1], b = d[i + 2];
    if (filter === "bw") {
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      r = g = b = Math.min(255, lum * 1.1);
    } else if (filter === "sepia") {
      const tr = r * 0.393 + g * 0.769 + b * 0.189;
      const tg = r * 0.349 + g * 0.686 + b * 0.168;
      const tb = r * 0.272 + g * 0.534 + b * 0.131;
      r = Math.min(255, tr * 0.8 + 40);
      g = Math.min(255, tg * 0.8 + 20);
      b = Math.min(255, tb * 0.8);
    } else if (filter === "vivid") {
      const avg = (r + g + b) / 3;
      r = Math.min(255, avg + (r - avg) * 1.6);
      g = Math.min(255, avg + (g - avg) * 1.6);
      b = Math.min(255, avg + (b - avg) * 1.6);
    } else if (filter === "matte") {
      r = Math.min(255, r * 0.85 + 20);
      g = Math.min(255, g * 0.85 + 20);
      b = Math.min(255, b * 0.85 + 20);
    } else if (filter === "chrome") {
      r = Math.min(255, r * 1.2);
      g = Math.min(255, g * 0.95);
      b = Math.min(255, b * 0.85);
    }
    d[i] = r; d[i + 1] = g; d[i + 2] = b;
  }
  ctx.putImageData(imageData, 0, 0);
}
