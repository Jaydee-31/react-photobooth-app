export default function Tabs({ tabs, active, onChange }) {
  return (
    <div className="pb-tabs flex gap-0.5 bg-[#111] rounded-lg p-0.5 mb-4">
      {tabs.map(t => (
        <button key={t.id} onClick={() => onChange(t.id)}
          className={`flex-1 py-1.5 rounded-md text-[11px] font-mono font-medium tracking-wide border-none cursor-pointer transition-all
            ${active === t.id ? "bg-gold text-black" : "bg-transparent text-[#666]"}`}>
          {t.label}
        </button>
      ))}
    </div>
  );
}
