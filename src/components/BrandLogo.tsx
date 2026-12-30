export function BrandLogo({
  compact = false,
  blackSymbol = false,
  tone = "default",
}: {
  compact?: boolean;
  blackSymbol?: boolean;
  tone?: "default" | "light";
}) {
  const variant = tone === "light" ? "-white" : "";
  if (!compact) {
    const ink = tone === "light" ? "#FFFFFF" : "#292119";
    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 148" width="500" height="148" role="img" aria-label="Usai Menanti — Undangan Digital" className="block h-auto w-[200px] max-w-full shrink-0 sm:w-[220px]">
        <g transform="translate(40 0)">
          <path className="transition-[fill] duration-200" fill={blackSymbol ? "#000000" : tone === "light" ? ink : "#DEBE94"} d="M27 49C27 43 32 39 38 39H113L75 72Z" />
          <path className="transition-[fill] duration-200" fill={blackSymbol ? "#000000" : tone === "light" ? ink : "#DEBE94"} d="M27 57L70 80L40 110H37C31 110 27 106 27 100Z" />
          <path className="transition-[fill] duration-200" fill={blackSymbol ? "#000000" : tone === "light" ? ink : "#C8A477"} d="M119 44V99C119 105 114 110 108 110H50Z" />
        </g>
        <text x="176" y="83" fill={ink} style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 650, fontSize: 43, letterSpacing: "-0.055em" }}>Usai Menanti</text>
        <text x="178" y="109" fill={ink} style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: 10, letterSpacing: 3.8 }}>UNDANGAN DIGITAL</text>
      </svg>
    );
  }
  return (
    <img
      src={`/brand/usai-menanti${compact ? "-icon" : ""}${variant}.svg`}
      alt="Usai Menanti — Undangan Digital"
      width={compact ? 107 : 500}
      height={compact ? 83 : 148}
      className={compact ? "block h-10 w-12 shrink-0 object-contain" : "block h-auto w-[200px] max-w-full shrink-0 object-contain sm:w-[220px]"}
    />
  );
}
