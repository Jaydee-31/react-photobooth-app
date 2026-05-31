export default function Select({ label, value, options, onChange }) {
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
