// Broad stone and glass façades along Beijing's Financial Street.
const offices = [
  // left, roof, width
  [125, 99, 46], [184, 87, 38], [237, 60, 48], [309, 109, 50],
  [369, 77, 34], [420, 44, 59], [500, 94, 35], [550, 67, 53],
]
export function Skyline() {
  return (
    <svg
      className="skyline"
      viewBox="0 0 610 192"
      preserveAspectRatio="xMaxYMax meet"
      aria-hidden="true"
    >
      <defs>
        <pattern id="floor" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 0V4M0 1H4" stroke="currentColor" strokeWidth=".65" />
        </pattern>
        <pattern id="hatch" width="3" height="3" patternUnits="userSpaceOnUse">
          <path d="M0 3L3 0" stroke="currentColor" strokeWidth=".7" />
        </pattern>
        <pattern id="columns" width="8" height="24" patternUnits="userSpaceOnUse">
          <path d="M1 0V24M6 0V24" stroke="currentColor" />
          <path d="M3 0V24" stroke="currentColor" strokeWidth="2" opacity=".6" />
        </pattern>
        <linearGradient id="fade">
          <stop stopColor="white" stopOpacity="0" />
          <stop offset=".35" stopColor="white" />
        </linearGradient>
        <mask id="mist">
          <rect width="610" height="192" fill="url(#fade)" />
        </mask>
      </defs>
      <g mask="url(#mist)">
        <circle cx="335" cy="76" r="51" fill="var(--accent-crimson)" opacity=".83" />
        <g stroke="currentColor" strokeWidth=".8" fill="none">
          {[25, 36, 47, 58, 68, 77, 87, 94, 101, 110, 116, 124].map((y, i) => (
            <path
              opacity=".35"
              key={y}
              d={`M${120 + ((i * 32) % 130)} ${y}h${65 + ((i * 17) % 120)}m100 0h154`}
            />
          ))}
          <g strokeLinejoin="round">
            <path opacity=".55" d="M54 92l34 -21 15 9 17 -12 28 13 32 -24 17 3 15 -13 33 6 19 -16 39 20 32 -10 13 7 28 -20 33 6 19 -13 40 9 23 -12 27 15 24 -10 16 8 27 -18 35 6" />
            <path strokeWidth="1.3" d="M80 107l24 -18 10 5 18 -21 13 5 23 -17 9 8 18 -23 14 8 18 -8 10 5 16 -18 18 6 16 -12 22 19 10 -7 12 13 11 -7 21 16 8 -4 18 -19 9 3 13 -15 10 5 17 -14 13 7 11 -4 17 15 12 -5 16 21 9 -6 11 8 20 -24 13 7 22 -23 9 5 29 -14" />
            {[[195, 46], [287, 27], [363, 61], [438, 17], [507, 51], [582, 13]].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="2.2" fill="var(--paper)" />
            ))}
          </g>
          <g fill="url(#hatch)" opacity=".6">
            {Array.from({ length: 48 }, (_, i) => (
              <rect
                key={i}
                x={i * 13}
                y={148 - ((i * 29) % 43)}
                width={9 + (i % 7)}
                height={8 + ((i * 29) % 43)}
              />
            ))}
          </g>
          <g fill="var(--paper)">
            {offices.map(([x, y, w]) => (
              <g key={x} transform={`translate(${x} ${y})`}>
                <path d={`M0 ${160 - y}V0H${w}l13 8V${160 - y}Z`} />
                <path d={`M${w} 0l13 8V${160 - y}h-13Z`} fill="url(#hatch)" />
                <rect x="4" y="7" width={w - 8} height={150 - y} fill="url(#floor)" />
                <path d={`M7 0v-4h${w - 16}v4M-2 3h${w + 4}M0 17h${w}M0 31h${w}`} strokeWidth="1.6" />
                <rect x={w / 2 - 3} y="7" width="6" height={150 - y} />
              </g>
            ))}
            <path d="M175 160V120H268V160M460 160V103H570V160" />
            <path d="M178 157V124H264V157ZM464 157V108H566V157Z" fill="url(#floor)" />
            <path d="M460 119H570M460 130H570M460 141H570M175 137H268" strokeWidth="2" />
            <path d="M257 159V116H304V98H399V116H446V159Z" />
            <path d="M262 154V123H300V154ZM310 154V109H393V154ZM403 154V123H441V154Z" fill="url(#columns)" />
            <path d="M298 98H405M303 103H400M252 117H304M399 117H451M253 158H450" strokeWidth="2.5" />
            <path d="M0 160H610V165H0" fill="url(#hatch)" />
          </g>
          {Array.from({ length: 100 }, (_, i) => (
            <path
              key={i}
              opacity={0.25 + (i % 4) * 0.12}
              d={`M${(i * 79) % 610} ${162 + ((i * 11) % 30)}h${10 + ((i * 17) % 82)}`}
            />
          ))}
          <path d="M0 171H610M20 185H610M38 178H610" strokeDasharray="28 10" />
        </g>
      </g>
    </svg>
  )
}
