import { NextResponse, type NextRequest } from "next/server";
import { searchPlayers } from "@/lib/finals";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 40);
  if (q.length < 2) return NextResponse.json({ hits: [] });
  const hits = await searchPlayers(q);
  if (!hits) return NextResponse.json({ error: "unavailable" }, { status: 502 });
  return NextResponse.json({
    hits: hits.map(({ rank, name, clubTag, league, season }) => ({ rank, name, clubTag, league, season })),
  });
}
