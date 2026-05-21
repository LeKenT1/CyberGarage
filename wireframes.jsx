/* global React, TweaksPanel, useTweaks, TweakSection, TweakToggle, TweakRadio */
const { useState } = React;

/* ------------------------------------------------------------------ */
/* Sketchy primitives                                                 */
/* ------------------------------------------------------------------ */

const Box = ({ children, style, label, dashed, accent, className = "", ...rest }) => (
  <div
    className={`wf-box ${dashed ? "wf-dashed" : ""} ${accent ? "wf-accent" : ""} ${className}`}
    style={style}
    {...rest}
  >
    {label && <span className="wf-box-label">{label}</span>}
    {children}
  </div>
);

const Scribble = ({ lines = 3, width = "100%" }) => (
  <div className="wf-scribble" style={{ width }}>
    {Array.from({ length: lines }).map((_, i) => (
      <div
        key={i}
        className="wf-scribble-line"
        style={{ width: `${60 + ((i * 37) % 35)}%` }}
      />
    ))}
  </div>
);

const Pill = ({ children, active, accent }) => (
  <span className={`wf-pill ${active ? "wf-pill-active" : ""} ${accent ? "wf-accent" : ""}`}>
    {children}
  </span>
);

const Slider = ({ label, value = 60 }) => (
  <div className="wf-slider">
    <div className="wf-slider-head">
      <span>{label}</span>
      <span className="wf-mono">{value}%</span>
    </div>
    <div className="wf-slider-track">
      <div className="wf-slider-fill" style={{ width: `${value}%` }} />
      <div className="wf-slider-thumb" style={{ left: `${value}%` }} />
    </div>
  </div>
);

const Gauge = ({ label, value = 70, unit = "" }) => (
  <div className="wf-gauge">
    <div className="wf-gauge-label">{label}</div>
    <div className="wf-gauge-bar">
      <div className="wf-gauge-fill" style={{ width: `${value}%` }} />
    </div>
    <div className="wf-mono wf-gauge-val">
      {value}
      {unit}
    </div>
  </div>
);

const VIDEO_SRC = "uploads/Video Project 1.mp4";

const CarPlaceholder = ({ note = "looping bg video / car shot", small }) => {
  // read live tweak state via data attr on <html> so we don't have to prop-drill
  const mode =
    (typeof document !== "undefined" &&
      document.documentElement.dataset.viewport) ||
    "video-desat";
  const showVideo = mode !== "sketch";
  const desat = mode === "video-desat";

  return (
    <div
      className={`wf-car ${small ? "wf-car-sm" : ""} ${
        showVideo ? "wf-car-video" : "wf-car-sketch"
      } ${desat ? "wf-car-desat" : ""}`}
    >
      {showVideo && (
        <video
          className="wf-car-vid"
          src={VIDEO_SRC}
          autoPlay
          muted
          loop
          playsInline
        />
      )}
      {/* corner brackets */}
      <span className="wf-bracket wf-bracket-tl" />
      <span className="wf-bracket wf-bracket-tr" />
      <span className="wf-bracket wf-bracket-bl" />
      <span className="wf-bracket wf-bracket-br" />
      {!showVideo && (
        <svg
          viewBox="0 0 320 120"
          className="wf-car-svg"
          preserveAspectRatio="xMidYMid meet"
        >
          <path
            d="M20 90 Q40 60 90 55 L140 30 Q180 20 230 32 L280 55 Q300 60 305 78 L305 90 Z"
            className="wf-car-stroke"
          />
          <circle cx="80" cy="92" r="14" className="wf-car-stroke" />
          <circle cx="240" cy="92" r="14" className="wf-car-stroke" />
          <path d="M105 55 L140 38 L210 35 L240 55" className="wf-car-stroke" />
          <line x1="40" y1="78" x2="65" y2="78" className="wf-car-stroke" />
        </svg>
      )}
      <span className="wf-car-note wf-mono">{note}</span>
    </div>
  );
};

const TickerLine = () => (
  <div className="wf-ticker wf-mono">
    &gt; sys.diag :: ok &nbsp;·&nbsp; grid_42.lane_07 :: clear &nbsp;·&nbsp; plasma_cell :: 94.2% &nbsp;·&nbsp; uplink :: stable &nbsp;·&nbsp; ai.pilot :: idle &nbsp;·&nbsp; nav.route :: shibuya_loop
  </div>
);

const Sparkline = ({ label, points = "0,16 12,10 24,14 36,6 48,12 60,4 72,9" }) => (
  <div className="wf-spark">
    <div className="wf-spark-label">{label}</div>
    <svg viewBox="0 0 72 20" className="wf-spark-svg" preserveAspectRatio="none">
      <polyline points={points} className="wf-spark-line" />
    </svg>
  </div>
);

/* ------------------------------------------------------------------ */
/* Shared HUD chrome                                                  */
/* ------------------------------------------------------------------ */

const TopBar = ({ compact }) => (
  <div className={`wf-topbar ${compact ? "wf-topbar-compact" : ""}`}>
    <div className="wf-topbar-left">
      <span className="wf-logo">NEXUS_DRIVE //</span>
      <span className="wf-status">
        <span className="wf-dot" />
        <span className="wf-mono">SYSTEMS: ONLINE</span>
      </span>
    </div>
    <div className="wf-topbar-center">
      <Gauge label="SPD" value={82} unit="" />
      <Gauge label="TEMP" value={48} unit="°" />
      <Gauge label="PLSMA" value={94} unit="%" />
    </div>
    <div className="wf-topbar-right">
      <Box accent className="wf-engage">
        ▶ ENGAGE DRIVE
      </Box>
    </div>
  </div>
);

const FooterBar = () => (
  <div className="wf-footer">
    <TickerLine />
    <span className="wf-version wf-mono">v4.2.0-build_omega</span>
  </div>
);

/* ------------------------------------------------------------------ */
/* Wireframe A — Classic 3-column HUD (matches brief)                 */
/* ------------------------------------------------------------------ */

const WireframeA = () => {
  const [tab, setTab] = useState("AESTHETICS");
  return (
    <div className="wf-frame">
      <TopBar />
      <div className="wf-body wf-body-3col">
        {/* Left: Configuration Matrix */}
        <Box label="L · CONFIG MATRIX" className="wf-col">
          <div className="wf-tabs">
            {["AESTHETICS", "PERFORMANCE", "CYBERNETICS"].map((t) => (
              <button
                key={t}
                className={`wf-tab ${tab === t ? "wf-tab-active" : ""}`}
                onClick={() => setTab(t)}
              >
                {t}
              </button>
            ))}
          </div>
          {tab === "AESTHETICS" && (
            <div className="wf-stack">
              <div className="wf-sub">UNDERGLOW</div>
              <div className="wf-row">
                <Pill active accent>CYAN</Pill>
                <Pill>MGNTA</Pill>
                <Pill>ACID</Pill>
              </div>
              <div className="wf-sub">BODY FINISH</div>
              <div className="wf-row">
                <Pill>MATTE</Pill>
                <Pill active>CHROME</Pill>
                <Pill>IRID.</Pill>
              </div>
              <div className="wf-sub">DECAL PATTERN</div>
              <Scribble lines={2} />
            </div>
          )}
          {tab === "PERFORMANCE" && (
            <div className="wf-stack">
              <Slider label="SUSPENSION" value={42} />
              <Slider label="SPOILER ANGLE" value={68} />
              <Slider label="THRUSTER OUT" value={87} />
              <Slider label="DOWNFORCE" value={55} />
            </div>
          )}
          {tab === "CYBERNETICS" && (
            <div className="wf-stack">
              <div className="wf-toggle-row"><span>AI AUTOPILOT</span><span className="wf-switch wf-on" /></div>
              <div className="wf-toggle-row"><span>CLOAK DEVICE</span><span className="wf-switch" /></div>
              <div className="wf-toggle-row"><span>HUD::AMBER</span><span className="wf-switch" /></div>
              <div className="wf-toggle-row"><span>HUD::CYAN</span><span className="wf-switch wf-on" /></div>
            </div>
          )}
        </Box>

        {/* Center: Showcase */}
        <Box label="C · SHOWCASE / SCAN VIEWPORT" className="wf-col wf-col-center">
          <CarPlaceholder />
          <div className="wf-scan-meta wf-mono">
            <span>UNIT:: RT-Σ COUPE</span>
            <span>SCAN:: 87%</span>
            <span>LOCK:: CONFIRMED</span>
          </div>
        </Box>

        {/* Right: Telemetry */}
        <Box label="R · TELEMETRY + INVOICE" className="wf-col">
          <div className="wf-sub">LIVE SPECS</div>
          <Sparkline label="SPEED" />
          <Sparkline label="HANDLING" points="0,12 12,14 24,8 36,10 48,6 60,9 72,5" />
          <Sparkline label="DEFENSE" points="0,15 12,13 24,12 36,11 48,10 60,8 72,8" />
          <div className="wf-sub">INVOICE</div>
          <div className="wf-invoice wf-mono">
            <div><span>BASE_CHASSIS</span><span>₡ 84,000</span></div>
            <div><span>+ CHROME_FIN</span><span>₡ 6,200</span></div>
            <div><span>+ AI_AUTOPILOT</span><span>₡ 12,500</span></div>
            <div className="wf-invoice-total"><span>TOTAL</span><span>₡ 102,700</span></div>
          </div>
        </Box>
      </div>
      <FooterBar />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Wireframe B — Radial HUD ring around viewport                      */
/* ------------------------------------------------------------------ */

const WireframeB = () => (
  <div className="wf-frame">
    <TopBar compact />
    <div className="wf-body wf-body-radial">
      <div className="wf-radial-stage">
        <CarPlaceholder note="full-bleed scan / car video" />

        {/* radial nodes */}
        <Box className="wf-node wf-node-tl" label="◐ AESTHETICS">
          <div className="wf-row wf-row-tight">
            <Pill active accent>CYN</Pill><Pill>MAG</Pill><Pill>ACD</Pill>
          </div>
          <Scribble lines={2} />
        </Box>

        <Box className="wf-node wf-node-tr" label="◑ CYBERNETICS">
          <div className="wf-toggle-row"><span>AUTOPILOT</span><span className="wf-switch wf-on" /></div>
          <div className="wf-toggle-row"><span>CLOAK</span><span className="wf-switch" /></div>
        </Box>

        <Box className="wf-node wf-node-l" label="◓ FINISH">
          <Pill>MATTE</Pill>
          <Pill active>CHROME</Pill>
          <Pill>IRID</Pill>
        </Box>

        <Box className="wf-node wf-node-r" label="◒ TELEMETRY">
          <Sparkline label="SPD" />
          <Sparkline label="HND" points="0,12 12,8 24,10 36,6 48,9 60,5 72,7" />
        </Box>

        <Box className="wf-node wf-node-bl" label="◐ PERFORMANCE">
          <Slider label="SUSP" value={42} />
          <Slider label="THRUST" value={87} />
        </Box>

        <Box className="wf-node wf-node-br" label="◑ INVOICE">
          <div className="wf-invoice wf-mono wf-invoice-tight">
            <div><span>BASE</span><span>84.0k</span></div>
            <div><span>+ CHROME</span><span>6.2k</span></div>
            <div className="wf-invoice-total"><span>TOT</span><span>102.7k</span></div>
          </div>
        </Box>

        {/* radial scan ring */}
        <div className="wf-ring" />
        <div className="wf-ring wf-ring-2" />
      </div>
    </div>
    <FooterBar />
  </div>
);

/* ------------------------------------------------------------------ */
/* Wireframe C — Bottom-drawer / full-bleed viewport                  */
/* ------------------------------------------------------------------ */

const WireframeC = () => {
  const [tab, setTab] = useState("AESTHETICS");
  return (
    <div className="wf-frame">
      <TopBar />
      <div className="wf-body wf-body-stack">
        {/* hero / viewport */}
        <div className="wf-hero">
          <CarPlaceholder note="hero · full-bleed drive footage" />
          <div className="wf-hero-overlay-l wf-mono">
            <div className="wf-sub">UNIT</div>
            <div className="wf-big">RT-Σ COUPE</div>
            <div className="wf-mini">retro-futurist · 2-door · twin thruster</div>
          </div>
          <div className="wf-hero-overlay-r wf-mono">
            <Sparkline label="SPD" />
            <Sparkline label="HND" points="0,12 12,8 24,10 36,6 48,9 60,5 72,7" />
            <Sparkline label="DEF" points="0,15 12,13 24,12 36,11 48,10 60,8 72,8" />
          </div>
        </div>

        {/* bottom drawer */}
        <div className="wf-drawer">
          <div className="wf-drawer-tabs">
            {["AESTHETICS", "PERFORMANCE", "CYBERNETICS", "INVOICE"].map((t) => (
              <button
                key={t}
                className={`wf-tab ${tab === t ? "wf-tab-active" : ""}`}
                onClick={() => setTab(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="wf-drawer-body">
            {tab === "AESTHETICS" && (
              <>
                <Box label="UNDERGLOW" className="wf-card">
                  <div className="wf-row"><Pill active accent>CYAN</Pill><Pill>MGNTA</Pill><Pill>ACID</Pill></div>
                </Box>
                <Box label="FINISH" className="wf-card">
                  <div className="wf-row"><Pill>MATTE</Pill><Pill active>CHROME</Pill><Pill>IRID.</Pill></div>
                </Box>
                <Box label="DECAL" className="wf-card"><Scribble lines={3} /></Box>
                <Box label="WHEELS" className="wf-card"><Scribble lines={2} /></Box>
              </>
            )}
            {tab === "PERFORMANCE" && (
              <>
                <Box label="SUSPENSION" className="wf-card"><Slider label="HEIGHT" value={42} /></Box>
                <Box label="SPOILER" className="wf-card"><Slider label="ANGLE" value={68} /></Box>
                <Box label="THRUSTER" className="wf-card"><Slider label="OUTPUT" value={87} /></Box>
                <Box label="DOWNFORCE" className="wf-card"><Slider label="kN" value={55} /></Box>
              </>
            )}
            {tab === "CYBERNETICS" && (
              <>
                <Box label="AI PILOT" className="wf-card"><div className="wf-toggle-row"><span>ENGAGE</span><span className="wf-switch wf-on" /></div></Box>
                <Box label="CLOAK" className="wf-card"><div className="wf-toggle-row"><span>ACTIVE</span><span className="wf-switch" /></div></Box>
                <Box label="HUD SCHEME" className="wf-card"><div className="wf-row"><Pill active accent>CYAN</Pill><Pill>AMBER</Pill><Pill>PINK</Pill></div></Box>
                <Box label="VOICE" className="wf-card"><Scribble lines={2} /></Box>
              </>
            )}
            {tab === "INVOICE" && (
              <Box label="SPEC SHEET" className="wf-card wf-card-wide">
                <div className="wf-invoice wf-mono">
                  <div><span>BASE_CHASSIS</span><span>₡ 84,000</span></div>
                  <div><span>+ CHROME_FIN</span><span>₡ 6,200</span></div>
                  <div><span>+ CYAN_UNDERGLOW</span><span>₡ 1,800</span></div>
                  <div><span>+ AI_AUTOPILOT</span><span>₡ 12,500</span></div>
                  <div className="wf-invoice-total"><span>TOTAL</span><span>₡ 104,500</span></div>
                </div>
              </Box>
            )}
          </div>
        </div>
      </div>
      <FooterBar />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Wireframe D — Corner-anchored modular pods                         */
/* ------------------------------------------------------------------ */

const WireframeD = () => (
  <div className="wf-frame">
    <div className="wf-corner-top">
      <span className="wf-logo">NEXUS_DRIVE //</span>
      <span className="wf-status"><span className="wf-dot" /><span className="wf-mono">ONLINE</span></span>
      <span className="wf-mono wf-spacer">·</span>
      <span className="wf-mono">320 KM/H · 78°C · 94%</span>
      <Box accent className="wf-engage wf-engage-sm">▶ ENGAGE</Box>
    </div>

    <div className="wf-body wf-body-pods">
      <CarPlaceholder note="cinematic plate · 100% width" />

      {/* TL pod */}
      <Box className="wf-pod wf-pod-tl" label="// AESTHETICS">
        <div className="wf-sub">UNDERGLOW</div>
        <div className="wf-row wf-row-tight">
          <Pill active accent>CYN</Pill><Pill>MAG</Pill><Pill>ACD</Pill>
        </div>
        <div className="wf-sub">FINISH</div>
        <div className="wf-row wf-row-tight">
          <Pill>MAT</Pill><Pill active>CHR</Pill><Pill>IRD</Pill>
        </div>
      </Box>

      {/* BL pod */}
      <Box className="wf-pod wf-pod-bl" label="// PERFORMANCE">
        <Slider label="SUSP" value={42} />
        <Slider label="SPOILER" value={68} />
        <Slider label="THRUST" value={87} />
      </Box>

      {/* TR pod */}
      <Box className="wf-pod wf-pod-tr wf-accent-2" label="// CYBERNETICS">
        <div className="wf-toggle-row"><span>AUTOPILOT</span><span className="wf-switch wf-on" /></div>
        <div className="wf-toggle-row"><span>CLOAK</span><span className="wf-switch" /></div>
        <div className="wf-toggle-row"><span>HUD::CYAN</span><span className="wf-switch wf-on" /></div>
      </Box>

      {/* BR pod */}
      <Box className="wf-pod wf-pod-br wf-accent-2" label="// TELEMETRY">
        <Sparkline label="SPD" />
        <Sparkline label="HND" points="0,12 12,8 24,10 36,6 48,9 60,5 72,7" />
        <div className="wf-invoice wf-mono wf-invoice-tight">
          <div><span>TOTAL</span><span>₡ 102.7k</span></div>
        </div>
      </Box>

      {/* center crosshair */}
      <div className="wf-crosshair">
        <span className="wf-bracket wf-bracket-tl" />
        <span className="wf-bracket wf-bracket-tr" />
        <span className="wf-bracket wf-bracket-bl" />
        <span className="wf-bracket wf-bracket-br" />
        <span className="wf-mono wf-crosshair-label">SCAN LOCK</span>
      </div>
    </div>

    <div className="wf-footer wf-footer-pods">
      <TickerLine />
      <span className="wf-version wf-mono">v4.2.0-build_omega</span>
    </div>
  </div>
);

/* ------------------------------------------------------------------ */
/* App                                                                */
/* ------------------------------------------------------------------ */

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "duo",
  "showAccent": true,
  "showAnnotations": true,
  "viewport": "video-desat"
}/*EDITMODE-END*/;

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  // apply accent + annotation toggles via data attrs on root
  React.useEffect(() => {
    document.documentElement.dataset.accent = t.showAccent ? t.accent : "none";
    document.documentElement.dataset.annotations = t.showAnnotations ? "on" : "off";
    document.documentElement.dataset.viewport = t.viewport;
  }, [t.accent, t.showAccent, t.showAnnotations, t.viewport]);

  const W = 1280;
  const H = 800;

  return (
    <>
      <DesignCanvas defaultTitle="CYBERGARAGE · wireframe sweep">
        <DCSection id="layouts" title="LAYOUT EXPLORATIONS">
          <DCArtboard id="a" label="A · classic 3-column HUD" width={W} height={H}>
            <WireframeA />
          </DCArtboard>
          <DCArtboard id="b" label="B · radial HUD ring" width={W} height={H}>
            <WireframeB />
          </DCArtboard>
          <DCArtboard id="c" label="C · full-bleed + bottom drawer" width={W} height={H}>
            <WireframeC />
          </DCArtboard>
          <DCArtboard id="d" label="D · corner-anchored pods" width={W} height={H}>
            <WireframeD />
          </DCArtboard>
        </DCSection>
      </DesignCanvas>

      <TweaksPanel title="Tweaks">
        <TweakSection title="Accent">
          <TweakToggle
            label="Show accent color"
            value={t.showAccent}
            onChange={(v) => setTweak("showAccent", v)}
          />
          <TweakRadio
            label="Accent hue"
            value={t.accent}
            onChange={(v) => setTweak("accent", v)}
            options={[
              { value: "duo", label: "Mag + Cyan" },
              { value: "magenta", label: "Magenta" },
              { value: "cyan", label: "Cyan" },
            ]}
          />
        </TweakSection>
        <TweakSection title="Annotations">
          <TweakToggle
            label="Show region labels"
            value={t.showAnnotations}
            onChange={(v) => setTweak("showAnnotations", v)}
          />
        </TweakSection>
        <TweakSection title="Viewport">
          <TweakRadio
            label="Center showcase"
            value={t.viewport}
            onChange={(v) => setTweak("viewport", v)}
            options={[
              { value: "sketch", label: "Sketch" },
              { value: "video-desat", label: "Video (desat)" },
              { value: "video", label: "Video (full)" },
            ]}
          />
        </TweakSection>
      </TweaksPanel>
    </>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
