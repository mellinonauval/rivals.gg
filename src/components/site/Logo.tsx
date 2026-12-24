/** The wordmark widens letter by letter, from Light to Heavy. */
export function Logo() {
  const letters = "rivals.gg".split("");
  return (
    <span className="d text-[26px]" aria-label="rivals.gg">
      {letters.map((c, i) => (
        <span key={i} aria-hidden style={{ fontStretch: `${50 + (i * 100) / (letters.length - 1)}%` }}>{c}</span>
      ))}
    </span>
  );
}
