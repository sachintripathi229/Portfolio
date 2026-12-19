/**
 * Abstract illustrations for projects without public screenshots.
 * They depict verified functionality only and are labelled as illustrations.
 */

export function SplitVisual({ accent }: { accent: string }) {
  const nodes = [
    { y: 70, w: 0.72 },
    { y: 150, w: 0.45 },
    { y: 230, w: 0.88 },
  ];
  return (
    <svg viewBox="0 0 480 300" className="h-full w-full" role="img" aria-label="Abstract illustration: one expense splitting into three balances">
      <defs>
        <radialGradient id="split-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={accent} stopOpacity="0.35" />
          <stop offset="1" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="110" cy="150" r="90" fill="url(#split-glow)" />
      <circle cx="110" cy="150" r="42" fill="none" stroke={accent} strokeOpacity="0.9" strokeWidth="1.2" />
      <circle cx="110" cy="150" r="30" fill="none" stroke="white" strokeOpacity="0.12" />
      <text x="110" y="156" textAnchor="middle" fill="white" fillOpacity="0.85" fontSize="15" fontFamily="var(--font-geist-mono)">
        ÷ 3
      </text>
      {nodes.map((n, i) => (
        <g key={i}>
          <path
            d={`M152 150 C 220 150, 230 ${n.y}, 290 ${n.y}`}
            fill="none"
            stroke={accent}
            strokeOpacity="0.55"
            strokeWidth="1"
            className="flow-dash"
            style={{ animationDelay: `${i * 0.6}s` }}
          />
          <circle cx="296" cy={n.y} r="5" fill={accent} />
          <rect x="314" y={n.y - 4} width="130" height="8" rx="4" fill="white" fillOpacity="0.06" />
          <rect x="314" y={n.y - 4} width={130 * n.w} height="8" rx="4" fill={accent} fillOpacity="0.7" />
        </g>
      ))}
      <g fill="white" fillOpacity="0.18">
        {Array.from({ length: 40 }).map((_, i) => (
          <circle key={i} cx={(i * 97) % 480} cy={(i * 53) % 300} r={i % 7 === 0 ? 1.2 : 0.6} />
        ))}
      </g>
    </svg>
  );
}

export function RingsVisual({ accent }: { accent: string }) {
  const rings = [
    { r: 92, p: 0.82, label: "Daily" },
    { r: 70, p: 0.58, label: "Weekly" },
    { r: 48, p: 0.36, label: "Monthly" },
  ];
  return (
    <svg viewBox="0 0 480 300" className="h-full w-full" role="img" aria-label="Abstract illustration: daily, weekly and monthly progress rings beside a task list">
      <g transform="translate(150 150) rotate(-90)">
        {rings.map((ring, i) => {
          const c = 2 * Math.PI * ring.r;
          return (
            <g key={ring.label}>
              <circle r={ring.r} fill="none" stroke="white" strokeOpacity="0.06" strokeWidth="12" />
              <circle
                r={ring.r}
                fill="none"
                stroke={accent}
                strokeOpacity={0.95 - i * 0.22}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={`${c * ring.p} ${c}`}
              />
            </g>
          );
        })}
      </g>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(285 ${88 + i * 38})`}>
          <rect width="16" height="16" rx="5" fill="none" stroke={accent} strokeOpacity={i < 2 ? 0.9 : 0.35} />
          {i < 2 && <path d="M4 8.5 7 11.5 12.5 5" fill="none" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />}
          <rect x="28" y="4" width={[120, 96, 140, 80][i]} height="8" rx="4" fill="white" fillOpacity={i < 2 ? 0.14 : 0.3} />
        </g>
      ))}
    </svg>
  );
}
