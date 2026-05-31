export default function Tabs({ tabs, active, onChange }) {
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
