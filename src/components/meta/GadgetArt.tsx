/** Flat illustrations drawn for rivals.gg. `currentColor` is the body, `--pop` the accent. */
const ART: Record<string, React.ReactNode> = {
  Defibrillator: (<>
    <path d="M60 62c-22 14-30 40-14 58M140 62c22 14 30 40 14 58" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
    <g data-a><rect x="34" y="112" width="52" height="58" /><rect x="46" y="84" width="28" height="34" /></g>
    <g data-b><rect x="114" y="112" width="52" height="58" /><rect x="126" y="84" width="28" height="34" /></g>
    <path d="M106 18 78 72h20l-10 44 36-60h-22z" fill="var(--pop)" />
  </>),
  "RPG-7": (<>
    <g data-a><path d="M8 100 44 74h28v52H44z" fill="var(--pop)" /><rect x="70" y="88" width="24" height="24" /></g>
    <rect x="90" y="84" width="84" height="32" /><path d="M172 78l22-12v68l-22-12z" /><path d="M112 114h18l8 44h-20zM148 114h12l4 28h-14z" /><rect x="116" y="66" width="34" height="10" /><rect x="128" y="74" width="8" height="12" />
  </>),
  "Stun Gun": (<>
    <path d="M52 78h104v34H98l6 62H66l-6-62h-8z" /><rect x="100" y="114" width="26" height="22" fill="none" stroke="currentColor" strokeWidth="7" />
    <path d="M42 62 18 84h16l-14 26 32-28H38z" fill="var(--pop)" data-a />
  </>),
  "Jump Pad": (<>
    <ellipse cx="100" cy="152" rx="84" ry="26" /><ellipse cx="100" cy="142" rx="62" ry="17" fill="var(--pop)" />
    <g data-a><path d="M100 24 142 68h-26v20H84V68H58z" /><path d="M84 98h32v14H84z" /></g>
  </>),
  "Dome Shield": (<>
    <path d="M18 146a82 82 0 0 1 164 0z" fill="var(--pop)" opacity=".55" /><path d="M18 146a82 82 0 0 1 164 0M100 64v82M58 76c-14 20-20 44-20 70M142 76c14 20 20 44 20 70M34 108h132" fill="none" stroke="currentColor" strokeWidth="6" />
    <rect x="74" y="136" width="52" height="26" data-a /><rect x="10" y="158" width="180" height="10" />
  </>),
  "Breach Charge": (<>
    <rect x="42" y="52" width="116" height="104" /><path d="M58 52v104M142 52v104" stroke="var(--pop)" strokeWidth="10" /><rect x="72" y="74" width="56" height="34" fill="var(--pop)" />
    <circle cx="100" cy="132" r="10" fill="var(--pop)" data-a /><path d="M100 52c0-22 14-26 34-26" fill="none" stroke="currentColor" strokeWidth="7" />
  </>),
  "Gas Mine": (<>
    <g data-a fill="var(--pop)"><circle cx="72" cy="66" r="26" /><circle cx="112" cy="52" r="32" /><circle cx="142" cy="78" r="22" /></g>
    <path d="M36 128h128l16 34H20z" /><rect x="78" y="106" width="44" height="26" /><circle cx="100" cy="146" r="8" fill="var(--pop)" />
  </>),
  "Goo Grenade": (<>
    <rect x="66" y="66" width="68" height="92" rx="16" /><rect x="82" y="40" width="36" height="30" /><path d="M118 44h30l14 48" fill="none" stroke="currentColor" strokeWidth="9" />
    <path d="M66 100c14-14 22 10 34 0s22-12 34 0v42c0 10-6 16-16 16v18a8 8 0 0 1-16 0v-18H82c-10 0-16-6-16-16z" fill="var(--pop)" data-a />
  </>),
};

export function GadgetArt({ name, pop, className = "" }: { name: string; pop: string; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 200 200" fill="currentColor" className={`gadget-art overflow-visible ${className}`} style={{ "--pop": pop } as React.CSSProperties}>
      {ART[name]}
    </svg>
  );
}
