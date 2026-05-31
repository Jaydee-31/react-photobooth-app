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

const NAV_ITEMS = [
	{ id: "template", icon: "🎨", label: "" },
	{ id: "print", icon: "🖨️", label: "" },
];

function Drawer({ activePanel, onClose, template, setTemplate, photos }) {
	const open = activePanel === "template" || activePanel === "print";
	return (
		<div
			style={{ transition: "transform 0.32s cubic-bezier(0.4, 0, 0.2, 1)" }}
			className={`pb-drawer absolute bottom-0 inset-x-0 h-[50vh] bg-panel border-t border-rim z-20 flex flex-col
        ${open ? "translate-y-0" : "translate-y-full"}`}>
			<div className="flex items-center justify-between px-3 py-2 border-b border-edge shrink-0">
				<div className="flex items-center gap-1.5">
					<span className="text-sm">{activePanel === "template" ? "🎨" : "🖨️"}</span>
					<span className="text-[11px] font-mono text-gold font-bold tracking-wider uppercase">{activePanel}</span>
				</div>
				<button onClick={onClose} className="w-5 h-5 rounded-full bg-[#222] border-none text-sub cursor-pointer flex items-center justify-center text-[10px]">
					✕
				</button>
			</div>
			<div className="flex-1 overflow-y-auto p-3">
				{activePanel === "template" && <TemplateEditor template={template} onChange={setTemplate} />}
				{activePanel === "print" && <PrintManager template={template} photos={photos} />}
			</div>
		</div>
	);
}

function BottomNav({ activePanel, onToggle }) {
	return (
		<div className="pb-bottom-nav flex border-t border-edge shrink-0">
			{NAV_ITEMS.map((item) => (
				<button
					key={item.id}
					onClick={() => onToggle(item.id)}
					className={`flex-1 py-2 border-none cursor-pointer text-[10px] font-mono font-bold tracking-wider
            flex flex-col items-center gap-0.5 transition-all border-t-2
            ${activePanel === item.id ? "bg-panel-active text-gold border-t-gold" : "bg-transparent text-muted border-t-transparent"}`}>
					<span className="text-base">{item.icon}</span>
					{item.label}
				</button>
			))}
		</div>
	);
}

export default function App() {
	const [capturedPhotos, setCapturedPhotos] = useState([]);
	const [template, setTemplate] = useState(DEFAULT_TEMPLATE);
	const [activePanel, setActivePanel] = useState(null); // null | "template" | "print"
	const [previewOpen, setPreviewOpen] = useState(false); // mobile only
	const isMobile = useIsMobile();

	const handleCapture = (img) => {
		setCapturedPhotos((prev) => {
			const max = template.photoLayout === "single" ? 1 : template.photos;
			return [...prev, img].slice(-max);
		});
	};

	const togglePanel = (panel) => {
		if (isMobile && !previewOpen) setPreviewOpen(true);
		setActivePanel((prev) => (prev === panel ? null : panel));
	};

	const photoCount = template.photoLayout === "single" ? 1 : template.photos;

	return (
		<div className="pb-app flex h-screen bg-surface text-white font-sans overflow-hidden">
			{/* ── Desktop: Left Preview Panel ── */}
			{!isMobile && (
				<div className="pb-preview-panel w-75 shrink-0 bg-panel border-r border-edge flex flex-col overflow-hidden">
					{/* Header */}
					<div className="pb-preview-header px-3.5 pt-4 pb-3.5 border-b border-edge shrink-0">
						<div className="font-serif text-xl text-gold tracking-tight">✦ Photo Booth</div>
						<div className="text-[10px] text-muted font-mono mt-1 tracking-widest">LIVE PREVIEW</div>
					</div>

					{/* Content + drawer (relative container so drawer positions above nav) */}
					<div className="pb-preview-content flex-1 relative overflow-hidden">
						<div className="h-full overflow-y-auto flex flex-col">
							{/* Preview canvas */}
							<div className="pb-preview-canvas flex-1 flex items-center justify-center p-3" style={{ background: "#080810", backgroundImage: "radial-gradient(#1a1a2a 1px, transparent 1px)", backgroundSize: "20px 20px" }}>
								<div className="w-full rounded-sm" style={{ boxShadow: "0 8px 40px #000, 0 0 0 1px #2a2a3a" }}>
									<TemplatePreview template={template} photos={capturedPhotos} />
								</div>
							</div>
							{/* Status */}
							<div className="pb-photo-status p-3 border-t border-edge shrink-0">
								<div className="flex items-center justify-between mb-2">
									<span className="text-[10px] text-muted font-mono tracking-widest">PHOTOS</span>
									<span className="text-[10px] text-gold font-mono">
										{capturedPhotos.length} / {photoCount}
									</span>
								</div>
								<div className="flex gap-1 mb-2.5">
									{Array.from({ length: photoCount }).map((_, i) => (
										<div key={i} className={`flex-1 h-0.75 rounded-full transition-colors duration-300 ${capturedPhotos[i] ? "bg-gold" : "bg-dim"}`} />
									))}
								</div>
								<button onClick={() => setCapturedPhotos([])} disabled={capturedPhotos.length === 0} className="w-full py-2 border border-dim rounded-lg text-[11px] font-mono bg-transparent cursor-pointer text-sub disabled:text-dim disabled:cursor-default">
									CLEAR ({capturedPhotos.length})
								</button>
							</div>
						</div>

						{/* 25vh drawer — absolute, sits above the bottom nav */}
						<Drawer activePanel={activePanel} onClose={() => setActivePanel(null)} template={template} setTemplate={setTemplate} photos={capturedPhotos} />
					</div>

					{/* Bottom nav — outside the relative container, always visible */}
					<BottomNav activePanel={activePanel} onToggle={togglePanel} />
				</div>
			)}

			{/* ── Camera ── */}
			<div className="pb-camera-column flex-1 flex flex-col overflow-hidden">
				<div className="pb-camera-area flex-1 relative overflow-hidden">
					<CameraView onCapture={handleCapture} capturedPhotos={capturedPhotos} template={template} onPreview={isMobile ? () => setPreviewOpen(true) : null} />
				</div>
			</div>

			{/* ── Mobile: Full Screen Preview (fixed) ── */}
			{isMobile && (
				<div
					style={{ transition: "transform 0.38s cubic-bezier(0.4, 0, 0.2, 1)" }}
					className={`pb-mobile-preview fixed inset-0 bg-panel z-50 flex flex-col overflow-hidden
            ${previewOpen ? "translate-y-0" : "translate-y-full"}`}>
					{/* Header */}
					<div className="pb-mobile-preview-header flex items-center justify-between px-4 pt-12 pb-3 border-b border-edge shrink-0">
						<div className="flex items-center gap-2">
							<span className="text-base">🖼️</span>
							<span className="text-[13px] font-mono text-gold font-bold tracking-wider">PREVIEW</span>
						</div>
						<button
							onClick={() => {
								setPreviewOpen(false);
								setActivePanel(null);
							}}
							className="w-7 h-7 rounded-full bg-[#222] border-none text-sub cursor-pointer flex items-center justify-center text-sm">
							✕
						</button>
					</div>

					{/* Content + drawer (relative container so drawer positions above nav) */}
					<div className="pb-mobile-preview-content flex-1 relative overflow-hidden">
						<div className="h-full overflow-y-auto flex flex-col">
							{/* Preview canvas */}
							<div className="pb-mobile-preview-canvas flex-1 flex items-center justify-center p-3" style={{ background: "#080810", backgroundImage: "radial-gradient(#1a1a2a 1px, transparent 1px)", backgroundSize: "20px 20px" }}>
								<div className="w-full rounded-sm" style={{ boxShadow: "0 8px 40px #000, 0 0 0 1px #2a2a3a" }}>
									<TemplatePreview template={template} photos={capturedPhotos} />
								</div>
							</div>
							{/* Status */}
							<div className="pb-photo-status p-3 border-t border-edge shrink-0">
								<div className="flex items-center justify-between mb-2">
									<span className="text-[10px] text-muted font-mono tracking-widest">PHOTOS</span>
									<span className="text-[10px] text-gold font-mono">
										{capturedPhotos.length} / {photoCount}
									</span>
								</div>
								<div className="flex gap-1 mb-2.5">
									{Array.from({ length: photoCount }).map((_, i) => (
										<div key={i} className={`flex-1 h-0.75 rounded-full transition-colors duration-300 ${capturedPhotos[i] ? "bg-gold" : "bg-dim"}`} />
									))}
								</div>
								<button onClick={() => setCapturedPhotos([])} disabled={capturedPhotos.length === 0} className="w-full py-2 border border-dim rounded-lg text-[11px] font-mono bg-transparent cursor-pointer text-sub disabled:text-dim disabled:cursor-default">
									CLEAR ({capturedPhotos.length})
								</button>
							</div>
						</div>

						{/* 25vh drawer — absolute, sits above the bottom nav */}
						<Drawer activePanel={activePanel} onClose={() => setActivePanel(null)} template={template} setTemplate={setTemplate} photos={capturedPhotos} />
					</div>

					{/* Bottom nav — outside the relative container, always visible */}
					<BottomNav activePanel={activePanel} onToggle={togglePanel} />
				</div>
			)}
		</div>
	);
}
