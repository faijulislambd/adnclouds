/** Isometric-ish line illustration: three server racks linked to a cloud node. Pure SVG + CSS animation (disabled by reduced-motion). */
export function HeroVisual({ className }: { className?: string }) {
  const racks = [
    { x: 70, y: 250 },
    { x: 200, y: 290 },
    { x: 330, y: 250 },
  ];
  return (
    <svg viewBox="0 0 480 480" className={className} role="img" aria-label="Illustration of server racks connected to the ADN Cloud">
      <defs>
        <radialGradient id="hv-glow" cx="50%" cy="40%" r="50%">
          <stop offset="0%" stopColor="#0cc56a" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0cc56a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hv-rack" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0b4a52" />
          <stop offset="100%" stopColor="#042a30" />
        </linearGradient>
      </defs>
      <circle cx="240" cy="200" r="220" fill="url(#hv-glow)" />

      {/* floor grid */}
      <g stroke="white" strokeOpacity="0.07">
        {Array.from({ length: 9 }).map((_, i) => (
          <path key={`a${i}`} d={`M${20 + i * 55} 470 L${240} 360`} />
        ))}
        {[380, 410, 440, 470].map((y) => (
          <path key={y} d={`M${40} ${y} H440`} />
        ))}
      </g>

      {/* links rack -> cloud */}
      {racks.map((r, i) => (
        <g key={`l${i}`}>
          <path d={`M${r.x + 40} ${r.y} C ${r.x + 40} 190, 240 200, 240 150`} fill="none" stroke="#0cc56a" strokeOpacity="0.25" strokeWidth="1.5" />
          <path
            d={`M${r.x + 40} ${r.y} C ${r.x + 40} 190, 240 200, 240 150`}
            fill="none"
            stroke="#0cc56a"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="10 150"
            className="hv-flow"
            style={{ animationDelay: `${i * 0.9}s` }}
          />
        </g>
      ))}

      {/* cloud node */}
      <g transform="translate(160 60)">
        <path
          d="M40 92h100a34 34 0 0 0 4-67.8A48 48 0 0 0 52 36.7 30 30 0 0 0 40 92Z"
          fill="#003940"
          stroke="#0cc56a"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="64" cy="64" r="4" fill="#0cc56a" className="hv-blink" />
        <circle cx="80" cy="64" r="4" fill="#0cc56a" className="hv-blink" style={{ animationDelay: "0.4s" }} />
        <circle cx="96" cy="64" r="4" fill="#0cc56a" className="hv-blink" style={{ animationDelay: "0.8s" }} />
        <path d="M112 64h22" stroke="white" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* racks */}
      {racks.map((r, i) => (
        <g key={`r${i}`} transform={`translate(${r.x} ${r.y})`}>
          <path d="M0 10 L40 -8 L80 10 L40 28 Z" fill="#0e5560" stroke="white" strokeOpacity="0.18" />
          <path d="M0 10 V150 L40 168 V28 Z" fill="url(#hv-rack)" stroke="white" strokeOpacity="0.15" />
          <path d="M80 10 V150 L40 168 V28 Z" fill="#06343a" stroke="white" strokeOpacity="0.12" />
          {Array.from({ length: 6 }).map((_, s) => (
            <g key={s}>
              <path d={`M6 ${34 + s * 20} L34 ${46 + s * 20}`} stroke="white" strokeOpacity="0.22" strokeWidth="1.5" />
              <circle
                cx="30"
                cy={`${41 + s * 20}`}
                r="1.8"
                fill={s % 3 === 1 ? "#0cc56a" : "white"}
                fillOpacity={s % 3 === 1 ? 1 : 0.45}
                className={s % 3 === 1 ? "hv-blink" : undefined}
                style={{ animationDelay: `${(i + s) * 0.35}s` }}
              />
            </g>
          ))}
        </g>
      ))}

      {/* status chip */}
      <g transform="translate(300 100)">
        <rect width="150" height="40" rx="12" fill="#004050" stroke="white" strokeOpacity="0.12" />
        <circle cx="20" cy="20" r="5" fill="#0cc56a" className="hv-blink" />
        <text x="34" y="25" fill="white" fontSize="13" fontFamily="var(--font-poppins)" fontWeight="600">
          99.9% uptime
        </text>
      </g>
    </svg>
  );
}
