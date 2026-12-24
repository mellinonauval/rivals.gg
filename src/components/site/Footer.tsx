import Link from "next/link";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="wrap flex flex-col gap-10 py-14 md:flex-row md:items-end md:justify-between">
        <div>
          <Logo className="h-12 md:h-16" />
          <p className="mt-4 max-w-[46ch] text-haze">
            An independent fan project, not affiliated with Embark Studios. THE FINALS and its characters belong to Embark Studios.
          </p>
        </div>
        <div className="flex flex-col gap-2 text-haze md:items-end">
          <Link href="/leaderboards" className="link text-white">Full leaderboard</Link>
          <p>
            Ranks from the{" "}
            <a href="https://the-finals-leaderboard.com" className="link" rel="noreferrer" target="_blank">community leaderboard API</a>,
            refreshed every ten minutes.
          </p>
        </div>
      </div>
    </footer>
  );
}
