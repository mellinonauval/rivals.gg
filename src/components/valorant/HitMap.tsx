import { artAt } from "@/lib/art";
import { cutout } from "@/lib/valorant";

/** Share of hits by body part, drawn on the practice target. Brighter means more hits. */
export function HitMap({ portrait, head, body, legs }: { portrait: string; head: number; body: number; legs: number }) {
  const all = Math.max(1, head + body + legs);
  const rows = [
    { name: "Head", v: head, top: 8, end: 20 }, { name: "Body", v: body, top: 20, end: 52 }, { name: "Legs", v: legs, top: 52, end: 99 },
  ].map((r) => ({ ...r, pct: (r.v / all) * 100 }));
  const most = Math.max(...rows.map((r) => r.pct));
  const mask = cutout(artAt(portrait, 800), "auto 100%", "46% 50%");
  return (
    // Everything inside is placed in percent, so the height is set here rather than left to a class.
    <div className="relative mt-8" style={{ height: "clamp(380px, 28vw, 540px)" }}>
      <div aria-hidden className="absolute inset-y-0 left-0 w-[58%]" style={mask}>
        <div className="absolute inset-0 bg-white/15" />
        {rows.map((r) => <div key={r.name} className="absolute inset-x-0 bg-cash" style={{ top: `${r.top}%`, height: `${r.end - r.top}%`, opacity: 0.18 + 0.82 * (r.pct / most) }} />)}
      </div>
      <dl>
        {rows.map((r) => (
          <div key={r.name} className="absolute left-[46%] right-0 flex -translate-y-1/2 items-center gap-4" style={{ top: `${r.top === 8 ? 12 : (r.top + r.end) / 2}%` }}>
            <span aria-hidden className="h-0.5 flex-1 bg-white/40" />
            <dt className="text-lg">{r.name}</dt><dd className="d w-28 text-right text-5xl [font-stretch:88%]">{r.pct.toFixed(0)}%</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
