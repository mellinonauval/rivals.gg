export interface Game { id: string; name: string; home: string; nav: { name: string; href: string }[]; playerSearch: boolean }

export const GAMES: Game[] = [
  {
    id: "the-finals", name: "THE FINALS", home: "/the-finals", playerSearch: true,
    nav: [
      { name: "Leaderboard", href: "/the-finals/leaderboards" },
      { name: "Classes", href: "/the-finals/classes" },
      { name: "Weapons", href: "/the-finals/weapons" },
      { name: "Gadgets", href: "/the-finals/gadgets" },
    ],
  },
  {
    id: "valorant", name: "VALORANT", home: "/valorant", playerSearch: true,
    nav: [
      { name: "Agents", href: "/valorant" },
      { name: "Weapons", href: "/valorant/weapons" },
      { name: "Maps", href: "/valorant/maps" },
    ],
  },
];

/** The front page belongs to no game. */
export const gameFor = (pathname: string) => GAMES.find((g) => pathname.startsWith(g.home));
