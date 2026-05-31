export default function ColorPicker({ label, value, onChange }) {
  return (
    <div className="pb-color-picker flex items-center justify-between mb-2.5">
      <span className="text-[11px] text-[#aaa] font-mono uppercase tracking-wider">{label}</span>
      <input type="color" value={value.slice(0, 7)} onChange={e => onChange(e.target.value)}
        className="w-9 h-7 rounded-md cursor-pointer bg-transparent p-0.5 border-2 border-dim" />
    </div>
  );
}
