/* global React */
/* ------------------------------------------------------------------ */
/* CyberGarage — RT-Σ Coupe (original retro-futurist wedge)           */
/* ------------------------------------------------------------------ */

const FINISH_PRESETS = {
  matte: {
    name: "MATTE CARBON",
    gradId: "rtsig-matte",
    stops: [
      ["#1a1a22", 0],
      ["#0c0c12", 0.5],
      ["#1f1f28", 1],
    ],
    rim: "#1a1a22",
    detail: "#2a2a36",
    sheen: 0.04,
  },
  chrome: {
    name: "MIRROR CHROME",
    gradId: "rtsig-chrome",
    stops: [
      ["#dfe9f4", 0],
      ["#6b7c95", 0.32],
      ["#1b2334", 0.55],
      ["#8a9db8", 0.78],
      ["#f0f6ff", 1],
    ],
    rim: "#cfd8e4",
    detail: "#6b7c95",
    sheen: 0.4,
  },
  iridescent: {
    name: "IRIDESCENT",
    gradId: "rtsig-irid",
    stops: [
      ["#3a2370", 0],
      ["#7837c0", 0.25],
      ["#ff3df0", 0.5],
      ["#4cdcff", 0.78],
      ["#3a2370", 1],
    ],
    rim: "#7837c0",
    detail: "#ff3df0",
    sheen: 0.35,
  },
};

const UNDERGLOW = {
  cyan: "#4cdcff",
  magenta: "#ff3df0",
  acid: "#6affb1",
  amber: "#ffb84a",
  off: "transparent",
};

function RTSigmaCoupe({
  finish = "chrome",
  underglow = "magenta",
  rideHeight = 50,     // 0..100  (lower = lower body)
  spoilerAngle = 50,   // 0..100  (0 = flat, 100 = max tilt)
  thrust = 65,         // 0..100
  rotateWheels = true,
  engaged = false,     // true → full thruster flame
}) {
  const preset = FINISH_PRESETS[finish];
  const glow = UNDERGLOW[underglow] || UNDERGLOW.magenta;

  // Map ride height: 100 (high) → +0, 0 (low) → +14
  const rideOffset = 14 - (rideHeight / 100) * 14;
  // Spoiler tilt: -8deg to -32deg around its pivot
  const spoilerRot = -8 - (spoilerAngle / 100) * 24;
  // Thruster intensity
  const thrustOpacity = 0.25 + (thrust / 100) * 0.75;
  const thrustWidth = 30 + (thrust / 100) * 70;

  return (
    <svg viewBox="0 0 1000 420" className="cg-car-svg" xmlns="http://www.w3.org/2000/svg">
      <defs>
        {Object.values(FINISH_PRESETS).map((p) => (
          <linearGradient
            key={p.gradId}
            id={p.gradId}
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            {p.stops.map(([c, o], i) => (
              <stop key={i} offset={o} stopColor={c} />
            ))}
          </linearGradient>
        ))}

        {/* Glass gradient */}
        <linearGradient id="rtsig-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a3a5a" stopOpacity="0.9" />
          <stop offset="0.55" stopColor="#0a1424" stopOpacity="0.92" />
          <stop offset="1" stopColor="#000510" stopOpacity="0.96" />
        </linearGradient>

        {/* Underglow radial */}
        <radialGradient id="rtsig-underglow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={glow} stopOpacity="0.9" />
          <stop offset="0.5" stopColor={glow} stopOpacity="0.4" />
          <stop offset="1" stopColor={glow} stopOpacity="0" />
        </radialGradient>

        {/* Thruster flame */}
        <radialGradient id="rtsig-thrust" cx="0" cy="0.5" r="1" fx="0" fy="0.5">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="0.15" stopColor="#9cf0ff" stopOpacity="0.9" />
          <stop offset="0.4" stopColor={UNDERGLOW.cyan} stopOpacity="0.6" />
          <stop offset="0.8" stopColor="#3a2370" stopOpacity="0.2" />
          <stop offset="1" stopColor="#3a2370" stopOpacity="0" />
        </radialGradient>

        {/* Soft drop shadow */}
        <filter id="rtsig-shadow" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="3" />
        </filter>

        {/* Glow filter for underglow */}
        <filter id="rtsig-blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="8" />
        </filter>

        {/* Window highlight */}
        <linearGradient id="rtsig-glasshl" x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor="#4cdcff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#4cdcff" stopOpacity="0.18" />
          <stop offset="1" stopColor="#4cdcff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* ---------------- Underglow (sits below car, on the ground) -- */}
      <ellipse
        cx="500"
        cy="358"
        rx="380"
        ry="22"
        fill="url(#rtsig-underglow)"
        filter="url(#rtsig-blur)"
        style={{ transition: "fill 300ms" }}
      />
      <ellipse
        cx="500"
        cy="358"
        rx="320"
        ry="14"
        fill={glow}
        opacity="0.5"
        filter="url(#rtsig-blur)"
      />

      {/* Ground shadow */}
      <ellipse cx="500" cy="358" rx="350" ry="10" fill="rgba(0,0,0,0.6)" />

      {/* Thruster jets — only visible during ENGAGE */}
      {engaged && (
        <g
          transform={`translate(${880 - thrustWidth + 12}, 233)`}
          opacity={thrustOpacity}
          style={{ transition: "opacity 250ms" }}
        >
          <ellipse
            cx="0"
            cy="0"
            rx={thrustWidth}
            ry="9"
            fill="url(#rtsig-thrust)"
          />
          <ellipse
            cx="0"
            cy="20"
            rx={thrustWidth * 0.9}
            ry="7"
            fill="url(#rtsig-thrust)"
          />
        </g>
      )}

      {/* ---------------- Car body group (lifts with ride height) ---- */}
      <g
        transform={`translate(0, ${rideOffset})`}
        style={{ transition: "transform 280ms ease" }}
      >
        {/* Wheel arches / fender flares (behind wheels) */}
        <path
          d="M 178 290 Q 178 218 240 218 Q 308 218 308 290 Z"
          fill={preset.detail}
          opacity="0.55"
        />
        <path
          d="M 696 290 Q 696 220 760 220 Q 826 220 826 290 Z"
          fill={preset.detail}
          opacity="0.55"
        />

        {/* Main body silhouette — aggressive wedge coupe */}
        <path
          d="
            M 78 264
            L 78 240
            L 96 220
            L 158 207
            L 232 198
            L 400 184
            L 460 175
            L 522 108
            L 565 100
            L 638 100
            L 678 108
            L 790 152
            L 854 156
            L 872 162
            L 871 200
            L 862 234
            L 842 268
            L 818 285
            L 700 290
            L 600 290
            L 320 290
            L 220 290
            L 130 285
            L 92 274
            Z
          "
          fill={`url(#${preset.gradId})`}
          stroke="rgba(0,0,0,0.45)"
          strokeWidth="0.7"
        />

        {/* Top hood crease (along the spine of the wedge) */}
        <path
          d="M 100 222 L 165 210 L 400 192 L 460 184"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="0.7"
          fill="none"
        />
        {/* Rocker panel shadow */}
        <path
          d="M 130 274 L 220 272 L 700 274 L 830 270"
          stroke="rgba(0,0,0,0.55)"
          strokeWidth="2.5"
          fill="none"
        />
        <path
          d="M 200 252 L 700 254"
          stroke={preset.detail}
          strokeWidth="0.7"
          opacity="0.4"
          fill="none"
        />

        {/* Cabin / greenhouse — dark glass */}
        <path
          d="
            M 470 175
            L 525 110
            L 565 103
            L 638 103
            L 676 110
            L 778 152
            L 660 156
            L 530 160
            Z
          "
          fill="url(#rtsig-glass)"
          stroke="rgba(76, 220, 255, 0.22)"
          strokeWidth="0.6"
        />
        {/* Reflective glass highlight band */}
        <path
          d="M 500 145 L 580 118 L 660 115 L 720 130 L 700 138 Z"
          fill="url(#rtsig-glasshl)"
        />
        {/* Roof line accent */}
        <path
          d="M 568 104 Q 605 99 678 110"
          stroke="rgba(76, 220, 255, 0.4)"
          strokeWidth="0.6"
          fill="none"
        />
        {/* Windshield wiper (subtle) */}
        <line
          x1="480"
          y1="170"
          x2="520"
          y2="135"
          stroke="rgba(0,0,0,0.4)"
          strokeWidth="0.5"
        />

        {/* B-pillar accent */}
        <line
          x1="638"
          y1="105"
          x2="660"
          y2="156"
          stroke="rgba(0,0,0,0.4)"
          strokeWidth="0.6"
        />

        {/* Front: pop-up headlight slits (closed) */}
        <rect x="104" y="225" width="46" height="3.5" fill="#0a0a12" rx="1" />
        <rect x="106" y="225" width="42" height="1" fill={UNDERGLOW.cyan} opacity="0.7">
          <animate attributeName="opacity" values="0.75;0.25;0.75" dur="3s" repeatCount="indefinite" />
        </rect>

        {/* Front grille slit */}
        <rect x="80" y="254" width="62" height="2.5" fill="#0a0a12" rx="1" />
        <rect x="82" y="254" width="58" height="0.8" fill={glow} opacity="0.9" />

        {/* Side door cutlines */}
        <path
          d="M 395 188 L 400 270"
          stroke="rgba(0,0,0,0.4)"
          strokeWidth="0.7"
          fill="none"
        />
        <path
          d="M 545 170 L 548 256"
          stroke="rgba(0,0,0,0.3)"
          strokeWidth="0.6"
          fill="none"
        />

        {/* Door handle */}
        <rect x="445" y="220" width="22" height="2.5" fill={preset.detail} rx="1" />

        {/* Side neon strip on rocker */}
        <rect
          x="195"
          y="262"
          width="510"
          height="1.6"
          fill={glow}
          opacity="0.85"
        />
        <rect
          x="195"
          y="261"
          width="510"
          height="3.5"
          fill={glow}
          opacity="0.4"
          filter="url(#rtsig-blur)"
        />

        {/* Tail light bar */}
        <rect
          x="840"
          y="178"
          width="32"
          height="6"
          fill={UNDERGLOW.magenta}
          opacity="0.9"
        />
        <rect
          x="838"
          y="176"
          width="34"
          height="12"
          fill={UNDERGLOW.magenta}
          opacity="0.4"
          filter="url(#rtsig-blur)"
        />
        {/* Tail badge */}
        <text
          x="750"
          y="232"
          fontFamily="Space Mono, monospace"
          fontSize="9"
          fill={preset.detail}
          letterSpacing="2"
          opacity="0.7"
        >
          RT-Σ
        </text>

        {/* Diffuser fins */}
        <g fill="#0a0a12">
          <rect x="788" y="252" width="3" height="22" />
          <rect x="800" y="252" width="3" height="22" />
          <rect x="812" y="252" width="3" height="22" />
          <rect x="824" y="252" width="3" height="22" />
        </g>

        {/* Spoiler (animated) */}
        <g
          transform={`rotate(${spoilerRot} 855 158)`}
          style={{ transition: "transform 280ms ease" }}
        >
          <path
            d="M 832 156 L 925 142 L 928 152 L 838 166 Z"
            fill={`url(#${preset.gradId})`}
            stroke="rgba(0,0,0,0.5)"
            strokeWidth="0.6"
          />
          <line
            x1="832"
            y1="160"
            x2="925"
            y2="145"
            stroke={glow}
            strokeWidth="0.7"
            opacity="0.7"
          />
          <rect x="836" y="155" width="2.5" height="11" fill={preset.detail} />
          <rect x="862" y="153" width="2.5" height="11" fill={preset.detail} />
        </g>

        {/* Thruster nozzles (2 stacked at rear) */}
        <g>
          <circle cx="864" cy="216" r="10" fill="#0a0a12" stroke={preset.detail} strokeWidth="1" />
          <circle cx="864" cy="216" r="6" fill={UNDERGLOW.cyan} opacity={thrustOpacity}>
            <animate attributeName="opacity" values={`${thrustOpacity * 0.7};${thrustOpacity};${thrustOpacity * 0.7}`} dur="0.4s" repeatCount="indefinite" />
          </circle>
          <circle cx="864" cy="236" r="9" fill="#0a0a12" stroke={preset.detail} strokeWidth="1" />
          <circle cx="864" cy="236" r="5" fill={UNDERGLOW.cyan} opacity={thrustOpacity}>
            <animate attributeName="opacity" values={`${thrustOpacity};${thrustOpacity * 0.6};${thrustOpacity}`} dur="0.5s" repeatCount="indefinite" />
          </circle>
        </g>

        {/* Side intake vents */}
        <g fill="#0a0a12" opacity="0.85">
          <path d="M 660 234 L 698 234 L 702 248 L 660 248 Z" />
          <line x1="666" y1="238" x2="698" y2="238" stroke={preset.detail} strokeWidth="0.5" />
          <line x1="666" y1="242" x2="700" y2="242" stroke={preset.detail} strokeWidth="0.5" />
          <line x1="666" y1="246" x2="700" y2="246" stroke={preset.detail} strokeWidth="0.5" />
        </g>
      </g>

      {/* ---------------- Wheels (in front of body) ---------------- */}
      <Wheel cx={240} cy={295} preset={preset} glow={glow} rotating={rotateWheels} />
      <Wheel cx={760} cy={295} preset={preset} glow={glow} rotating={rotateWheels} />
    </svg>
  );
}

function Wheel({ cx, cy, preset, glow, rotating }) {
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      {/* Tire */}
      <circle r="58" fill="#08080c" />
      <circle r="58" fill="none" stroke="rgba(0,0,0,0.9)" strokeWidth="1" />
      {/* Inner rim */}
      <circle r="44" fill="#12121a" stroke={preset.rim} strokeWidth="1.2" />
      {/* Spokes */}
      <g
        fill="none"
        stroke={preset.rim}
        strokeWidth="3"
        strokeLinecap="round"
        style={
          rotating
            ? { transformOrigin: "0px 0px", animation: "cg-spin 1.2s linear infinite" }
            : undefined
        }
      >
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <line
            key={deg}
            x1="0"
            y1="-38"
            x2="0"
            y2="-10"
            transform={`rotate(${deg})`}
          />
        ))}
      </g>
      {/* Hub */}
      <circle r="8" fill={preset.rim} />
      <circle r="3" fill={glow} opacity="0.85" />
      {/* Outer neon ring */}
      <circle r="50" fill="none" stroke={glow} strokeWidth="1" opacity="0.5" />
      <style>{`@keyframes cg-spin { to { transform: rotate(360deg); } }`}</style>
    </g>
  );
}

Object.assign(window, { RTSigmaCoupe, FINISH_PRESETS, UNDERGLOW });
