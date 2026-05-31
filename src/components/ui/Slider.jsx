export default function Slider({ label, value, min, max, step = 1, onChange, unit = "" }) {
  return (
    <div className="pb-slider mb-3">
      <div className="flex justify-between mb-1">
        <span className="text-[11px] text-[#aaa] font-mono uppercase tracking-wider">{label}</span>
        <span className="text-[11px] text-gold font-mono">{value}{unit}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full cursor-pointer accent-gold" />
    </div>
  );
}
