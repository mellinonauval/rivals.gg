import Link from "next/link";
import { GlowingBorder } from "@/components/ui/GlowingBorder";
import { type Player } from "@/lib/api/players";

export function PlayerCard({ player }: { player: Player }) {
    // Determine color based on rank for that extra polish
    const getRankColor = (rank: string) => {
        switch (rank) {
            case "RUBY": return "red";
            case "DIAMOND": return "yellow";
            default: return "yellow"; // Fallback to primary yellow
        }
    };

    const color = getRankColor(player.rank);

    return (
        <Link href={`/player/${player.id}`} className="block w-full">
            <GlowingBorder color={color} angles="tl-br" className="w-full h-24 hover:scale-[1.02] transition-transform duration-300">
                <div className="flex items-center h-full p-4 gap-4 bg-gradient-to-r from-transparent to-black/20">

                    {/* Rank Badge / Avatar Placeholder */}
                    <div className="w-16 h-16 bg-black/50 border border-white/10 clip-angled flex flex-col items-center justify-center shrink-0">
                        <span className="text-xs text-white/50 font-rajdhani uppercase mb-1">Rank</span>
                        <span className={`font-orbitron font-bold text-sm ${color === 'red' ? 'text-neon-red' : 'text-neon-yellow'}`}>
                            {player.rank.substring(0, 3)}
                        </span>
                    </div>

                    <div className="flex-1 flex flex-col justify-center overflow-hidden">
                        <h4 className="font-orbitron font-bold text-lg truncate">{player.name}</h4>
                        <div className="flex items-center gap-3 text-sm font-rajdhani text-white/50 uppercase tracking-widest mt-1">
                            <span>{player.region}</span>
                            <span className="w-1 h-1 bg-white/30 rounded-full" />
                            <span>{player.stats.matches} Matches</span>
                        </div>
                    </div>

                    <div className="hidden sm:flex flex-col items-end shrink-0 pr-2">
                        <span className="text-xs text-white/50 uppercase tracking-widest font-rajdhani mb-1">Avg K/D</span>
                        <span className="font-orbitron font-bold text-xl text-white">
                            {player.stats.kd.toFixed(2)}
                        </span>
                    </div>

                </div>
            </GlowingBorder>
        </Link>
    );
}
