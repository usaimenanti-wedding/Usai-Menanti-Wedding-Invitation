import { useId, type CSSProperties } from "react";

type Blossom = { x: number; y: number; width: number; height: number; tile: number };
// Each head has its own transparent sprite cell. No neighbouring petals or leaves
// are included in a moving layer; foliage is an independent stationary image.
const corner: Blossom[] = [
  { x: 371, y: 180, width: 320, height: 260, tile: 0 },
  { x: 641, y: 280, width: 385, height: 340, tile: 1 },
  { x: 902, y: 300, width: 300, height: 305, tile: 0 },
  { x: 329, y: 398, width: 485, height: 400, tile: 2 },
  { x: 596, y: 592, width: 390, height: 420, tile: 4 },
  { x: 256, y: 670, width: 500, height: 350, tile: 1 },
];
const bouquet: Blossom[] = [
  { x: 697, y: 378, width: 225, height: 255, tile: 2 },
  { x: 860, y: 518, width: 315, height: 300, tile: 5 },
  { x: 620, y: 663, width: 430, height: 355, tile: 3 },
  { x: 951, y: 785, width: 390, height: 420, tile: 1 },
  { x: 420, y: 914, width: 270, height: 335, tile: 3 },
  { x: 704, y: 932, width: 510, height: 440, tile: 4 },
];
export function TamanCeritaFlowers({
  variant = "bouquet",
  className = "",
}: {
  variant?: "corner" | "bouquet";
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const blooms = variant === "corner" ? corner : bouquet;
  const width = variant === "corner" ? 1187 : 1207;
  const height = variant === "corner" ? 1325 : 1303;
  return (
    <svg
      className={`tc-botanical ${className}`}
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={`${id}-sunlight`}>
          <stop offset="0" stopColor="#fff4cf" stopOpacity=".55" />
          <stop offset=".45" stopColor="#f5d7a5" stopOpacity=".17" />
          <stop offset="1" stopColor="#f5d7a5" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-petal`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#fff4e5" />
          <stop offset=".5" stopColor="#e8bfa5" />
          <stop offset="1" stopColor="#c7967d" />
        </linearGradient>
      </defs>
      <image
        className="tc-still-leaves"
        href={`/template-media/taman-cerita/${variant}-foliage-v1.png`}
        width={width}
        height={height}
      />
      {blooms.map((b, i) => (
        <g
          key={i}
          className="tc-single-blossom"
          style={
            {
              "--tc-bloom-delay": `${i * 0.65}s`,
              transformOrigin: `${(b.x / width) * 100}% ${(b.y / height) * 100}%`,
            } as CSSProperties
          }
        >
          <svg
            x={b.x - b.width / 2}
            y={b.y - b.height / 2}
            width={b.width}
            height={b.height}
            viewBox={`${(b.tile % 3) * 512} ${Math.floor(b.tile / 3) * 512} 512 512`}
            preserveAspectRatio="none"
            overflow="hidden"
          >
            <image
              href="/template-media/taman-cerita/blossoms-clean-v1.png"
              width="1536"
              height="1024"
            />
          </svg>
        </g>
      ))}
      <g className="tc-floral-atmosphere" pointerEvents="none">
        <g transform={`translate(${blooms[3].x} ${blooms[3].y})`}>
          <ellipse className="tc-botanical-light" rx="290" ry="220" fill={`url(#${id}-sunlight)`} />
        </g>
        {blooms.map((b, i) => (
          <g
            key={`mote-${i}`}
            className="tc-mote-anchor"
            transform={`translate(${b.x + b.width * 0.38} ${b.y - b.height * 0.34})`}
          >
            <g
              className="tc-botanical-mote"
              style={
                {
                  "--tc-ambient-delay": `${-i * 2.7}s`,
                  "--tc-ambient-duration": `${13 + i * 1.3}s`,
                } as CSSProperties
              }
            >
              <circle r={10 + (i % 3)} fill="#d8b78b" opacity=".10" />
              <circle r={2.8 + (i % 2)} fill={i % 2 ? "#bd9475" : "#edcda0"} />
            </g>
          </g>
        ))}
        {[blooms[1], blooms[4]].map((b, i) => (
          <g
            key={`petal-${i}`}
            className="tc-petal-anchor"
            transform={`translate(${b.x + b.width * 0.22} ${b.y + b.height * 0.24})`}
          >
            <g
              className="tc-botanical-petal"
              style={{ "--tc-ambient-delay": `${i ? -15 : -5}s` } as CSSProperties}
            >
              <path
                d="M0 -13 C12 -16 19 -1 11 10 C5 18 -5 18 -8 7 C-10 -2 -6 -8 0 -13Z"
                fill={`url(#${id}-petal)`}
              />
              <path
                d="M1 -9 Q10 1 5 12"
                fill="none"
                stroke="#fff7e9"
                strokeWidth=".8"
                opacity=".65"
              />
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}
