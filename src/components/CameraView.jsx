import { useState, useRef, useEffect } from "react";
import { FILTERS } from "../constants/index.js";

export default function CameraView({ onCapture, capturedPhotos, template, onPreview }) {
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [countdown, setCountdown] = useState(null);
  const [isShooting, setIsShooting] = useState(false);
  const [flashActive, setFlashActive] = useState(false);
  const [devices, setDevices] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState("");
  const [mode, setMode] = useState("auto");
  const [cameraError, setCameraError] = useState(null);

  useEffect(() => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera not supported on this browser.");
      return;
    }
    startCamera(null);
  }, []);

  useEffect(() => {
    if (!selectedDevice) return;
    startCamera(selectedDevice);
  }, [selectedDevice]);

  async function startCamera(deviceId) {
    try {
      if (stream) stream.getTracks().forEach(t => t.stop());
      const videoConstraints = deviceId
        ? { deviceId: { exact: deviceId }, width: { ideal: 1920 }, height: { ideal: 1080 } }
        : { width: { ideal: 1920 }, height: { ideal: 1080 } };

      const s = await navigator.mediaDevices.getUserMedia({ video: videoConstraints, audio: false });
      setStream(s);
      setCameraError(null);
      if (videoRef.current) videoRef.current.srcObject = s;

      const devs = await navigator.mediaDevices.enumerateDevices();
      setDevices(devs.filter(d => d.kind === "videoinput"));
    } catch (err) {
      console.warn("Camera error:", err);
      setCameraError(
        err.name === "NotAllowedError"
          ? "Camera access denied. Please allow camera permission and refresh."
          : `Camera unavailable: ${err.message}`
      );
    }
  }

  function captureFrame() {
    const video = videoRef.current;
    if (!video) return null;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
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

  const photoLabel = template.photoLayout === "single" ? 1 : template.photos;
  const plural = photoLabel > 1 && template.photoLayout !== "single" ? "S" : "";

  return (
    <div className="pb-camera-view relative w-full h-full bg-black overflow-hidden">

      {cameraError ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 gap-4">
          <div className="text-5xl">📷</div>
          <div className="text-[13px] text-sub font-mono text-center leading-7">{cameraError}</div>
          <button onClick={() => startCamera(null)}
            className="px-7 py-3 rounded-xl bg-gold text-black font-mono font-bold text-[13px] border-none cursor-pointer">
            RETRY
          </button>
        </div>
      ) : (
        <video ref={videoRef} autoPlay playsInline muted
          className="absolute inset-0 w-full h-full object-cover"
          style={{ filter: template.filter !== "none" ? FILTERS[template.filter] : "none" }} />
      )}

      {/* Rule of thirds grid */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.12] pointer-events-none" viewBox="0 0 3 3">
        <line x1="1" y1="0" x2="1" y2="3" stroke="#fff" strokeWidth="0.02" />
        <line x1="2" y1="0" x2="2" y2="3" stroke="#fff" strokeWidth="0.02" />
        <line x1="0" y1="1" x2="3" y2="1" stroke="#fff" strokeWidth="0.02" />
        <line x1="0" y1="2" x2="3" y2="2" stroke="#fff" strokeWidth="0.02" />
      </svg>

      {/* Top controls */}
      <div className="absolute top-0 inset-x-0 px-4 pt-3.5 pb-8 bg-linear-to-b from-black/70 to-transparent flex gap-2.5 items-center">
        <select value={selectedDevice} onChange={e => setSelectedDevice(e.target.value)}
          className="flex-1 bg-black/45 border border-white/15 rounded-lg px-3 py-2 text-white text-xs font-mono">
          {devices.length === 0
            ? <option value="">Waiting for camera…</option>
            : devices.map(d => <option key={d.deviceId} value={d.deviceId}>{d.label || `Camera ${d.deviceId.slice(0, 8)}`}</option>)
          }
        </select>
        <div className="flex gap-1.5">
          {["auto", "single", "burst"].map(m => (
            <button key={m} onClick={() => setMode(m)}
              className={`px-2.5 py-1.5 rounded-md border text-[10px] font-mono font-bold tracking-wider uppercase cursor-pointer transition-colors
                ${mode === m ? "border-gold bg-gold text-black" : "border-white/20 bg-black/40 text-white/70"}`}>
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Bottom controls */}
      <div className="absolute bottom-0 inset-x-0 px-4 pt-10 pb-5 bg-linear-to-t from-black/80 to-transparent">
        {capturedPhotos.length > 0 && (
          <div className="flex gap-2 mb-3.5 justify-center flex-wrap">
            {capturedPhotos.map((img, i) => (
              <img key={i} src={img.src} alt={`photo ${i + 1}`}
                className="w-14 h-11 object-cover rounded-md border-2 border-white/25 shadow-[0_2px_8px_rgba(0,0,0,0.6)]" />
            ))}
          </div>
        )}
        <div className="flex gap-2.5">
          <button onClick={shootSequence} disabled={isShooting || !stream}
            className={`flex-1 py-4.5 rounded-2xl border-none text-base font-extrabold tracking-wider font-sans transition-all
              ${isShooting
                ? "bg-[rgba(40,40,40,0.85)] text-[#666] cursor-default"
                : "bg-linear-to-br from-gold to-gold-bright text-black cursor-pointer shadow-[0_4px_24px_rgba(232,197,71,0.45)]"}`}>
            {isShooting ? "SHOOTING…" : `📸 TAKE ${photoLabel} PHOTO${plural}`}
          </button>
          {onPreview && (
            <button onClick={onPreview}
              className="px-4 border border-white/15 rounded-2xl bg-black/45 backdrop-blur-sm text-[#ccc] font-mono font-bold text-[11px] tracking-wider cursor-pointer flex flex-col items-center justify-center gap-1">
              <span className="text-xl">🖼️</span>
              PREVIEW
            </button>
          )}
        </div>
      </div>

      {/* Countdown */}
      {countdown !== null && (
        <div className={`absolute inset-0 flex items-center justify-center ${countdown === "📸" ? "bg-white/15" : "bg-black/35"}`}>
          <div className={`font-serif text-white ${countdown === "📸" ? "text-[80px]" : "text-[120px]"}`}
            style={{ textShadow: "0 0 40px #e8c547", animation: "pulse 0.3s ease" }}>
            {countdown}
          </div>
        </div>
      )}

      {/* Flash */}
      {flashActive && <div className="absolute inset-0 bg-white opacity-90" />}
    </div>
  );
}
