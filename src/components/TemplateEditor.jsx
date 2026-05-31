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
  const addSticker = (emoji) => set("stickers", [...(template.stickers || []), { emoji, x: 0.5, y: 0.5, size: 48, id: Date.now() }]);
  const removeSticker = (id) => set("stickers", template.stickers.filter(s => s.id !== id));

  const TABS = [
    { id: "bg",       label: "BG" },
    { id: "border",   label: "FRAME" },
    { id: "layout",   label: "LAYOUT" },
    { id: "text",     label: "TEXT" },
    { id: "fx",       label: "FX" },
    { id: "stickers", label: "🎉" },
  ];

  return (
    <div className="pb-template-editor font-mono">
      <Tabs tabs={TABS} active={tab} onChange={setTab} />

      {tab === "bg" && (
        <div>
          <Select label="Background Type" value={template.bgType}
            options={[{ value: "solid", label: "Solid Color" }, { value: "gradient", label: "Gradient" }]}
            onChange={v => set("bgType", v)} />
          {template.bgType === "solid" && <ColorPicker label="Color" value={template.bgColor} onChange={v => set("bgColor", v)} />}
          {template.bgType === "gradient" && (<>
            <ColorPicker label="From" value={template.bgGradient.from} onChange={v => setNested("bgGradient", "from", v)} />
            <ColorPicker label="To"   value={template.bgGradient.to}   onChange={v => setNested("bgGradient", "to", v)} />
            <Slider label="Angle" value={template.bgGradient.angle} min={0} max={360} unit="°" onChange={v => setNested("bgGradient", "angle", v)} />
          </>)}
          <Select label="Pattern Overlay" value={template.bgPattern}
            options={[{ value: "none", label: "None" }, { value: "dots", label: "Dots" }, { value: "grid", label: "Grid" }, { value: "lines", label: "Diagonal Lines" }]}
            onChange={v => set("bgPattern", v)} />
        </div>
      )}

      {tab === "border" && (
        <div>
          <ColorPicker label="Border Color"  value={template.borderColor}  onChange={v => set("borderColor", v)} />
          <Slider label="Border Width"  value={template.borderWidth}  min={0}  max={40} unit="px" onChange={v => set("borderWidth", v)} />
          <Slider label="Photo Padding" value={template.photoPadding} min={8}  max={80} unit="px" onChange={v => set("photoPadding", v)} />
          <Slider label="Photo Gap"     value={template.photoGap}     min={0}  max={40} unit="px" onChange={v => set("photoGap", v)} />
          <Slider label="Photo Corners" value={template.photoRadius}  min={0}  max={32} unit="px" onChange={v => set("photoRadius", v)} />
        </div>
      )}

      {tab === "layout" && (
        <div>
          <div className="mb-3">
            <div className="text-[11px] text-[#aaa] uppercase tracking-wider mb-2">Layout</div>
            <div className="flex gap-2">
              {[{ v: "strip", label: "Strip", icon: "▬▬▬" }, { v: "grid", label: "Grid", icon: "⊞" }, { v: "single", label: "Single", icon: "▬" }].map(opt => (
                <button key={opt.v} onClick={() => set("photoLayout", opt.v)}
                  className={`flex-1 py-3 px-1 rounded-lg border-2 cursor-pointer text-[10px] flex flex-col items-center gap-1 transition-all
                    ${template.photoLayout === opt.v ? "border-gold bg-gold/10 text-gold" : "border-dim text-muted bg-transparent"}`}>
                  <span className="text-lg">{opt.icon}</span>
                  {opt.label}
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
          <Toggle label="Show Logo" value={template.showLogo} onChange={v => set("showLogo", v)} />
          {template.showLogo && (<>
            <div className="mb-3">
              <div className="text-[11px] text-[#aaa] uppercase tracking-wider mb-1.5">Logo Text</div>
              <input value={template.logoText} onChange={e => set("logoText", e.target.value)}
                className="w-full bg-[#1a1a1a] border border-dim rounded-md px-2.5 py-2 text-white text-xs font-mono" />
            </div>
            <Select label="Position" value={template.logoPosition}
              options={[{ value: "bottom", label: "Bottom" }, { value: "top", label: "Top" }]}
              onChange={v => set("logoPosition", v)} />
            <ColorPicker label="Logo Color" value={template.logoColor} onChange={v => set("logoColor", v)} />
            <Slider label="Logo Size" value={template.logoSize} min={16} max={72} unit="px" onChange={v => set("logoSize", v)} />
            <Toggle label="Show Date" value={template.showDate} onChange={v => set("showDate", v)} />
          </>)}
        </div>
      )}

      {tab === "fx" && (
        <div>
          <div className="mb-4">
            <div className="text-[11px] text-[#aaa] uppercase tracking-wider mb-2">Photo Filter</div>
            <div className="flex flex-wrap gap-1.5">
              {Object.keys(FILTERS).map(f => (
                <button key={f} onClick={() => set("filter", f)}
                  className={`px-3 py-1.5 rounded-full border-2 text-[10px] font-mono font-bold uppercase cursor-pointer transition-all
                    ${template.filter === f ? "border-gold bg-gold/10 text-gold" : "border-dim text-muted bg-transparent"}`}>
                  {f}
                </button>
              ))}
            </div>
          </div>
          <ColorPicker label="Overlay Color" value={template.overlayColor} onChange={v => set("overlayColor", v)} />
          <Slider label="Overlay Opacity" value={Math.round(template.overlayOpacity * 100)} min={0} max={80} unit="%" onChange={v => set("overlayOpacity", v / 100)} />
        </div>
      )}

      {tab === "stickers" && (
        <div>
          <div className="text-[11px] text-[#aaa] uppercase tracking-wider mb-2">Add Sticker</div>
          <div className="flex flex-wrap gap-2 mb-4">
            {STICKER_OPTIONS.map(s => (
              <button key={s} onClick={() => addSticker(s)}
                className="w-10 h-10 text-2xl border-2 border-dim rounded-lg bg-[#1a1a1a] cursor-pointer hover:border-gold transition-colors">
                {s}
              </button>
            ))}
          </div>
          {template.stickers?.length > 0 && (
            <div>
              <div className="text-[11px] text-[#aaa] uppercase tracking-wider mb-2">Active Stickers</div>
              {template.stickers.map(s => (
                <div key={s.id} className="flex items-center gap-2 mb-2 bg-[#1a1a1a] rounded-lg p-2.5">
                  <span className="text-xl">{s.emoji}</span>
                  <div className="flex-1">
                    <Slider label="X"    value={Math.round(s.x * 100)} min={5}  max={95}  unit="%" onChange={v => set("stickers", template.stickers.map(st => st.id === s.id ? { ...st, x: v / 100 } : st))} />
                    <Slider label="Y"    value={Math.round(s.y * 100)} min={5}  max={95}  unit="%" onChange={v => set("stickers", template.stickers.map(st => st.id === s.id ? { ...st, y: v / 100 } : st))} />
                    <Slider label="Size" value={s.size}                min={16} max={120}        onChange={v => set("stickers", template.stickers.map(st => st.id === s.id ? { ...st, size: v } : st))} />
                  </div>
                  <button onClick={() => removeSticker(s.id)}
                    className="bg-red-500 border-none rounded-md text-white cursor-pointer px-2 py-1 text-xs">✕</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Toggle({ label, value, onChange }) {
  return (
    <div className="flex justify-between items-center mb-3">
      <span className="text-[11px] text-[#aaa] uppercase tracking-wider">{label}</span>
      <button onClick={() => onChange(!value)}
        className="relative w-11 h-6 rounded-full border-none cursor-pointer transition-colors duration-200"
        style={{ background: value ? "#e8c547" : "#333" }}>
        <span className={`absolute top-0.75 h-4.5 w-4.5 bg-white rounded-full transition-all duration-200 ${value ? "left-5.5" : "left-0.5"}`} />
      </button>
    </div>
  );
}
