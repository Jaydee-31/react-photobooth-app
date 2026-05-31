import { useState, useRef, useEffect } from "react";
import { FILTERS } from "../constants/index.js";

export default function CameraView({ onCapture, capturedPhotos, template }) {
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [countdown, setCountdown] = useState(null);
  const [isShooting, setIsShooting] = useState(false);
  const [flashActive, setFlashActive] = useState(false);
  const [devices, setDevices] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState("");
  const [mode, setMode] = useState("auto");

  useEffect(() => {
    if (!navigator.mediaDevices) return;
    navigator.mediaDevices.enumerateDevices()
      .then(devs => {
        const cams = devs.filter(d => d.kind === "videoinput");
        setDevices(cams);
        if (cams.length > 0) setSelectedDevice(cams[0].deviceId);
      })
      .catch(err => console.warn("enumerateDevices error:", err));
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

      <div style={{ position: "relative", flex: 1, background: "#000", borderRadius: 12, overflow: "hidden", minHeight: 320 }}>
        <video ref={videoRef} autoPlay playsInline muted
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block",
            filter: template.filter !== "none" ? FILTERS[template.filter] : "none" }} />
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.15, pointerEvents: "none" }} viewBox="0 0 3 3">
          <line x1="1" y1="0" x2="1" y2="3" stroke="#fff" strokeWidth="0.02" />
          <line x1="2" y1="0" x2="2" y2="3" stroke="#fff" strokeWidth="0.02" />
          <line x1="0" y1="1" x2="3" y2="1" stroke="#fff" strokeWidth="0.02" />
          <line x1="0" y1="2" x2="3" y2="2" stroke="#fff" strokeWidth="0.02" />
        </svg>
        {countdown !== null && (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
            background: countdown === "📸" ? "#ffffff22" : "#00000044" }}>
            <div style={{ fontSize: countdown === "📸" ? 80 : 120, fontFamily: "DM Serif Display, serif", color: "#fff",
              textShadow: "0 0 40px #e8c547", animation: "pulse 0.3s ease" }}>{countdown}</div>
          </div>
        )}
        {flashActive && <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: 0.85 }} />}
      </div>

      <button onClick={shootSequence} disabled={isShooting || !stream}
        style={{ padding: "18px 0", border: "none", borderRadius: 12, cursor: isShooting ? "default" : "pointer",
          background: isShooting ? "#333" : "linear-gradient(135deg, #e8c547, #f4a500)",
          color: isShooting ? "#666" : "#111", fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: 16, letterSpacing: 1,
          transition: "all 0.3s", boxShadow: isShooting ? "none" : "0 4px 20px #e8c54740" }}>
        {isShooting ? "SHOOTING…" : `📸 TAKE ${template.photoLayout === "single" ? 1 : template.photos} PHOTO${template.photos > 1 && template.photoLayout !== "single" ? "S" : ""}`}
      </button>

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
