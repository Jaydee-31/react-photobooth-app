import { useState, useEffect } from "react";
import CameraView from "./components/CameraView.jsx";
import TemplateEditor from "./components/TemplateEditor.jsx";
import TemplatePreview from "./components/TemplatePreview.jsx";
import PrintManager from "./components/PrintManager.jsx";
import { DEFAULT_TEMPLATE } from "./constants/index.js";

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);
  return isMobile;
}

const PANEL_META = {
  preview:  { icon: "🖼️", label: "PREVIEW" },
  template: { icon: "🎨", label: "TEMPLATE" },
  print:    { icon: "🖨️", label: "PRINT" },
};

// Slide-over panel shared between desktop (overlays left panel) and mobile (overlays camera)
function SlidePanel({ open, onClose, title, icon, children, tall = false }) {
  return (
    <div
      className={`absolute inset-x-0 bottom-0 bg-panel flex flex-col overflow-hidden rounded-t-[20px] border border-rim border-b-0 z-20
        ${tall ? "h-[88%]" : "h-[80%]"}
        ${open ? "translate-y-0" : "translate-y-[105%]"}`}
      style={{ transition: "transform 0.38s cubic-bezier(0.4, 0, 0.2, 1)" }}
    >
      <div className="flex justify-center pt-2.5 shrink-0">
        <div className="w-9 h-1 rounded-full bg-dim" />
      </div>
      <div className="flex items-center justify-between px-4 pt-2 pb-3 border-b border-edge shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-base">{icon}</span>
          <span className="text-[13px] font-mono text-gold font-bold tracking-wider">{title}</span>
        </div>
        <button onClick={onClose}
          className="w-7 h-7 rounded-full bg-[#222] border-none text-sub cursor-pointer flex items-center justify-center text-sm">
          ✕
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        {children}
      </div>
    </div>
  );
}

export default function App() {
  const [capturedPhotos, setCapturedPhotos] = useState([]);
  const [template, setTemplate] = useState(DEFAULT_TEMPLATE);
  const [activePanel, setActivePanel] = useState(null);
  const isMobile = useIsMobile();

  const handleCapture = (img) => {
    setCapturedPhotos(prev => {
      const max = template.photoLayout === "single" ? 1 : template.photos;
      return [...prev, img].slice(-max);
    });
  };

  const togglePanel = (panel) => setActivePanel(prev => prev === panel ? null : panel);
  const photoCount = template.photoLayout === "single" ? 1 : template.photos;

  // On desktop: template/print slide over the left panel
  // On mobile:  preview/template/print slide over the camera
  const desktopPanelOpen = !isMobile && (activePanel === "template" || activePanel === "print");
  const mobilePanelOpen  = isMobile && activePanel !== null;

  const meta = PANEL_META[activePanel] ?? {};

  return (
    <div className="flex h-screen bg-surface text-white font-sans overflow-hidden">

      {/* ── Desktop Left Panel ── */}
      {!isMobile && (
        <div className="w-55 shrink-0 bg-panel border-r border-edge flex flex-col overflow-hidden relative">

          <div className="px-3.5 pt-4 pb-3.5 border-b border-edge shrink-0">
            <div className="font-serif text-xl text-gold tracking-tight">✦ Photo Booth</div>
            <div className="text-[10px] text-muted font-mono mt-1 tracking-widest">LIVE PREVIEW</div>
          </div>

          <div className="flex-1 flex items-center justify-center p-3 overflow-hidden"
            style={{ background: "#080810", backgroundImage: "radial-gradient(#1a1a2a 1px, transparent 1px)", backgroundSize: "20px 20px" }}>
            <div className="w-full rounded-sm" style={{ boxShadow: "0 8px 40px #000, 0 0 0 1px #2a2a3a" }}>
              <TemplatePreview template={template} photos={capturedPhotos} />
            </div>
          </div>

          <div className="p-3 border-t border-edge shrink-0">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] text-muted font-mono tracking-widest">PHOTOS</span>
              <span className="text-[10px] text-gold font-mono">{capturedPhotos.length} / {photoCount}</span>
            </div>
            <div className="flex gap-1 mb-3">
              {Array.from({ length: photoCount }).map((_, i) => (
                <div key={i} className={`flex-1 h-0.75 rounded-full transition-colors duration-300 ${capturedPhotos[i] ? "bg-gold" : "bg-dim"}`} />
              ))}
            </div>

            <div className="flex gap-2 mb-2">
              {[
                { id: "template", icon: "🎨", label: "TEMPLATE" },
                { id: "print",    icon: "🖨️", label: "PRINT" },
              ].map(item => (
                <button key={item.id} onClick={() => togglePanel(item.id)}
                  className={`flex-1 py-2 rounded-lg border text-[10px] font-mono font-bold tracking-wider flex flex-col items-center gap-1 cursor-pointer transition-all
                    ${activePanel === item.id ? "border-gold bg-panel-active text-gold" : "border-dim text-muted bg-transparent"}`}>
                  <span className="text-sm">{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </div>

            <button onClick={() => setCapturedPhotos([])} disabled={capturedPhotos.length === 0}
              className="w-full py-2 border border-dim rounded-lg text-[11px] font-mono bg-transparent cursor-pointer
                text-sub disabled:text-dim disabled:cursor-default">
              CLEAR ({capturedPhotos.length})
            </button>
          </div>

          {/* Slide-over: overlays the left panel only */}
          <SlidePanel
            open={desktopPanelOpen}
            onClose={() => setActivePanel(null)}
            icon={meta.icon}
            title={meta.label}
          >
            {activePanel === "template" && <TemplateEditor template={template} onChange={setTemplate} />}
            {activePanel === "print"    && <PrintManager template={template} photos={capturedPhotos} />}
          </SlidePanel>
        </div>
      )}

      {/* ── Camera (+ mobile sheet) ── */}
      <div className="flex-1 relative overflow-hidden">
        <CameraView
          onCapture={handleCapture}
          capturedPhotos={capturedPhotos}
          template={template}
          onPreview={isMobile ? () => setActivePanel("preview") : null}
        />

        {/* Mobile: backdrop */}
        {isMobile && (
          <div onClick={() => setActivePanel(null)}
            className={`absolute inset-0 bg-black/55 z-15 transition-opacity duration-300 cursor-pointer
              ${mobilePanelOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`} />
        )}

        {/* Mobile slide-up sheet */}
        {isMobile && (
          <SlidePanel
            open={mobilePanelOpen}
            onClose={() => setActivePanel(null)}
            icon={meta.icon}
            title={
              activePanel !== "preview" ? (
                <span className="flex items-center gap-2">
                  <button onClick={() => setActivePanel("preview")}
                    className="w-6 h-6 rounded-full bg-[#222] border-none text-sub cursor-pointer flex items-center justify-center text-xs">
                    ←
                  </button>
                  {meta.label}
                </span>
              ) : meta.label
            }
            tall={activePanel === "preview"}
          >
            {activePanel === "preview" && (
              <div className="flex flex-col items-center gap-4">
                <div className="flex items-center justify-between w-full">
                  <span className="text-[10px] text-muted font-mono tracking-widest">PHOTOS</span>
                  <span className="text-[10px] text-gold font-mono">{capturedPhotos.length} / {photoCount}</span>
                </div>
                <div className="flex gap-1 w-full">
                  {Array.from({ length: photoCount }).map((_, i) => (
                    <div key={i} className={`flex-1 h-0.75 rounded-full transition-colors duration-300 ${capturedPhotos[i] ? "bg-gold" : "bg-dim"}`} />
                  ))}
                </div>
                <div className="w-[65%] rounded-sm" style={{ boxShadow: "0 8px 40px #000, 0 0 0 1px #2a2a3a" }}>
                  <TemplatePreview template={template} photos={capturedPhotos} />
                </div>
                <div className="flex gap-3 w-full mt-2">
                  {[
                    { id: "template", icon: "🎨", label: "TEMPLATE" },
                    { id: "print",    icon: "🖨️", label: "PRINT" },
                  ].map(item => (
                    <button key={item.id} onClick={() => setActivePanel(item.id)}
                      className="flex-1 py-3 border border-dim rounded-xl text-[11px] font-mono font-bold tracking-wider
                        flex flex-col items-center gap-1.5 cursor-pointer bg-transparent text-muted
                        hover:border-gold hover:text-gold transition-all">
                      <span className="text-xl">{item.icon}</span>
                      {item.label}
                    </button>
                  ))}
                </div>
                <button onClick={() => { setCapturedPhotos([]); setActivePanel(null); }}
                  disabled={capturedPhotos.length === 0}
                  className="w-full py-2.5 border border-dim rounded-lg text-[11px] font-mono bg-transparent
                    text-sub disabled:text-dim disabled:cursor-default cursor-pointer">
                  CLEAR ({capturedPhotos.length})
                </button>
              </div>
            )}
            {activePanel === "template" && <TemplateEditor template={template} onChange={setTemplate} />}
            {activePanel === "print"    && <PrintManager template={template} photos={capturedPhotos} />}
          </SlidePanel>
        )}
      </div>
    </div>
  );
}
