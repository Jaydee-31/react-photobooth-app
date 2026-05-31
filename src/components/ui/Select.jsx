export default function Select({ label, value, options, onChange }) {
  return (
    <div className="pb-select mb-3">
      <div className="text-[11px] text-[#aaa] font-mono uppercase tracking-wider mb-1.5">{label}</div>
      <select value={value} onChange={e => onChange(e.target.value)}
        className="w-full bg-[#1a1a1a] border border-dim rounded-md px-2.5 py-1.5 text-white text-xs font-mono cursor-pointer">
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}
