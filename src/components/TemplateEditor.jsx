import { useState } from "react";
import Slider from "./ui/Slider.jsx";
import ColorPicker from "./ui/ColorPicker.jsx";
import Tabs from "./ui/Tabs.jsx";
import Select from "./ui/Select.jsx";
import { FILTERS, STICKER_OPTIONS } from "../constants/index.js";

export default function TemplateEditor({ template, onChange }) {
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

      {tab === "border" && (
        <div>
          <ColorPicker label="Border Color" value={template.borderColor} onChange={v => set("borderColor", v)} />
          <Slider label="Border Width" value={template.borderWidth} min={0} max={40} unit="px" onChange={v => set("borderWidth", v)} />
          <Slider label="Photo Padding" value={template.photoPadding} min={8} max={80} unit="px" onChange={v => set("photoPadding", v)} />
          <Slider label="Photo Gap" value={template.photoGap} min={0} max={40} unit="px" onChange={v => set("photoGap", v)} />
          <Slider label="Photo Corners" value={template.photoRadius} min={0} max={32} unit="px" onChange={v => set("photoRadius", v)} />
        </div>
      )}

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
