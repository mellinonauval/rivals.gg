import type { Metadata } from "next";
import { GadgetArt } from "@/components/meta/GadgetArt";
import { KineticText } from "@/components/motion/KineticText";
import { Roll } from "@/components/motion/Roll";
import { Tilt } from "@/components/motion/Tilt";
import { MetaHeader } from "@/components/meta/MetaHeader";
import { CLASS_COLOR, CLASS_NAME, COMBOS, GADGETS, GADGET_USE, type ClassId } from "@/lib/meta";

export const metadata: Metadata = { title: "Gadgets", description: "Gadgets in THE FINALS ranked by pick rate, plus three loadouts that work." };

const TONE: Record<ClassId | "ALL", string> = {
  LIGHT: "bg-cash text-ink", MEDIUM: "bg-studio text-white", HEAVY: "bg-ink text-white", ALL: "bg-[#A79FCB] text-ink",
};

const POP: Record<ClassId | "ALL", string> = { LIGHT: "#E5142D", MEDIUM: "#FFC700", HEAVY: "#FFC700", ALL: "#FFFFFF" };

export default function GadgetsPage() {
  const [first, second, third, ...rest] = GADGETS;
  return (
    <>
      <MetaHeader title="Gadgets">Colour and lettering width show who carries it. Lilac works for every class.</MetaHeader>
      <div className="on-paper">
        <section className="wrap py-8 md:py-10">
          <h2 className="sr-only">Gadgets by pick rate</h2>
          <ol className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr]">
            <li className="md:row-span-2">
              <Tile g={first} big />
            </li>
            <li><Tile g={second} /></li>
            <li><Tile g={third} /></li>
          </ol>
          <ol start={4} className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-5">
            {rest.map((g) => (
              <li key={g.name} className="last:col-span-2 lg:last:col-span-1"><Tilt className="h-full"><div className={`led flex h-full min-h-72 flex-col justify-between p-4 [transform-style:preserve-3d] md:p-5 ${TONE[g.class]}`}>
                <span className={`d w-${g.class} text-[clamp(1.2rem,1.7vw,1.9rem)]`}>{g.name}</span>
                <GadgetArt name={g.name} pop={POP[g.class]} className="mx-auto my-3 h-28 [transform:translateZ(45px)] md:h-36" />
                <span>
                  <Roll value={`${g.pickRate}%`} className="d text-4xl [font-stretch:88%] md:text-5xl" />
                  <span className="mt-2 block">{g.winRate}% wins</span>
                </span>
              </div></Tilt></li>
            ))}
          </ol>
          <p className="mt-4 text-mute">Large numbers are pick rate. Wins is the share of matches won while carrying it.</p>
        </section>

        <section className="grid lg:grid-cols-[1fr_2.4fr]">
          <div className="flex min-h-[26.25rem] flex-col text-white">
            <div className="led-light bg-ink px-4 py-8 md:px-10 bleed-l"><KineticText as="h2" rest={100} className="d text-[clamp(1.9rem,2.8vw,3.2rem)]">Who uses gadgets most</KineticText></div>
            {GADGET_USE.map((u) => (
              <div key={u.class} className={`led flex items-center justify-between px-4 md:px-10 bleed-l ${u.class === "LIGHT" ? "text-ink" : "text-white"}`} style={{ flexGrow: u.share, minHeight: 64, background: u.class === "HEAVY" ? "#2A2347" : CLASS_COLOR[u.class] }}>
                <span className={`d w-${u.class} text-2xl md:text-3xl`}>{CLASS_NAME[u.class]}</span>
                <span className="d text-3xl [font-stretch:85%] md:text-5xl">{u.share}%</span>
              </div>
            ))}
          </div>
          <div className="bg-white px-4 py-8 md:px-10 bleed-r">
            <KineticText as="h2" rest={100} className="d text-[clamp(1.9rem,2.8vw,3.2rem)]">Sets worth copying</KineticText>
            <div className="mt-8">
              {COMBOS.map((c) => (
                <article key={c.name} className="grid items-center gap-x-10 gap-y-3 border-t-2 border-ink py-6 transition-[padding] duration-300 hover:bg-cash hover:px-6 md:grid-cols-[1.2fr_1fr_auto]">
                  <h3 className={`d w-${c.class} text-[clamp(1.6rem,2.3vw,2.6rem)]`}>{c.name}</h3>
                  <ul className="text-lg">{c.items.map((i) => <li key={i}>{i}</li>)}</ul>
                  <p className="md:text-right"><Roll value={`${c.winRate}%`} className="d text-5xl text-studio [font-stretch:88%]" /><br />wins as {CLASS_NAME[c.class]}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

function Tile({ g, big = false }: { g: (typeof GADGETS)[number]; big?: boolean }) {
  return (
    <Tilt className="h-full" amount={big ? 5 : 8}>
      <div className={`led relative flex h-full flex-col justify-between gap-6 overflow-hidden p-5 [transform-style:preserve-3d] md:p-8 ${TONE[g.class]} ${big ? "min-h-[26.25rem] lg:min-h-[37.5rem]" : "min-h-[16.25rem]"}`}>
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
          <h3 className={`d w-${g.class} ${big ? "text-[clamp(2.2rem,5vw,6rem)]" : "text-[clamp(1.7rem,2.6vw,3rem)]"}`}>{g.name}</h3>
          <span className="shrink-0 font-semibold">{g.type}</span>
        </div>
        <GadgetArt name={g.name} pop={POP[g.class]} className={`absolute [transform:translateZ(60px)] ${big ? "bottom-[34%] right-[4%] h-[44%] md:bottom-[14%] md:h-[56%]" : "bottom-[30%] right-[4%] h-[42%] md:bottom-[10%] md:right-[6%] md:h-[64%]"}`} />
        <div>
          <Roll value={`${g.pickRate}%`} className={`d [font-stretch:88%] ${big ? "text-[clamp(4rem,8.5vw,10rem)]" : "text-6xl"}`} />
          <p className="mt-2 text-lg">{g.winRate}% wins, {g.effectiveness} of 100 for impact</p>
        </div>
      </div>
    </Tilt>
  );
}
