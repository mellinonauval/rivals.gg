"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { gameFor } from "@/lib/games";
import { Logo } from "./Logo";

export function Footer() {
  const game = gameFor(usePathname())?.id;
  return (
    <footer className="bg-ink text-white">
      <div className="wrap flex flex-col gap-10 py-14 md:flex-row md:items-end md:justify-between">
        <div>
          <Logo className="h-9 md:h-16" />
          <p className="mt-5 max-w-[62ch] text-haze">
            {game === undefined
              ? "An independent fan project, not endorsed by or affiliated with Embark Studios or Riot Games. THE FINALS belongs to Embark Studios. VALORANT, Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc."
              : game === "valorant"
              ? "rivals.gg isn’t endorsed by Riot Games and doesn’t reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc."
              : "An independent fan project, not affiliated with Embark Studios. THE FINALS and its characters belong to Embark Studios."}
          </p>
        </div>
        <div className="flex flex-col gap-2 text-haze md:items-end">
          {game === undefined ? null : game === "valorant" ? (
            <p>Game data from <a href="https://valorant-api.com" className="link" rel="noreferrer" target="_blank">valorant-api.com</a>.</p>
          ) : (
            <>
              <Link href="/the-finals/leaderboards" className="link text-white">Full leaderboard</Link>
              <p>Ranks from the <a href="https://the-finals-leaderboard.com" className="link" rel="noreferrer" target="_blank">community leaderboard API</a>, refreshed every ten minutes.</p>
            </>
          )}
        </div>
      </div>
    </footer>
  );
}
