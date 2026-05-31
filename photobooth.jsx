import { useState, useRef, useEffect, useCallback } from "react";

// ─── Fonts ───────────────────────────────────────────────────────────────────
const fontLink = document.createElement("link");
fontLink.rel = "stylesheet";
fontLink.href =
  "https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Mono:wght@300;400;500&family=Outfit:wght@300;400;600;800&display=swap";
document.head.appendChild(fontLink);

// ─── Constants ───────────────────────────────────────────────────────────────
const PRINT_W = 1200;
const PRINT_H = 1800;

const DEFAULT_TEMPLATE = {
  bgColor: "#1a1a2e",
  bgType: "solid", // solid | gradient | pattern
  bgGradient: { from: "#1a1a2e", to: "#16213e", angle: 135 },
  bgPattern: "dots", // dots | lines | grid | none
  borderColor: "#e8c547",
  borderWidth: 12,
  borderRadius: 0,
  photoLayout: "strip", // strip | grid | single
  photos: 4,
  photoPadding: 24,
  photoGap: 16,
  photoRadius: 8,
  showLogo: true,
  logoText: "✦ PHOTO BOOTH ✦",
  logoFont: "DM Serif Display",
  logoSize: 38,
  logoColor: "#e8c547",
  logoPosition: "bottom", // top | bottom
  showDate: true,
  dateColor: "#ffffff88",
  dateSize: 18,
  filter: "none", // none | bw | sepia | vivid | matte | chrome
  overlayOpacity: 0,
  overlayColor: "#000000",
  stickers: [],
};

const FILTERS = {
  none: "",
  bw: "grayscale(100%) contrast(1.1)",
  sepia: "sepia(80%) contrast(1.05)",
  vivid: "saturate(160%) contrast(1.1) brightness(1.05)",
  matte: "contrast(0.85) brightness(1.05) saturate(0.9)",
  chrome: "contrast(1.2) brightness(0.95) saturate(1.3) hue-rotate(5deg)",
};

const STICKER_OPTIONS = ["⭐", "❤️", "🌙", "✨", "🎉", "🌸", "🦋", "🔥", "💫", "🎊"];

// ─── Utilities ───────────────────────────────────────────────────────────────
function formatDate() {
  return new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function applyFilterToCanvas(ctx, filter, w, h) {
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

// ─── Sub-components ──────────────────────────────────────────────────────────

function Slider({ label, value, min, max, step = 1, onChange, unit = "" }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ fontSize: 11, color: "#aaa", fontFamily: "DM Mono, monospace", textTransform: "uppercase", letterSpacing: 1 }}>{label}</span>
        <span style={{ fontSize: 11, color: "#e8c547", fontFamily: "DM Mono, monospace" }}>{value}{unit}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{ width: "100%", accentColor: "#e8c547", cursor: "pointer" }} />
    </div>
  );
}

function ColorPicker({ label, value, onChange }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
      <span style={{ fontSize: 11, color: "#aaa", fontFamily: "DM Mono, monospace", textTransform: "uppercase", letterSpacing: 1 }}>{label}</span>
      <input type="color" value={value.slice(0, 7)} onChange={e => onChange(e.target.value)}
        style={{ width: 36, height: 28, border: "2px solid #333", borderRadius: 6, cursor: "pointer", background: "none", padding: 2 }} />
    </div>
  );
}

function Tabs({ tabs, active, onChange }) {
  return (
    <div style={{ display: "flex", gap: 2, background: "#111", borderRadius: 8, padding: 3, marginBottom: 16 }}>
      {tabs.map(t => (
        <button key={t.id} onClick={() => onChange(t.id)}
          style={{
            flex: 1, padding: "7px 0", border: "none", cursor: "pointer", borderRadius: 6, fontSize: 11,
            fontFamily: "DM Mono, monospace", fontWeight: 500, letterSpacing: 0.5,
            background: active === t.id ? "#e8c547" : "transparent",
            color: active === t.id ? "#111" : "#666",
            transition: "all 0.2s",
          }}>{t.label}</button>
      ))}
    </div>
  );
}

function Select({ label, value, options, onChange }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ fontSize: 11, color: "#aaa", fontFamily: "DM Mono, monospace", textTransform: "uppercase", letterSpacing: 1, marginBottom: 5 }}>{label}</div>
      <select value={value} onChange={e => onChange(e.target.value)}
        style={{ width: "100%", background: "#1a1a1a", border: "1px solid #333", borderRadius: 6, padding: "7px 10px", color: "#fff", fontSize: 12, fontFamily: "DM Mono, monospace", cursor: "pointer" }}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

// ─── Template Preview Canvas ──────────────────────────────────────────────────
function TemplatePreview({ template, photos }) {
  const canvasRef = useRef(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const t = template;
    const scale = W / PRINT_W;

    ctx.clearRect(0, 0, W, H);

    // Background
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

    // Pattern overlay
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

    // Border
    const bw = t.borderWidth * scale;
    if (bw > 0) {
      ctx.strokeStyle = t.borderColor;
      ctx.lineWidth = bw * 2;
      ctx.strokeRect(0, 0, W, H);
    }

    // Photo layout calculations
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

    // Draw photos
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
        // Apply filter
        if (t.filter !== "none") applyFilterToCanvas(ctx, t.filter, W, H);
      } else {
        // Placeholder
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

    // Logo / text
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

    // Stickers
    if (t.stickers) {
      t.stickers.forEach(sticker => {
        ctx.font = `${sticker.size * scale}px serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(sticker.emoji, sticker.x * W, sticker.y * H);
      });
    }

    // Overlay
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

// ─── Camera View ──────────────────────────────────────────────────────────────
function CameraView({ onCapture, capturedPhotos, template }) {
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [countdown, setCountdown] = useState(null);
  const [isShooting, setIsShooting] = useState(false);
  const [flashActive, setFlashActive] = useState(false);
  const [devices, setDevices] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState("");
  const [mode, setMode] = useState("auto"); // auto | single | burst

  useEffect(() => {
    navigator.mediaDevices.enumerateDevices().then(devs => {
      const cams = devs.filter(d => d.kind === "videoinput");
      setDevices(cams);
      if (cams.length > 0) setSelectedDevice(cams[0].deviceId);
    });
  }, []);

  useEffect(() => {
    if (!selectedDevice) return;
    startCamera(selectedDevice);
    return () => { if (stream) stream.getTracks().forEach(t => t.stop()); };
  }, [selectedDevice]);

  async function startCamera(deviceId) {
    try {
      if (stream) stream.getTracks().forEach(t => t.stop());
      const s = await navigator.mediaDevices.getUserMedia({
        video: { deviceId: deviceId ? { exact: deviceId } : undefined, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      });
      setStream(s);
      if (videoRef.current) videoRef.current.srcObject = s;
    } catch (err) {
      console.warn("Camera error:", err);
    }
  }

  function captureFrame() {
    const video = videoRef.current;
    if (!video) return null;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const img = new Image();
    img.src = canvas.toDataURL("image/jpeg", 0.95);
    return img;
  }

  async function shootSequence() {
    if (isShooting) return;
    setIsShooting(true);
    const count = template.photoLayout === "single" ? 1 : template.photos;
    for (let i = 0; i < count; i++) {
      for (let c = 3; c >= 1; c--) {
        setCountdown(c);
        await new Promise(r => setTimeout(r, 1000));
      }
      setCountdown("📸");
      setFlashActive(true);
      await new Promise(r => setTimeout(r, 80));
      const img = captureFrame();
      if (img) onCapture(img);
      await new Promise(r => setTimeout(r, 200));
      setFlashActive(false);
      setCountdown(null);
      if (i < count - 1) await new Promise(r => setTimeout(r, 800));
    }
    setIsShooting(false);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, height: "100%" }}>
      {/* Device selector */}
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <select value={selectedDevice} onChange={e => setSelectedDevice(e.target.value)}
          style={{ flex: 1, background: "#1a1a1a", border: "1px solid #333", borderRadius: 8, padding: "8px 12px", color: "#fff", fontSize: 12, fontFamily: "DM Mono, monospace" }}>
          {devices.length === 0 && <option value="">No cameras found</option>}
          {devices.map(d => <option key={d.deviceId} value={d.deviceId}>{d.label || `Camera ${d.deviceId.slice(0, 8)}`}</option>)}
        </select>
        <div style={{ display: "flex", gap: 6 }}>
          {["auto", "single", "burst"].map(m => (
            <button key={m} onClick={() => setMode(m)}
              style={{ padding: "6px 10px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 10, fontFamily: "DM Mono, monospace", fontWeight: 600, letterSpacing: 0.5, textTransform: "uppercase",
                background: mode === m ? "#e8c547" : "#222", color: mode === m ? "#111" : "#666" }}>{m}</button>
          ))}
        </div>
      </div>

      {/* Video preview */}
      <div style={{ position: "relative", flex: 1, background: "#000", borderRadius: 12, overflow: "hidden", minHeight: 320 }}>
        <video ref={videoRef} autoPlay playsInline muted
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block",
            filter: template.filter !== "none" ? FILTERS[template.filter] : "none" }} />
        {/* Overlay guide grid */}
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.15, pointerEvents: "none" }} viewBox="0 0 3 3">
          <line x1="1" y1="0" x2="1" y2="3" stroke="#fff" strokeWidth="0.02" />
          <line x1="2" y1="0" x2="2" y2="3" stroke="#fff" strokeWidth="0.02" />
          <line x1="0" y1="1" x2="3" y2="1" stroke="#fff" strokeWidth="0.02" />
          <line x1="0" y1="2" x2="3" y2="2" stroke="#fff" strokeWidth="0.02" />
        </svg>
        {/* Countdown */}
        {countdown !== null && (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
            background: countdown === "📸" ? "#ffffff22" : "#00000044" }}>
            <div style={{ fontSize: countdown === "📸" ? 80 : 120, fontFamily: "DM Serif Display, serif", color: "#fff",
              textShadow: "0 0 40px #e8c547", animation: "pulse 0.3s ease" }}>{countdown}</div>
          </div>
        )}
        {/* Flash */}
        {flashActive && <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: 0.85 }} />}
      </div>

      {/* Shoot button */}
      <button onClick={shootSequence} disabled={isShooting || !stream}
        style={{ padding: "18px 0", border: "none", borderRadius: 12, cursor: isShooting ? "default" : "pointer",
          background: isShooting ? "#333" : "linear-gradient(135deg, #e8c547, #f4a500)",
          color: isShooting ? "#666" : "#111", fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: 16, letterSpacing: 1,
          transition: "all 0.3s", boxShadow: isShooting ? "none" : "0 4px 20px #e8c54740" }}>
        {isShooting ? "SHOOTING…" : `📸 TAKE ${template.photoLayout === "single" ? 1 : template.photos} PHOTO${template.photos > 1 && template.photoLayout !== "single" ? "S" : ""}`}
      </button>

      {/* Captured thumbnails */}
      {capturedPhotos.length > 0 && (
        <div>
          <div style={{ fontSize: 10, color: "#666", fontFamily: "DM Mono, monospace", letterSpacing: 1, textTransform: "uppercase", marginBottom: 8 }}>CAPTURED ({capturedPhotos.length})</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {capturedPhotos.map((img, i) => (
              <img key={i} src={img.src} alt={`photo ${i + 1}`}
                style={{ width: 64, height: 48, objectFit: "cover", borderRadius: 6, border: "2px solid #333" }} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Template Editor Panel ────────────────────────────────────────────────────
function TemplateEditor({ template, onChange }) {
  const [tab, setTab] = useState("bg");

  const set = (key, val) => onChange({ ...template, [key]: val });
  const setNested = (key, subkey, val) => onChange({ ...template, [key]: { ...template[key], [subkey]: val } });

  const addSticker = (emoji) => {
    const sticker = { emoji, x: 0.5, y: 0.5, size: 48, id: Date.now() };
    set("stickers", [...(template.stickers || []), sticker]);
  };

  const removeSticker = (id) => set("stickers", template.stickers.filter(s => s.id !== id));

  const TABS = [
    { id: "bg", label: "BG" },
    { id: "border", label: "FRAME" },
    { id: "layout", label: "LAYOUT" },
    { id: "text", label: "TEXT" },
    { id: "fx", label: "FX" },
    { id: "stickers", label: "🎉" },
  ];

  return (
    <div style={{ fontFamily: "DM Mono, monospace" }}>
      <Tabs tabs={TABS} active={tab} onChange={setTab} />

      {/* BG */}
      {tab === "bg" && (
        <div>
          <Select label="Background Type" value={template.bgType}
            options={[{ value: "solid", label: "Solid Color" }, { value: "gradient", label: "Gradient" }]}
            onChange={v => set("bgType", v)} />
          {template.bgType === "solid" && <ColorPicker label="Color" value={template.bgColor} onChange={v => set("bgColor", v)} />}
          {template.bgType === "gradient" && (<>
            <ColorPicker label="From" value={template.bgGradient.from} onChange={v => setNested("bgGradient", "from", v)} />
            <ColorPicker label="To" value={template.bgGradient.to} onChange={v => setNested("bgGradient", "to", v)} />
            <Slider label="Angle" value={template.bgGradient.angle} min={0} max={360} unit="°" onChange={v => setNested("bgGradient", "angle", v)} />
          </>)}
          <Select label="Pattern Overlay" value={template.bgPattern}
            options={[{ value: "none", label: "None" }, { value: "dots", label: "Dots" }, { value: "grid", label: "Grid" }, { value: "lines", label: "Diagonal Lines" }]}
            onChange={v => set("bgPattern", v)} />
        </div>
      )}

      {/* FRAME */}
      {tab === "border" && (
        <div>
          <ColorPicker label="Border Color" value={template.borderColor} onChange={v => set("borderColor", v)} />
          <Slider label="Border Width" value={template.borderWidth} min={0} max={40} unit="px" onChange={v => set("borderWidth", v)} />
          <Slider label="Photo Padding" value={template.photoPadding} min={8} max={80} unit="px" onChange={v => set("photoPadding", v)} />
          <Slider label="Photo Gap" value={template.photoGap} min={0} max={40} unit="px" onChange={v => set("photoGap", v)} />
          <Slider label="Photo Corners" value={template.photoRadius} min={0} max={32} unit="px" onChange={v => set("photoRadius", v)} />
        </div>
      )}

      {/* LAYOUT */}
      {tab === "layout" && (
        <div>
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 11, color: "#aaa", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>Layout</div>
            <div style={{ display: "flex", gap: 8 }}>
              {[{ v: "strip", label: "Strip", icon: "▬▬▬" }, { v: "grid", label: "Grid", icon: "⊞" }, { v: "single", label: "Single", icon: "▬" }].map(opt => (
                <button key={opt.v} onClick={() => set("photoLayout", opt.v)}
                  style={{ flex: 1, padding: "12px 4px", border: "2px solid", borderRadius: 8, cursor: "pointer", fontSize: 10, fontFamily: "DM Mono, monospace",
                    borderColor: template.photoLayout === opt.v ? "#e8c547" : "#333",
                    background: template.photoLayout === opt.v ? "#e8c54718" : "transparent",
                    color: template.photoLayout === opt.v ? "#e8c547" : "#555" }}>
                  <div style={{ fontSize: 18, marginBottom: 4 }}>{opt.icon}</div>{opt.label}
                </button>
              ))}
            </div>
          </div>
          {template.photoLayout !== "single" && (
            <Slider label="Number of Photos" value={template.photos} min={2} max={6} onChange={v => set("photos", v)} />
          )}
        </div>
      )}

      {/* TEXT */}
      {tab === "text" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <span style={{ fontSize: 11, color: "#aaa", textTransform: "uppercase", letterSpacing: 1 }}>Show Logo</span>
            <button onClick={() => set("showLogo", !template.showLogo)}
              style={{ width: 44, height: 24, borderRadius: 12, border: "none", cursor: "pointer",
                background: template.showLogo ? "#e8c547" : "#333", position: "relative", transition: "all 0.2s" }}>
              <span style={{ position: "absolute", top: 3, left: template.showLogo ? 22 : 2, width: 18, height: 18,
                background: "#fff", borderRadius: "50%", transition: "all 0.2s" }} />
            </button>
          </div>
          {template.showLogo && (<>
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 11, color: "#aaa", textTransform: "uppercase", letterSpacing: 1, marginBottom: 5 }}>Logo Text</div>
              <input value={template.logoText} onChange={e => set("logoText", e.target.value)}
                style={{ width: "100%", background: "#1a1a1a", border: "1px solid #333", borderRadius: 6, padding: "8px 10px", color: "#fff", fontSize: 12, fontFamily: "DM Mono, monospace", boxSizing: "border-box" }} />
            </div>
            <Select label="Position" value={template.logoPosition}
              options={[{ value: "bottom", label: "Bottom" }, { value: "top", label: "Top" }]}
              onChange={v => set("logoPosition", v)} />
            <ColorPicker label="Logo Color" value={template.logoColor} onChange={v => set("logoColor", v)} />
            <Slider label="Logo Size" value={template.logoSize} min={16} max={72} unit="px" onChange={v => set("logoSize", v)} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <span style={{ fontSize: 11, color: "#aaa", textTransform: "uppercase", letterSpacing: 1 }}>Show Date</span>
              <button onClick={() => set("showDate", !template.showDate)}
                style={{ width: 44, height: 24, borderRadius: 12, border: "none", cursor: "pointer",
                  background: template.showDate ? "#e8c547" : "#333", position: "relative", transition: "all 0.2s" }}>
                <span style={{ position: "absolute", top: 3, left: template.showDate ? 22 : 2, width: 18, height: 18,
                  background: "#fff", borderRadius: "50%", transition: "all 0.2s" }} />
              </button>
            </div>
          </>)}
        </div>
      )}

      {/* FX */}
      {tab === "fx" && (
        <div>
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11, color: "#aaa", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>Photo Filter</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {Object.keys(FILTERS).map(f => (
                <button key={f} onClick={() => set("filter", f)}
                  style={{ padding: "6px 12px", border: "2px solid", borderRadius: 20, cursor: "pointer", fontSize: 10, fontFamily: "DM Mono, monospace", fontWeight: 600, textTransform: "uppercase",
                    borderColor: template.filter === f ? "#e8c547" : "#333",
                    background: template.filter === f ? "#e8c54718" : "transparent",
                    color: template.filter === f ? "#e8c547" : "#555" }}>{f}</button>
              ))}
            </div>
          </div>
          <ColorPicker label="Overlay Color" value={template.overlayColor} onChange={v => set("overlayColor", v)} />
          <Slider label="Overlay Opacity" value={Math.round(template.overlayOpacity * 100)} min={0} max={80} unit="%" onChange={v => set("overlayOpacity", v / 100)} />
        </div>
      )}

      {/* STICKERS */}
      {tab === "stickers" && (
        <div>
          <div style={{ fontSize: 11, color: "#aaa", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>Add Sticker</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
            {STICKER_OPTIONS.map(s => (
              <button key={s} onClick={() => addSticker(s)}
                style={{ width: 40, height: 40, fontSize: 22, border: "2px solid #333", borderRadius: 8, background: "#1a1a1a", cursor: "pointer" }}>{s}</button>
            ))}
          </div>
          {template.stickers?.length > 0 && (
            <div>
              <div style={{ fontSize: 11, color: "#aaa", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>Active Stickers</div>
              {template.stickers.map(s => (
                <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, background: "#1a1a1a", borderRadius: 8, padding: "8px 10px" }}>
                  <span style={{ fontSize: 20 }}>{s.emoji}</span>
                  <div style={{ flex: 1 }}>
                    <Slider label="X" value={Math.round(s.x * 100)} min={5} max={95} unit="%" onChange={v => set("stickers", template.stickers.map(st => st.id === s.id ? { ...st, x: v / 100 } : st))} />
                    <Slider label="Y" value={Math.round(s.y * 100)} min={5} max={95} unit="%" onChange={v => set("stickers", template.stickers.map(st => st.id === s.id ? { ...st, y: v / 100 } : st))} />
                    <Slider label="Size" value={s.size} min={16} max={120} onChange={v => set("stickers", template.stickers.map(st => st.id === s.id ? { ...st, size: v } : st))} />
                  </div>
                  <button onClick={() => removeSticker(s.id)}
                    style={{ background: "#ff4444", border: "none", borderRadius: 6, color: "#fff", cursor: "pointer", padding: "4px 8px", fontSize: 12 }}>✕</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Print Manager ────────────────────────────────────────────────────────────
function PrintManager({ template, photos }) {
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

      // BG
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

      // Pattern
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

      // Border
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
        // Text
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
        // Stickers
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
      // Open print window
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

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function PhotoBoothApp() {
  const [capturedPhotos, setCapturedPhotos] = useState([]);
  const [template, setTemplate] = useState(DEFAULT_TEMPLATE);
  const [activePanel, setActivePanel] = useState("camera"); // camera | template | print

  const handleCapture = (img) => {
    setCapturedPhotos(prev => {
      const max = template.photoLayout === "single" ? 1 : template.photos;
      const next = [...prev, img];
      return next.slice(-max);
    });
  };

  const clearPhotos = () => setCapturedPhotos([]);

  return (
    <div style={{ display: "flex", height: "100vh", background: "#0a0a0f", color: "#fff", fontFamily: "Outfit, sans-serif", overflow: "hidden" }}>
      {/* ── Left: Controls ── */}
      <div style={{ width: 320, minWidth: 320, background: "#111114", borderRight: "1px solid #1e1e28", display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Header */}
        <div style={{ padding: "20px 20px 16px", borderBottom: "1px solid #1e1e28" }}>
          <div style={{ fontFamily: "DM Serif Display, serif", fontSize: 22, color: "#e8c547", letterSpacing: -0.5 }}>✦ Photo Booth</div>
          <div style={{ fontSize: 11, color: "#555", fontFamily: "DM Mono, monospace", marginTop: 2 }}>EPSON · IPHONE CAM · LIVE PREVIEW</div>
        </div>

        {/* Nav */}
        <div style={{ display: "flex", borderBottom: "1px solid #1e1e28" }}>
          {[{ id: "camera", icon: "📷", label: "Camera" }, { id: "template", icon: "🎨", label: "Template" }, { id: "print", icon: "🖨️", label: "Print" }].map(p => (
            <button key={p.id} onClick={() => setActivePanel(p.id)}
              style={{ flex: 1, padding: "14px 0", border: "none", cursor: "pointer", background: activePanel === p.id ? "#1a1a24" : "transparent",
                borderBottom: activePanel === p.id ? "2px solid #e8c547" : "2px solid transparent",
                color: activePanel === p.id ? "#e8c547" : "#555", fontSize: 11, fontFamily: "DM Mono, monospace", fontWeight: 600,
                letterSpacing: 0.5, transition: "all 0.2s" }}>
              <div style={{ fontSize: 16, marginBottom: 2 }}>{p.icon}</div>{p.label}
            </button>
          ))}
        </div>

        {/* Panel content */}
        <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
          {activePanel === "camera" && (
            <CameraView onCapture={handleCapture} capturedPhotos={capturedPhotos} template={template} />
          )}
          {activePanel === "template" && (
            <TemplateEditor template={template} onChange={setTemplate} />
          )}
          {activePanel === "print" && (
            <PrintManager template={template} photos={capturedPhotos} />
          )}
        </div>

        {/* Footer actions */}
        <div style={{ padding: "12px 16px", borderTop: "1px solid #1e1e28", display: "flex", gap: 8 }}>
          <button onClick={clearPhotos} disabled={capturedPhotos.length === 0}
            style={{ flex: 1, padding: "9px 0", border: "1px solid #2a2a2a", borderRadius: 8, cursor: capturedPhotos.length === 0 ? "default" : "pointer",
              background: "transparent", color: capturedPhotos.length === 0 ? "#333" : "#888", fontSize: 11, fontFamily: "DM Mono, monospace" }}>
            CLEAR ({capturedPhotos.length})
          </button>
          <button onClick={() => setActivePanel("print")}
            style={{ flex: 1, padding: "9px 0", border: "none", borderRadius: 8, cursor: "pointer",
              background: "#e8c547", color: "#111", fontSize: 11, fontFamily: "DM Mono, monospace", fontWeight: 700 }}>
            PRINT →
          </button>
        </div>
      </div>

      {/* ── Right: Live Preview ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Preview header */}
        <div style={{ padding: "16px 24px", borderBottom: "1px solid #1a1a24", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontFamily: "DM Mono, monospace", fontSize: 11, color: "#555", textTransform: "uppercase", letterSpacing: 2 }}>Live Preview</div>
            <div style={{ fontFamily: "DM Serif Display, serif", fontSize: 18, color: "#ddd", marginTop: 2 }}>Print Output — 4×6 in · 300 DPI</div>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: capturedPhotos.length > 0 ? "#4ade80" : "#555" }} />
            <span style={{ fontSize: 11, color: "#555", fontFamily: "DM Mono, monospace" }}>
              {capturedPhotos.length}/{template.photoLayout === "single" ? 1 : template.photos} photos
            </span>
          </div>
        </div>

        {/* Print preview */}
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 32, background: "#080810",
          backgroundImage: "radial-gradient(#1a1a2a 1px, transparent 1px)", backgroundSize: "24px 24px" }}>
          <div style={{ boxShadow: "0 24px 80px #000, 0 0 0 1px #2a2a3a", borderRadius: 4 }}>
            <TemplatePreview template={template} photos={capturedPhotos} />
          </div>
        </div>

        {/* Status bar */}
        <div style={{ padding: "10px 24px", borderTop: "1px solid #1a1a24", display: "flex", gap: 24 }}>
          {[
            { label: "Layout", val: template.photoLayout.toUpperCase() },
            { label: "Filter", val: template.filter.toUpperCase() },
            { label: "Border", val: template.borderWidth + "px" },
            { label: "Pattern", val: template.bgPattern.toUpperCase() },
          ].map(s => (
            <div key={s.label} style={{ fontFamily: "DM Mono, monospace", fontSize: 10 }}>
              <span style={{ color: "#444" }}>{s.label}: </span>
              <span style={{ color: "#e8c547" }}>{s.val}</span>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #111; }
        ::-webkit-scrollbar-thumb { background: #333; border-radius: 2px; }
        @keyframes pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.1)} }
        input[type=range] { height: 4px; }
        select option { background: #1a1a2e; }
      `}</style>
    </div>
  );
}
