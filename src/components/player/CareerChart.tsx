import { num, type CareerSeason } from "@/lib/finals";

/** Rank per season on a log scale: the climb from 1,000th to 100th looks as big as 100th to 10th. */
const y = (rank: number) => (Math.log10(rank) / 4) * 100;
const LINES = [1, 10, 100, 500, 1000, 10000];

export function CareerChart({ career }: { career: CareerSeason[] }) {
  const x = (i: number) => ((i + 0.5) / career.length) * 100;
  const best = Math.min(...career.flatMap((c) => (c.entry ? [c.entry.rank] : [])));

  return (
    // rtl makes a narrow screen open on the latest season instead of the first
    <div dir="rtl" className="flex-1 overflow-x-auto pb-2">
      <div dir="ltr" className="flex h-full min-w-[40rem] flex-col pl-16 pr-2">
        <div className="relative mb-8 mt-10 min-h-[23.75rem] flex-1">
          {LINES.map((r) => (
            <div key={r} className={`absolute inset-x-0 border-t ${r === 500 ? "border-t-2 border-studio" : "border-ink-soft"}`} style={{ top: `${y(r)}%` }}>
              <span className={`absolute right-full -translate-y-1/2 pr-3 text-sm ${r === 500 ? "font-semibold text-white" : "text-haze"}`}>
                {r === 500 ? "Ruby" : num(r)}
              </span>
            </div>
          ))}
          <svg data-draw aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
            {career.slice(1).map((c, i) => {
              const prev = career[i].entry;
              return prev && c.entry ? (
                <line key={c.season} x1={x(i)} y1={y(prev.rank)} x2={x(i + 1)} y2={y(c.entry.rank)} stroke="#FFC700" strokeWidth={6} vectorEffect="non-scaling-stroke" />
              ) : null;
            })}
          </svg>
          {career.map((c, i) => c.entry && (
            <div key={c.season} className="absolute" style={{ left: `${x(i)}%`, top: `${y(c.entry.rank)}%` }}>
              <span data-pop className={`absolute rounded-full bg-cash ${c.entry.rank === best ? "-left-4 -top-4 size-8 ring-[6px] ring-cash/30" : "-left-2 -top-2 size-4"}`} />
              <span className={`d absolute -translate-x-1/2 bg-ink px-1 text-2xl [font-stretch:90%] ${c.entry.rank > 3000 ? "bottom-5" : "top-6"}`}>{num(c.entry.rank)}</span>
            </div>
          ))}
        </div>
        <div className="grid text-center text-sm text-haze" style={{ gridTemplateColumns: `repeat(${career.length}, 1fr)` }}>
          {career.map((c) => <span key={c.season} className={c.entry ? "text-white" : ""}>S{c.season}</span>)}
        </div>
      </div>
    </div>
  );
}
