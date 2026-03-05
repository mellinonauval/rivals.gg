import { HeroClient } from "@/components/home/HeroClient";
import { PlayerSearchConsole } from "@/components/home/PlayerSearchConsole";

export default function Home() {
  return (
    <div className="w-full relative flex flex-col">
      <HeroClient />
      <PlayerSearchConsole />
    </div>
  );
}

