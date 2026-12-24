import type { Metadata } from "next";
import { MetaHeader } from "@/components/meta/MetaHeader";
import { CLASS_COLOR, CLASS_NAME, COMBOS, GADGETS, GADGET_USE } from "@/lib/meta";

export const metadata: Metadata = { title: "Gadgets", description: "Gadgets in THE FINALS ranked by pick rate, plus three loadouts that work." };

export default function GadgetsPage() {
  return (
    <>
      <MetaHeader title="Gadgets">What gets carried most, and three sets worth copying. Lettering width shows the class, same as weapons.</MetaHeader>
      <div className="on-paper">
        <section className="wrap py-16 md:py-24">
          <h2 className="h2">Most carried</h2>
          <ol className="mt-10 border-t-2 border-ink">
            {GADGETS.map((g) => (
              <li key={g.name} className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 border-b border-paper-dim py-4 md:grid-cols-[minmax(0,420px)_1fr_110px_130px]">
                <span className={`d w-${g.class} text-[clamp(1.35rem,2.3vw,2rem)]`}>{g.name}</span>
                <span className="order-last col-span-2 flex items-center gap-3 md:order-none md:col-span-1">
                  <span className="h-6" style={{ width: `${g.pickRate * 0.8}%`, background: g.class === "ALL" ? "#A79FCB" : CLASS_COLOR[g.class] }} />
                  <span className="d text-xl [font-stretch:80%]">{g.pickRate}%</span>
                </span>
                <span className="text-right text-sm md:text-base"><span className="font-semibold">{g.winRate}%</span> wins</span>
                <span className="hidden text-right md:block"><span className="font-semibold">{g.effectiveness}</span> <span className="text-mute">of 100</span></span>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm text-mute">Bars show pick rate. The last column rates how effective a gadget is when it’s used.</p>
        </section>

        <section className="bg-ink py-16 text-white md:py-24">
          <div className="wrap">
            <h2 className="h2">Sets that work</h2>
            <div className="mt-12 grid gap-14 md:grid-cols-3 md:gap-8">
              {COMBOS.map((c) => (
                <article key={c.name} className="flex flex-col">
                  <h3 className={`d w-${c.class} min-h-[2em] text-[clamp(1.7rem,2.5vw,2.4rem)]`}>{c.name}</h3>
                  <ul className="mt-4 text-lg">{c.items.map((i) => <li key={i} className="border-t border-ink-soft py-2.5">{i}</li>)}</ul>
                  <p className="mt-3 border-t border-ink-soft pt-4"><span className="d mr-2 text-3xl text-cash [font-stretch:80%]">{c.winRate}%</span>wins as {CLASS_NAME[c.class]}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="wrap py-16 md:py-24">
          <h2 className="h2">Who uses gadgets most</h2>
          <div className="mt-10 flex h-40">
            {GADGET_USE.map((u) => (
              <div key={u.class} className={`flex flex-col justify-between p-3 md:p-5 ${u.class === "LIGHT" ? "text-ink" : "text-white"}`} style={{ width: `${u.share}%`, background: CLASS_COLOR[u.class] }}>
                <span className={`d w-${u.class} text-lg md:text-3xl`}>{CLASS_NAME[u.class]}</span>
                <span className="d text-2xl [font-stretch:80%] md:text-4xl">{u.share}%</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
