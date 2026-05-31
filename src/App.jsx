import { useState } from "react";
import CameraView from "./components/CameraView.jsx";
import TemplateEditor from "./components/TemplateEditor.jsx";
import TemplatePreview from "./components/TemplatePreview.jsx";
import PrintManager from "./components/PrintManager.jsx";
import { DEFAULT_TEMPLATE } from "./constants/index.js";

export default function App() {
  const [capturedPhotos, setCapturedPhotos] = useState([]);
  const [template, setTemplate] = useState(DEFAULT_TEMPLATE);
  const [activePanel, setActivePanel] = useState("camera");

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
        <div style={{ padding: "20px 20px 16px", borderBottom: "1px solid #1e1e28" }}>
          <div style={{ fontFamily: "DM Serif Display, serif", fontSize: 22, color: "#e8c547", letterSpacing: -0.5 }}>✦ Photo Booth</div>
          <div style={{ fontSize: 11, color: "#555", fontFamily: "DM Mono, monospace", marginTop: 2 }}>EPSON · IPHONE CAM · LIVE PREVIEW</div>
        </div>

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

        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 32, background: "#080810",
          backgroundImage: "radial-gradient(#1a1a2a 1px, transparent 1px)", backgroundSize: "24px 24px" }}>
          <div style={{ boxShadow: "0 24px 80px #000, 0 0 0 1px #2a2a3a", borderRadius: 4 }}>
            <TemplatePreview template={template} photos={capturedPhotos} />
          </div>
        </div>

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
    </div>
  );
}
