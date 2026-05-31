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
        ctx.beginPath(); ctx.roundRect(rect.x, rect.y, rect.w, rect.h, t.photoRadius); ctx.clip();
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
        <style>* { margin:0; padding:0; box-sizing:border-box; } body { background:#000; display:flex; align-items:center; justify-content:center; min-height:100vh; } img { max-width:100vw; max-height:100vh; object-fit:contain; } @media print { body { background:white; } img { width:4in; height:6in; object-fit:contain; } }</style>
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
    <div className="pb-print-manager flex flex-col gap-2.5">
      <div className="bg-[#111] rounded-xl p-3.5">
        <div className="text-[10px] text-[#666] font-mono uppercase tracking-widest mb-2">Epson Printer Settings</div>
        <div className="grid grid-cols-2 gap-2 text-[11px] text-[#888] font-mono">
          <div>Size: <span className="text-gold">4×6 in</span></div>
          <div>DPI: <span className="text-gold">300</span></div>
          <div>Copies: <span className="text-gold">1</span></div>
          <div>Color: <span className="text-gold">Full</span></div>
        </div>
      </div>

      <button onClick={handlePrint} disabled={printing || photos.length === 0}
        className={`py-4 rounded-xl border-none text-[15px] font-extrabold tracking-wider font-sans
          ${photos.length === 0 ? "bg-[#1a1a1a] text-[#444] cursor-default" : "bg-linear-to-br from-gold to-gold-bright text-black cursor-pointer"}`}>
        🖨️ PRINT NOW
      </button>

      <button onClick={handleDownload} disabled={photos.length === 0}
        className={`py-3 border-2 border-dim rounded-xl font-sans font-semibold text-sm bg-transparent
          ${photos.length === 0 ? "text-[#444] cursor-default" : "text-[#aaa] cursor-pointer"}`}>
        ⬇ DOWNLOAD PNG
      </button>

      {printerMsg && <div className="text-xs text-gold font-mono text-center p-2">{printerMsg}</div>}
      {photos.length === 0 && <div className="text-[11px] text-muted font-mono text-center">Take photos first to enable printing</div>}
    </div>
  );
}
