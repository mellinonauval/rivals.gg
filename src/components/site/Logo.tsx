import { LOGO } from "@/lib/logo";

/** Hover the logo and the two blades of the V pull apart, then strike again. */
export function Logo({ className = "h-7 md:h-[1.875rem]" }: { className?: string }) {
  return (
    <svg role="img" aria-label="rivals.gg" viewBox={LOGO.viewBox} className={`logo w-auto overflow-visible ${className}`}>
      <g transform="skewX(-10)">
        <path fill="#fff" d={LOGO.letters} />
        <g transform={`translate(${LOGO.vx} 0)`}>
          <path data-blade="white" fill="#fff" d={LOGO.white} />
          <path data-blade="yellow" fill="#FFC700" d={LOGO.yellow} />
        </g>
        <path fill="#FFC700" d={LOGO.plate} />
        <path fill="#17122B" transform={LOGO.ggAt} d={LOGO.gg} />
      </g>
    </svg>
  );
}
