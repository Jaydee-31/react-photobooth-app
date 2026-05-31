import { useRef, useEffect, useCallback } from "react";
import { PRINT_W, PRINT_H } from "../constants/index.js";
import { formatDate, applyFilterToCanvas } from "../utils/index.js";

export default function TemplatePreview({ template, photos }) {
  const canvasRef = useRef(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const t = template;
    const scale = W / PRINT_W;

    ctx.clearRect(0, 0, W, H);

    if (t.bgType === "gradient") {
      const angle = (t.bgGradient.angle * Math.PI) / 180;
      const x1 = W / 2 - Math.cos(angle) * W / 2;
      const y1 = H / 2 - Math.sin(angle) * H / 2;
      const x2 = W / 2 + Math.cos(angle) * W / 2;
      const y2 = H / 2 + Math.sin(angle) * H / 2;
      const grad = ctx.createLinearGradient(x1, y1, x2, y2);
      grad.addColorStop(0, t.bgGradient.from);
      grad.addColorStop(1, t.bgGradient.to);
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = t.bgColor;
    }
    ctx.fillRect(0, 0, W, H);

    if (t.bgPattern !== "none") {
      ctx.strokeStyle = "#ffffff08";
      ctx.lineWidth = 1;
      const s = 30 * scale;
      if (t.bgPattern === "dots") {
        for (let x = s; x < W; x += s) for (let y = s; y < H; y += s) {
          ctx.beginPath(); ctx.arc(x, y, 1.5 * scale, 0, Math.PI * 2); ctx.fillStyle = "#ffffff12"; ctx.fill();
        }
      } else if (t.bgPattern === "grid") {
        for (let x = 0; x < W; x += s) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
        for (let y = 0; y < H; y += s) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      } else if (t.bgPattern === "lines") {
        for (let y = 0; y < H + W; y += s) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(y, 0); ctx.stroke(); }
      }
    }

    const bw = t.borderWidth * scale;
    if (bw > 0) {
      ctx.strokeStyle = t.borderColor;
      ctx.lineWidth = bw * 2;
      ctx.strokeRect(0, 0, W, H);
    }

    const pad = t.photoPadding * scale;
    const gap = t.photoGap * scale;
    const n = Math.min(t.photos, photos.length || t.photos);
    const logoH = t.showLogo ? (t.logoSize * scale * 1.6 + (t.showDate ? t.dateSize * scale * 1.4 : 0) + pad) : 0;
    const topLogoH = t.logoPosition === "top" ? logoH : 0;
    const botLogoH = t.logoPosition === "bottom" ? logoH : 0;

    let photoRects = [];
    if (t.photoLayout === "strip") {
      const availH = H - pad * 2 - topLogoH - botLogoH - gap * (n - 1) - bw * 2;
      const pH = availH / n;
      const pW = W - pad * 2 - bw * 2;
      for (let i = 0; i < n; i++) {
        photoRects.push({ x: bw + pad, y: bw + pad + topLogoH + i * (pH + gap), w: pW, h: pH });
      }
    } else if (t.photoLayout === "grid") {
      const cols = 2;
      const rows = Math.ceil(n / cols);
      const availW = W - pad * 2 - bw * 2 - gap * (cols - 1);
      const availH = H - pad * 2 - topLogoH - botLogoH - bw * 2 - gap * (rows - 1);
      const pW = availW / cols;
      const pH = availH / rows;
      for (let i = 0; i < n; i++) {
        const col = i % cols, row = Math.floor(i / cols);
        photoRects.push({ x: bw + pad + col * (pW + gap), y: bw + pad + topLogoH + row * (pH + gap), w: pW, h: pH });
      }
    } else {
      const pW = W - pad * 2 - bw * 2;
      const pH = H - pad * 2 - topLogoH - botLogoH - bw * 2;
      photoRects.push({ x: bw + pad, y: bw + pad + topLogoH, w: pW, h: pH });
    }

    photoRects.forEach((rect, i) => {
      ctx.save();
      const r = t.photoRadius * scale;
      ctx.beginPath();
      ctx.roundRect(rect.x, rect.y, rect.w, rect.h, r);
      ctx.clip();

      if (photos[i]) {
        const img = photos[i];
        const imgAspect = img.width / img.height;
        const rectAspect = rect.w / rect.h;
        let sw = img.width, sh = img.height, sx = 0, sy = 0;
        if (imgAspect > rectAspect) { sw = img.height * rectAspect; sx = (img.width - sw) / 2; }
        else { sh = img.width / rectAspect; sy = (img.height - sh) / 2; }
        ctx.drawImage(img, sx, sy, sw, sh, rect.x, rect.y, rect.w, rect.h);
        if (t.filter !== "none") applyFilterToCanvas(ctx, t.filter, W, H);
      } else {
        const grad2 = ctx.createLinearGradient(rect.x, rect.y, rect.x + rect.w, rect.y + rect.h);
        grad2.addColorStop(0, "#1e1e2e");
        grad2.addColorStop(1, "#2a2a3e");
        ctx.fillStyle = grad2;
        ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
        ctx.fillStyle = "#ffffff18";
        ctx.font = `${Math.min(rect.h, rect.w) * 0.12}px DM Mono, monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`PHOTO ${i + 1}`, rect.x + rect.w / 2, rect.y + rect.h / 2);
      }
      ctx.restore();
    });

    if (t.showLogo) {
      const lx = W / 2;
      const logoArea = t.logoPosition === "top"
        ? bw + pad + t.logoSize * scale * 0.8
        : H - bw - (t.showDate ? t.dateSize * scale * 1.4 + 8 * scale : 0) - pad * 0.5;

      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = t.logoColor;
      ctx.font = `${t.logoSize * scale}px ${t.logoFont}, serif`;
      ctx.fillText(t.logoText, lx, logoArea);

      if (t.showDate) {
        const dateY = t.logoPosition === "top"
          ? logoArea + t.logoSize * scale * 0.9
          : logoArea + t.logoSize * scale * 0.7;
        ctx.fillStyle = t.dateColor;
        ctx.font = `${t.dateSize * scale}px DM Mono, monospace`;
        ctx.fillText(formatDate(), lx, dateY);
      }
      ctx.restore();
    }

    if (t.stickers) {
      t.stickers.forEach(sticker => {
        ctx.font = `${sticker.size * scale}px serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(sticker.emoji, sticker.x * W, sticker.y * H);
      });
    }

    if (t.overlayOpacity > 0) {
      ctx.fillStyle = t.overlayColor + Math.round(t.overlayOpacity * 255).toString(16).padStart(2, "0");
      ctx.fillRect(0, 0, W, H);
    }
  }, [template, photos]);

  useEffect(() => { draw(); }, [draw]);

  return (
    <canvas ref={canvasRef} width={PRINT_W / 4} height={PRINT_H / 4}
      style={{ width: "100%", borderRadius: 4, display: "block" }} />
  );
}
