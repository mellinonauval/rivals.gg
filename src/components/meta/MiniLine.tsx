/** A small labelled line. Values sit on the points, so it needs no axis. */
export function MiniLine({ values, labels, min, max, color, suffix = "%", area = false, className = "h-40" }: {
  values: number[]; labels: string[]; min: number; max: number; color: string; suffix?: string; area?: boolean; className?: string;
}) {
  const x = (i: number) => ((i + 0.5) / values.length) * 100;
  const y = (v: number) => 100 - ((v - min) / (max - min)) * 100;
  const pts = values.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  return (
    <div>
      <div className={`relative mb-2 mt-12 border-b border-current ${className}`}>
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
          {area && <polygon points={`${x(0)},100 ${pts} ${x(values.length - 1)},100`} fill={color} opacity={0.22} />}
          <polyline points={pts} fill="none" stroke={color} strokeWidth={4} vectorEffect="non-scaling-stroke" />
        </svg>
        {values.map((v, i) => (
          <span key={i} className="absolute" style={{ left: `${x(i)}%`, top: `${y(v)}%` }}>
            <span className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: color }} />
            <span className="d absolute bottom-3 -translate-x-1/2 text-lg [font-stretch:80%]">{v}{suffix}</span>
          </span>
        ))}
      </div>
      <div className="grid text-center text-sm opacity-75" style={{ gridTemplateColumns: `repeat(${values.length},1fr)` }}>
        {labels.map((l) => <span key={l}>{l}</span>)}
      </div>
    </div>
  );
}
