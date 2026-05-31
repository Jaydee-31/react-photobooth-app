export default function ColorPicker({ label, value, onChange }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
      <span style={{ fontSize: 11, color: "#aaa", fontFamily: "DM Mono, monospace", textTransform: "uppercase", letterSpacing: 1 }}>{label}</span>
      <input type="color" value={value.slice(0, 7)} onChange={e => onChange(e.target.value)}
        style={{ width: 36, height: 28, border: "2px solid #333", borderRadius: 6, cursor: "pointer", background: "none", padding: 2 }} />
    </div>
  );
}
