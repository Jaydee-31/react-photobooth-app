import { useState } from "react";
import { PRINT_W, PRINT_H } from "../constants/index.js";
import { formatDate, applyFilterToCanvas } from "../utils/index.js";

export default function PrintManager({ template, photos }) {
  const [printing, setPrinting] = useState(false);
  const [printerMsg, setPrinterMsg] = useState("");

  async function generatePrintCanvas() {
    return new Promise(resolve => {
      const canvas = document.createElement("canvas");
      canvas.width = PRINT_W;
      canvas.height = PRINT_H;
      const ctx = canvas.getContext("2d");
      const t = template;
      const W = PRINT_W, H = PRINT_H;

      if (t.bgType === "gradient") {
        const angle = (t.bgGradient.angle * Math.PI) / 180;
        const x1 = W / 2 - Math.cos(angle) * W / 2, y1 = H / 2 - Math.sin(angle) * H / 2;
        const x2 = W / 2 + Math.cos(angle) * W / 2, y2 = H / 2 + Math.sin(angle) * H / 2;
        const grad = ctx.createLinearGradient(x1, y1, x2, y2);
        grad.addColorStop(0, t.bgGradient.from);
        grad.addColorStop(1, t.bgGradient.to);
        ctx.fillStyle = grad;
      } else {
        ctx.fillStyle = t.bgColor;
      }
      ctx.fillRect(0, 0, W, H);

      if (t.bgPattern !== "none") {
        const s = 30;
        if (t.bgPattern === "dots") {
          for (let x = s; x < W; x += s) for (let y = s; y < H; y += s) {
            ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fillStyle = "#ffffff10"; ctx.fill();
          }
        } else if (t.bgPattern === "grid") {
          ctx.strokeStyle = "#ffffff08"; ctx.lineWidth = 1;
          for (let x = 0; x < W; x += s) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
          for (let y = 0; y < H; y += s) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
        }
      }

      const bw = t.borderWidth;
      if (bw > 0) { ctx.strokeStyle = t.borderColor; ctx.lineWidth = bw * 2; ctx.strokeRect(0, 0, W, H); }

      const pad = t.photoPadding, gap = t.photoGap;
      const n = t.photoLayout === "single" ? 1 : Math.min(t.photos, photos.length);
      const logoH = t.showLogo ? (t.logoSize * 1.6 + (t.showDate ? t.dateSize * 1.4 : 0) + pad) : 0;
      const topLogoH = t.logoPosition === "top" ? logoH : 0;
      const botLogoH = t.logoPosition === "bottom" ? logoH : 0;

      let photoRects = [];
      if (t.photoLayout === "strip" || t.photoLayout === "single") {
        const availH = H - pad * 2 - topLogoH - botLogoH - gap * (n - 1) - bw * 2;
        const pH = availH / n;
        const pW = W - pad * 2 - bw * 2;
        for (let i = 0; i < n; i++) photoRects.push({ x: bw + pad, y: bw + pad + topLogoH + i * (pH + gap), w: pW, h: pH });
      } else {
        const cols = 2, rows = Math.ceil(n / cols);
        const availW = W - pad * 2 - bw * 2 - gap * (cols - 1);
        const availH = H - pad * 2 - topLogoH - botLogoH - bw * 2 - gap * (rows - 1);
        const pW = availW / cols, pH = availH / rows;
        for (let i = 0; i < n; i++) {
          const col = i % cols, row = Math.floor(i / cols);
          photoRects.push({ x: bw + pad + col * (pW + gap), y: bw + pad + topLogoH + row * (pH + gap), w: pW, h: pH });
        }
      }

      let drawn = 0;
      photoRects.forEach((rect, i) => {
        ctx.save();
        const r = t.photoRadius;
        ctx.beginPath(); ctx.roundRect(rect.x, rect.y, rect.w, rect.h, r); ctx.clip();
        if (photos[i]) {
          const img = photos[i];
          const ia = img.width / img.height, ra = rect.w / rect.h;
          let sw = img.width, sh = img.height, sx = 0, sy = 0;
          if (ia > ra) { sw = img.height * ra; sx = (img.width - sw) / 2; }
          else { sh = img.width / ra; sy = (img.height - sh) / 2; }
          ctx.drawImage(img, sx, sy, sw, sh, rect.x, rect.y, rect.w, rect.h);
          if (t.filter !== "none") applyFilterToCanvas(ctx, t.filter, W, H);
        }
        ctx.restore();
        drawn++;
        if (drawn === photoRects.length) finalize();
      });

      if (photoRects.length === 0) finalize();

      function finalize() {
        if (t.showLogo) {
          const lx = W / 2;
          const logoY = t.logoPosition === "top" ? bw + pad + t.logoSize * 0.8 : H - bw - (t.showDate ? t.dateSize * 1.4 + 8 : 0) - pad * 0.5;
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillStyle = t.logoColor;
          ctx.font = `${t.logoSize}px ${t.logoFont}, serif`;
          ctx.fillText(t.logoText, lx, logoY);
          if (t.showDate) {
            const dateY = t.logoPosition === "top" ? logoY + t.logoSize * 0.9 : logoY + t.logoSize * 0.7;
            ctx.fillStyle = t.dateColor; ctx.font = `${t.dateSize}px DM Mono, monospace`;
            ctx.fillText(formatDate(), lx, dateY);
          }
        }
        (t.stickers || []).forEach(s => {
          ctx.font = `${s.size}px serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(s.emoji, s.x * W, s.y * H);
        });
        if (t.overlayOpacity > 0) {
          ctx.fillStyle = t.overlayColor + Math.round(t.overlayOpacity * 255).toString(16).padStart(2, "0");
          ctx.fillRect(0, 0, W, H);
        }
        resolve(canvas);
      }
    });
  }

  async function handlePrint() {
    setPrinting(true);
    setPrinterMsg("Rendering print layout…");
    try {
      const canvas = await generatePrintCanvas();
      const dataUrl = canvas.toDataURL("image/png");
      const win = window.open("", "_blank", "width=800,height=600");
      win.document.write(`<!DOCTYPE html><html><head><title>Photo Booth Print</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { background: #000; display: flex; align-items: center; justify-content: center; min-height: 100vh; }
          img { max-width: 100vw; max-height: 100vh; object-fit: contain; }
          @media print {
            body { background: white; }
            img { width: 4in; height: 6in; object-fit: contain; }
          }
        </style>
      </head><body><img src="${dataUrl}" /></body></html>`);
      win.document.close();
      win.focus();
      setTimeout(() => { win.print(); }, 800);
      setPrinterMsg("✓ Sent to printer");
    } catch (err) {
      setPrinterMsg("⚠ Print error: " + err.message);
    }
    setPrinting(false);
    setTimeout(() => setPrinterMsg(""), 4000);
  }

  async function handleDownload() {
    const canvas = await generatePrintCanvas();
    const a = document.createElement("a");
    a.download = `photobooth-${Date.now()}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ background: "#111", borderRadius: 10, padding: 14 }}>
        <div style={{ fontSize: 10, color: "#666", fontFamily: "DM Mono, monospace", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>Epson Printer Settings</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, fontSize: 11, color: "#888", fontFamily: "DM Mono, monospace" }}>
          <div>Size: <span style={{ color: "#e8c547" }}>4×6 in</span></div>
          <div>DPI: <span style={{ color: "#e8c547" }}>300</span></div>
          <div>Copies: <span style={{ color: "#e8c547" }}>1</span></div>
          <div>Color: <span style={{ color: "#e8c547" }}>Full</span></div>
        </div>
      </div>
      <button onClick={handlePrint} disabled={printing || photos.length === 0}
        style={{ padding: "16px 0", border: "none", borderRadius: 10, cursor: photos.length === 0 ? "default" : "pointer",
          background: photos.length === 0 ? "#1a1a1a" : "linear-gradient(135deg, #e8c547, #f4a500)",
          color: photos.length === 0 ? "#444" : "#111", fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: 15, letterSpacing: 0.5 }}>
        🖨️ PRINT NOW
      </button>
      <button onClick={handleDownload} disabled={photos.length === 0}
        style={{ padding: "12px 0", border: "2px solid #333", borderRadius: 10, cursor: photos.length === 0 ? "default" : "pointer",
          background: "transparent", color: photos.length === 0 ? "#444" : "#aaa", fontFamily: "Outfit, sans-serif", fontWeight: 600, fontSize: 14 }}>
        ⬇ DOWNLOAD PNG
      </button>
      {printerMsg && <div style={{ fontSize: 12, color: "#e8c547", fontFamily: "DM Mono, monospace", textAlign: "center", padding: 8 }}>{printerMsg}</div>}
      {photos.length === 0 && <div style={{ fontSize: 11, color: "#555", fontFamily: "DM Mono, monospace", textAlign: "center" }}>Take photos first to enable printing</div>}
    </div>
  );
}
