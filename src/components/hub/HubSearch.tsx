"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Search } from "@/components/site/Search";
import { PlayerLookup } from "@/components/valorant/PlayerLookup";
import { GAMES } from "@/lib/games";

export function HubSearch() {
  const [game, setGame] = useState(GAMES[0].id);
  return (
    <div className="flex flex-col gap-2 md:flex-row md:gap-0">
      <div role="group" aria-label="Game to search" className="flex shrink-0">
        {GAMES.map((g) => (
          <button key={g.id} aria-pressed={g.id === game} onClick={() => setGame(g.id)} className={cn("h-12 flex-1 whitespace-nowrap px-5 font-bold md:h-16", g.id === game ? "bg-cash text-ink" : "bg-ink-soft text-white hover:bg-studio")}>{g.name}</button>
        ))}
      </div>
      <div className="min-w-0 flex-1">{game === "valorant" ? <PlayerLookup compact /> : <Search up />}</div>
    </div>
  );
}
