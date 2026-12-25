"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { calm, gsap, useGSAP } from "@/components/motion/gsap";
import { tonesFromHue } from "@/lib/smoke";
import type { Gun, ValMap } from "@/lib/valorant";
import { PlayerLookup } from "./PlayerLookup";
import { Smoke } from "./Smoke";

const RED = tonesFromHue(352, 78);

export function Doors({ guns, maps }: { guns: Gun[]; maps: ValMap[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (calm()) return;
    gsap.utils.toArray<HTMLElement>("[data-gun]").forEach((el, i) =>
      gsap.fromTo(el, { xPercent: i % 2 ? 38 : -38 }, { xPercent: i % 2 ? -14 : 14, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 } }));
    gsap.utils.toArray<HTMLElement>("[data-strip]").forEach((el, i) =>
      gsap.fromTo(el, { yPercent: i % 2 ? -9 : 9 }, { yPercent: i % 2 ? 9 : -9, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } }));
  }, { scope: ref });

  return (
    <div ref={ref} className="text-white">
      <Link href="/valorant/weapons" className="group relative block overflow-hidden bg-studio-deep">
        <Smoke tones={RED} scale={1.3} />
        <div className="wrap relative py-16 md:py-24">
          <h2 className="d text-[clamp(3rem,12vw,15rem)] leading-[.86] transition-[font-stretch] duration-500 [font-stretch:105%] group-hover:[font-stretch:140%]">Weapons</h2>
          <p className="mt-6 max-w-[34ch] text-xl md:text-2xl">Pick a gun, move the target, pull the trigger. See how many hits it takes and how fast.</p>
          <div aria-hidden className="mt-12 flex flex-col gap-6 md:mt-6">
            {guns.map((g, i) => (
              <Image key={g.id} data-gun src={g.icon} alt="" width={840} height={256} quality={90} className={`h-auto w-[78%] max-w-[47.5rem] drop-shadow-[0_18px_24px_rgba(40,0,10,.5)] brightness-0 invert ${i % 2 ? "self-end" : "self-start md:ml-[24%]"}`} />
            ))}
          </div>
        </div>
      </Link>

      <Link href="/valorant/maps" className="group relative block h-[92svh] min-h-[35rem] overflow-hidden bg-ink">
        <div aria-hidden className="absolute -inset-x-[8%] inset-y-0 flex gap-2">
          {maps.map((m) => (
            <span key={m.id} className="relative h-full flex-1 -skew-x-[10deg] overflow-hidden transition-[flex-grow] duration-500 ease-out hover:grow-[3.2]">
              <span data-strip className="absolute -inset-x-[80%] -inset-y-[12%] skew-x-[10deg]"><Image src={m.strip} alt="" fill sizes="(max-width:767px) 200px, 420px" className="object-cover" /></span>
            </span>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent" />
        <div className="wrap pointer-events-none absolute inset-x-0 bottom-0 pb-12">
          <h2 className="d text-[clamp(3rem,12vw,15rem)] leading-[.86] transition-[font-stretch] duration-500 [font-stretch:105%] group-hover:[font-stretch:140%]">Maps</h2>
          <p className="mt-5 text-xl md:text-2xl">{maps.length} maps from above, every callout marked.</p>
        </div>
      </Link>

      <section className="bg-ink">
        <div className="wrap grid items-end gap-10 py-20 md:py-28 lg:grid-cols-2">
          <div>
            <h2 className="d text-[clamp(2.2rem,5vw,5.5rem)]">Look up a player</h2>
            <p className="mt-4 max-w-[46ch] text-xl text-haze">VALORANT profiles appear once a player links their Riot account. Until linking opens, the demo profile shows what you’ll get.</p>
          </div>
          <PlayerLookup />
        </div>
      </section>
    </div>
  );
}
