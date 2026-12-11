// An engraved botanical plate. Each leaf has its own midrib, lateral veins and hatching.
function Leaf({
  x,
  y,
  angle,
  length,
  width,
}: {
  x: number;
  y: number;
  angle: number;
  length: number;
  width: number;
}) {
  const point = (t: number, side: number, scale = 1) => [
    length * t,
    -length * 0.12 * Math.sin(t * Math.PI) +
      side *
        width *
        scale *
        Math.pow(Math.sin(Math.PI * t), 0.85) *
        (1 + 0.12 * Math.cos(t * 5)),
  ];
  const edge = (s: number) =>
    Array.from({ length: 37 }, (_, i) => point(i / 36, s, i % 2 ? 1 : 0.965))
      .map((p) => p.join(","))
      .join(" ");
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${angle})`}
      stroke="#374e32"
      strokeLinejoin="round"
    >
      <polygon
        points={edge(1) + " " + edge(-1).split(" ").reverse().join(" ")}
        fill="#abb58b"
        strokeWidth="1.35"
      />
      {[-1, 1].map((side) =>
        Array.from({ length: 32 }, (_, i) => {
          const t = (i + 1) / 35,
            end = Math.min(0.995, t + 0.19 * Math.sin(Math.PI * t));
          const a = point(t, 0),
            b = point(end, side);
          return (
            <path
              key={side + ":" + i}
              d={`M${a} Q${length * (t + 0.07)},${b[1] * 0.33} ${b}`}
              fill="none"
              opacity={i % 3 === 0 ? 0.84 : 0.58}
              strokeWidth={i % 3 === 0 ? 0.85 : 0.48}
            />
          );
        }),
      )}
      <polyline
        fill="none"
        strokeWidth="1.6"
        points={Array.from({ length: 20 }, (_, i) =>
          point(i / 19, 0).join(","),
        ).join(" ")}
      />
    </g>
  );
}
export function Plant() {
  const leaves = [
    [233, 261, -157, 127, 26],
    [209, 197, -139, 102, 21],
    [191, 146, -158, 80, 19],
    [162, 117, -132, 67, 13],
    [244, 217, -23, 119, 27],
    [279, 167, -38, 103, 22],
    [304, 129, -19, 68, 15],
    [256, 143, -109, 87, 19],
    [259, 105, -66, 73, 15],
    [229, 269, 6, 95, 19],
    [199, 233, -171, 67, 15],
  ];
  return (
    <svg
      viewBox="0 0 480 422"
      className="plant"
      role="img"
      aria-label="Botanical study of a branching plant, with leaf veins and roots illustrating the stages of learning"
    >
      <defs>
        <pattern id="grid" width="18" height="18" patternUnits="userSpaceOnUse">
          <path
            d="M18 0H0V18"
            fill="none"
            stroke="#67745c"
            opacity=".13"
            strokeWidth=".65"
          />
        </pattern>
      </defs>
      <rect width="480" height="422" fill="url(#grid)" />
      <g fill="none" stroke="#8c9678" opacity=".55">
        <circle cx="234" cy="208" r="147" strokeDasharray="2 5" />
        <circle cx="234" cy="208" r="124" strokeDasharray="1 7" />
        <path d="M58 335H421" strokeDasharray="5 6" />
      </g>
      <g fill="none" stroke="#495a3a" strokeLinecap="round">
        <path
          d="M223 334Q228 293 238 252T252 174Q256 132 259 102"
          strokeWidth="4.2"
        />
        <path
          d="M233 266Q219 216 204 185T162 117M241 234Q259 203 278 169T304 128M230 284L199 233"
          strokeWidth="2.5"
        />
      </g>
      {leaves.map(([x, y, angle, length, width], i) => (
        <Leaf key={i} {...{ x, y, angle, length, width }} />
      ))}
      <g fill="none" stroke="#665d43" strokeLinecap="round">
        {Array.from({ length: 27 }, (_, i) => {
          const dx = (i - 13) * 5.3,
            yy = 367 + Math.sin(i * 4) * 12 + 23 * (1 - Math.abs(i - 13) / 13);
          return (
            <g key={i}>
              <path
                d={`M224 325 Q${220 + dx * 0.15} 346 ${223 + dx * 0.45} 353 T${224 + dx} ${yy}`}
                strokeWidth={i % 3 === 0 ? 1.4 : 0.7}
              />
              <path
                d={`M${223 + dx * 0.45} 353 l${dx * 0.33} ${5 + (i % 8)} l${dx * 0.2} 1`}
                strokeWidth=".6"
              />
            </g>
          );
        })}
      </g>
      <g fill="none" stroke="#75816b" strokeWidth=".8">
        <path d="M116 270H62l-11 12M338 175h53l9 -12M275 355h96l9 12" />
      </g>
      <g
        fill="#435541"
        fontFamily="Georgia,serif"
        fontSize="14"
        fontStyle="italic"
      >
        <text x="16" y="302">
          Discover
        </text>
        <text x="368" y="153">
          Evolve
        </text>
        <text x="350" y="384">
          Learn
        </text>
      </g>
    </svg>
  );
}
