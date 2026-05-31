export default function PhotoStatus({ count, total, onClear, className = "" }) {
  return (
    <div className={`pb-photo-status ${className}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] text-muted font-mono tracking-widest">PHOTOS</span>
        <span className="text-[10px] text-gold font-mono">{count} / {total}</span>
      </div>
      <div className="flex gap-1 mb-2.5">
        {Array.from({ length: total }).map((_, i) => (
          <div key={i} className={`flex-1 h-0.75 rounded-full transition-colors duration-300 ${i < count ? "bg-gold" : "bg-dim"}`} />
        ))}
      </div>
      <button
        onClick={onClear}
        disabled={count === 0}
        className="w-full py-2 border border-dim rounded-lg text-[11px] font-mono bg-transparent cursor-pointer text-sub disabled:text-dim disabled:cursor-default">
        CLEAR ({count})
      </button>
    </div>
  );
}
