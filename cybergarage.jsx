/* global React, ReactDOM, RTSigmaCoupe, UNDERGLOW, TweaksPanel, useTweaks, TweakSection, TweakColor, TweakRadio, TweakToggle, TweakSlider, CGSound */

const S = (() => {
  const noop = () => {};
  const proxy = {
    click: noop, toggle: noop, slider: noop, chip: noop,
    chargeStart: noop, engageBoom: noop, exit: noop, hover: noop,
    init: noop, setMute: noop, setVolume: noop,
  };
  return new Proxy(proxy, {
    get(_, k) {
      return (window.CGSound && window.CGSound[k]) || proxy[k];
    },
  });
})();

const { useState, useEffect, useRef, useMemo } = React;

/* =============================================================== */
/* Tokens / pricing                                                 */
/* =============================================================== */

const BASE_PRICE = 84000;
const UPGRADE_PRICES = {
  finish_chrome: 6200,
  finish_iridescent: 14800,
  finish_matte: 0,
  underglow_cyan: 1200,
  underglow_magenta: 1800,
  underglow_acid: 1600,
  underglow_amber: 1400,
  underglow_off: 0,
  ai_autopilot: 12500,
  cloak: 18900,
  hud_pkg: 2400,
};

const formatCash = (n) => "₡ " + n.toLocaleString("en-US");

/* =============================================================== */
/* Vitals (top bar live values)                                     */
/* =============================================================== */

function useVitals(driving) {
  const [v, setV] = useState({ spd: 320, temp: 78, plasma: 94 });
  useEffect(() => {
    const t = setInterval(() => {
      setV((p) => ({
        spd: driving
          ? Math.max(180, Math.min(420, p.spd + (Math.random() - 0.4) * 8))
          : Math.max(0, Math.min(8, p.spd + (Math.random() - 0.5) * 1.2)),
        temp: Math.max(60, Math.min(95, p.temp + (Math.random() - 0.5) * 1.4)),
        plasma: Math.max(70, Math.min(99, p.plasma + (Math.random() - 0.55) * 0.4)),
      }));
    }, driving ? 120 : 800);
    return () => clearInterval(t);
  }, [driving]);
  // When driving boots, snap to high speed quickly
  useEffect(() => {
    if (driving) setV((p) => ({ ...p, spd: 220 }));
    else setV((p) => ({ ...p, spd: 0 }));
  }, [driving]);
  return v;
}

/* =============================================================== */
/* TOP HUD bar                                                      */
/* =============================================================== */

function TopBar({ vitals, onEngage }) {
  return (
    <div className="cg-top" data-screen-label="hud-top">
      <div className="cg-brand">
        <div className="cg-logo">
          NEXUS<em>_</em>DRIVE <span style={{ color: "var(--ink-faint)", marginLeft: 6 }}>//</span>
        </div>
        <button
          className="cg-status cg-status-btn"
          onClick={() => S.chip()}
          title="ping system diagnostics"
          aria-label="ping system"
        >
          <span className="cg-status-dot" />
          <span style={{ color: "var(--signal)" }}>SYSTEMS</span>
          <span style={{ color: "var(--ink-faint)" }}>:</span>
          <span>ONLINE</span>
        </button>
      </div>

      <div className="cg-vitals">
        <Vital label="SPD" val={Math.round(vitals.spd)} unit="km/h" pct={vitals.spd / 5} />
        <Vital label="CORE" val={Math.round(vitals.temp)} unit="°C" pct={vitals.temp} warn={vitals.temp > 85} />
        <Vital label="PLSMA" val={Math.round(vitals.plasma)} unit="%" pct={vitals.plasma} pink />
      </div>

      <button className="cg-engage" onClick={onEngage}>
        ENGAGE DRIVE
      </button>
    </div>
  );
}

function Vital({ label, val, unit, pct, warn, pink }) {
  return (
    <div className={`cg-vital ${warn ? "warn" : ""} ${pink ? "pink" : ""}`}>
      <span className="cg-vital-label">{label}</span>
      <div className="cg-vital-bar">
        <div className="cg-vital-fill" style={{ width: `${Math.max(2, Math.min(100, pct))}%` }} />
      </div>
      <span className="cg-vital-val">
        {val}
        <span style={{ color: "var(--ink-faint)", fontSize: 9, marginLeft: 3 }}>{unit}</span>
      </span>
    </div>
  );
}

/* =============================================================== */
/* AESTHETICS POD (top-left, magenta)                               */
/* =============================================================== */

function AestheticsPod({ cfg, set }) {
  return (
    <div className="cg-pod cg-pod-tl magenta" data-screen-label="pod-aesthetics">
      <div className="cg-pod-header">
        <span className="cg-pod-title">// Aesthetics</span>
        <span className="cg-pod-id">MOD.01</span>
      </div>

      <div className="cg-pod-section">
        <div className="cg-pod-section-label">Underglow</div>
        <div className="cg-chips">
          {[
            ["cyan", "CYN"],
            ["magenta", "MAG"],
            ["acid", "ACD"],
            ["amber", "AMB"],
            ["off", "OFF"],
          ].map(([k, l]) => (
            <button
              key={k}
              className={`cg-chip ${cfg.underglow === k ? "active" : ""}`}
              onClick={() => { S.chip(); set("underglow", k); }}
            >
              {k !== "off" && (
                <span
                  className="cg-swatch"
                  style={{
                    background: UNDERGLOW[k],
                    boxShadow: `0 0 8px ${UNDERGLOW[k]}`,
                  }}
                />
              )}
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="cg-pod-section">
        <div className="cg-pod-section-label">Body Finish</div>
        <div className="cg-chips">
          {[
            ["matte", "MATTE", "#1a1a22"],
            ["chrome", "CHROME", "linear-gradient(135deg,#dfe9f4,#6b7c95)"],
            ["iridescent", "IRID.", "linear-gradient(135deg,#ff3df0,#4cdcff)"],
          ].map(([k, l, sw]) => (
            <button
              key={k}
              className={`cg-chip ${cfg.finish === k ? "active" : ""}`}
              onClick={() => { S.chip(); set("finish", k); }}
            >
              <span className="cg-swatch" style={{ background: sw }} />
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="cg-pod-section">
        <div className="cg-pod-section-label">Decal Set</div>
        <div className="cg-chips">
          {[
            ["clean", "NONE"],
            ["stripe", "STR"],
            ["glitch", "GLT"],
          ].map(([k, l]) => (
            <button
              key={k}
              className={`cg-chip ${cfg.decal === k ? "active" : ""}`}
              onClick={() => { S.chip(); set("decal", k); }}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =============================================================== */
/* PERFORMANCE POD (bottom-left, magenta)                           */
/* =============================================================== */

function PerformancePod({ cfg, set }) {
  return (
    <div className="cg-pod cg-pod-bl magenta" data-screen-label="pod-performance">
      <div className="cg-pod-header">
        <span className="cg-pod-title">// Performance</span>
        <span className="cg-pod-id">MOD.02</span>
      </div>

      <Slider label="Suspension Height" v={cfg.ride} onChange={(v) => set("ride", v)} unit="cm" />
      <Slider label="Spoiler Angle" v={cfg.spoiler} onChange={(v) => set("spoiler", v)} unit="°" />
      <Slider label="Thruster Output" v={cfg.thrust} onChange={(v) => set("thrust", v)} unit="kN" />
      <Slider label="Downforce" v={cfg.downforce} onChange={(v) => set("downforce", v)} unit="kg" />
    </div>
  );
}

function Slider({ label, v, onChange, unit }) {
  return (
    <div className="cg-slider" style={{ marginTop: 12 }}>
      <div className="cg-slider-head">
        <span>{label}</span>
        <span>
          {v}
          <span style={{ color: "var(--ink-faint)", fontSize: 9, marginLeft: 4 }}>{unit}</span>
        </span>
      </div>
      <div
        className="cg-slider-track"
        onPointerDown={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          let lastTick = 0;
          const upd = (cx) => {
            const p = Math.max(0, Math.min(100, ((cx - rect.left) / rect.width) * 100));
            const r = Math.round(p);
            if (Math.abs(r - lastTick) >= 2) { S.slider(); lastTick = r; }
            onChange(r);
          };
          upd(e.clientX);
          const m = (ev) => upd(ev.clientX);
          const u = () => {
            window.removeEventListener("pointermove", m);
            window.removeEventListener("pointerup", u);
          };
          window.addEventListener("pointermove", m);
          window.addEventListener("pointerup", u);
        }}
      >
        <div className="cg-slider-fill" style={{ width: `${v}%` }} />
      </div>
    </div>
  );
}

/* =============================================================== */
/* CYBERNETICS POD (top-right, cyan)                                */
/* =============================================================== */

function CyberneticsPod({ cfg, set }) {
  return (
    <div className="cg-pod cg-pod-tr" data-screen-label="pod-cybernetics">
      <div className="cg-pod-header">
        <span className="cg-pod-title">// Cybernetics</span>
        <span className="cg-pod-id">MOD.03</span>
      </div>

      <div className="cg-pod-section">
        <Toggle
          label="AI Autopilot"
          meta="L4 / cortex_sync"
          on={cfg.autopilot}
          onChange={(v) => set("autopilot", v)}
        />
        <Toggle
          label="Cloak Device"
          meta="phase_dampener"
          on={cfg.cloak}
          onChange={(v) => set("cloak", v)}
        />
        <Toggle
          label="Holo Plates"
          meta="rotating_id"
          on={cfg.holoplates}
          onChange={(v) => set("holoplates", v)}
        />
      </div>

      <div className="cg-pod-section">
        <div className="cg-pod-section-label">HUD Scheme</div>
        <div className="cg-chips">
          {[
            ["cyan", "CYAN"],
            ["magenta", "MAG"],
            ["amber", "AMBER"],
          ].map(([k, l]) => (
            <button
              key={k}
              className={`cg-chip ${cfg.hud === k ? "active" : ""}`}
              onClick={() => { S.chip(); set("hud", k); }}
            >
              <span
                className="cg-swatch"
                style={{ background: UNDERGLOW[k], boxShadow: `0 0 8px ${UNDERGLOW[k]}` }}
              />
              {l}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Toggle({ label, meta, on, onChange }) {
  return (
    <div className="cg-toggle" onClick={() => { S.toggle(!on); onChange(!on); }}>
      <div>
        <span className="cg-toggle-label">{label}</span>
        <span className="cg-toggle-meta">  {meta}</span>
      </div>
      <div className={`cg-switch ${on ? "on" : ""}`} role="switch" aria-checked={on} />
    </div>
  );
}

/* =============================================================== */
/* TELEMETRY POD (bottom-right, cyan)                               */
/* =============================================================== */

function useSparkSeries(driving, base, jitter = 8) {
  const [pts, setPts] = useState(() =>
    Array.from({ length: 24 }, () => base + (Math.random() - 0.5) * jitter)
  );
  useEffect(() => {
    const t = setInterval(() => {
      setPts((prev) => {
        const next = prev.slice(1);
        const last = prev[prev.length - 1];
        const drift = driving ? (Math.random() - 0.4) * jitter : (Math.random() - 0.5) * jitter * 0.4;
        next.push(Math.max(2, Math.min(28, last + drift)));
        return next;
      });
    }, driving ? 200 : 600);
    return () => clearInterval(t);
  }, [driving, jitter]);
  return pts;
}

function TelemetryPod({ cfg, total, driving }) {
  const speedSeries = useSparkSeries(driving, 14, 6);
  const handlingSeries = useSparkSeries(driving, 12, 5);

  // Derived stats from config
  const stats = useMemo(() => {
    const thrust = cfg.thrust;
    const ride = cfg.ride;
    const spoiler = cfg.spoiler;
    const speedScore = Math.round(40 + thrust * 0.55 + (spoiler * 0.1));
    const handlingScore = Math.round(50 + (100 - ride) * 0.3 + spoiler * 0.25);
    const defenseScore = Math.round(60 + (cfg.cloak ? 12 : 0) + (cfg.autopilot ? 6 : 0));
    return { speedScore, handlingScore, defenseScore };
  }, [cfg]);

  return (
    <div className="cg-pod cg-pod-br" data-screen-label="pod-telemetry">
      <div className="cg-pod-header">
        <span className="cg-pod-title">// Telemetry</span>
        <span className="cg-pod-id">DAT.04</span>
      </div>

      <Sparkline label="THRUST CURVE" points={speedSeries} val={stats.speedScore} />
      <Sparkline label="LATERAL G" points={handlingSeries} val={stats.handlingScore} />

      <div className="cg-pod-section">
        <div className="cg-pod-section-label">Spec Stats</div>
        <Stat label="SPEED" val={stats.speedScore} />
        <Stat label="HANDLING" val={stats.handlingScore} />
        <Stat label="DEFENSE" val={stats.defenseScore} />
      </div>

      <div className="cg-pod-section">
        <div className="cg-pod-section-label">Build Invoice</div>
        <div className="cg-invoice">
          <div className="cg-invoice-row">
            <span>BASE_CHASSIS</span>
            <span>{formatCash(BASE_PRICE)}</span>
          </div>
          {cfg.finish !== "matte" && (
            <div className="cg-invoice-row">
              <span>+ FINISH:{cfg.finish.toUpperCase()}</span>
              <span>{formatCash(UPGRADE_PRICES[`finish_${cfg.finish}`])}</span>
            </div>
          )}
          {cfg.underglow !== "off" && (
            <div className="cg-invoice-row">
              <span>+ UGLOW:{cfg.underglow.toUpperCase()}</span>
              <span>{formatCash(UPGRADE_PRICES[`underglow_${cfg.underglow}`])}</span>
            </div>
          )}
          {cfg.autopilot && (
            <div className="cg-invoice-row">
              <span>+ AI_AUTOPILOT</span>
              <span>{formatCash(UPGRADE_PRICES.ai_autopilot)}</span>
            </div>
          )}
          {cfg.cloak && (
            <div className="cg-invoice-row">
              <span>+ CLOAK_DEVICE</span>
              <span>{formatCash(UPGRADE_PRICES.cloak)}</span>
            </div>
          )}
          <div className="cg-invoice-row total">
            <span>TOTAL</span>
            <span>{formatCash(total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Sparkline({ label, points, val }) {
  const path = points
    .map((y, i) => `${i === 0 ? "M" : "L"} ${(i * 100) / (points.length - 1)} ${30 - y}`)
    .join(" ");
  return (
    <div className="cg-spark">
      <div className="cg-spark-head">
        <span>{label}</span>
        <span>{val}</span>
      </div>
      <svg className="cg-spark-svg" viewBox="0 0 100 30" preserveAspectRatio="none">
        <path d={path} className="cg-spark-line" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

function Stat({ label, val }) {
  return (
    <div className="cg-stat">
      <span className="cg-stat-label">{label}</span>
      <div className="cg-stat-bar">
        <div className="cg-stat-fill" style={{ width: `${Math.min(100, val)}%` }} />
      </div>
      <span className="cg-stat-val">{val}</span>
    </div>
  );
}

/* =============================================================== */
/* CENTER scan viewport with the car                                */
/* =============================================================== */

const FINISH_FILTERS = {
  matte: "saturate(0) contrast(1.1) brightness(0.82)",
  chrome: "contrast(1.18) brightness(1.06) saturate(0.5)",
  iridescent: "saturate(1.8) brightness(1.05)",
};

function CarPhoto({ cfg }) {
  // Map ride height (0..100) → +28..0px translateY (low ride = high translate)
  const rideOffset = 28 - (cfg.ride / 100) * 28;
  // Spoiler angle (0..100) tilts the whole car back a fraction
  const spoilerTilt = (cfg.spoiler / 100) * 2.5; // 0..2.5deg
  const glowColor = UNDERGLOW[cfg.underglow] || UNDERGLOW.magenta;
  const thrustOpacity = 0.2 + (cfg.thrust / 100) * 0.8;
  const thrustScale = 0.8 + (cfg.thrust / 100) * 0.8;
  // Downforce widens the ground shadow and pulls the car visually closer to ground
  const downforceScale = 0.85 + (cfg.downforce / 100) * 0.5;
  const isIrid = cfg.finish === "iridescent";

  return (
    <div className={`cg-photo ${cfg.cloak ? "cloaked" : ""} ${cfg.autopilot ? "autopilot" : ""}`}>
      {/* AI Autopilot scanning rings */}
      {cfg.autopilot && (
        <div className="cg-photo-autopilot" aria-hidden="true">
          <span className="cg-autopilot-ring" />
          <span className="cg-autopilot-ring delay-1" />
          <span className="cg-autopilot-badge">AI · AUTOPILOT</span>
        </div>
      )}

      {/* Holo plate hologram beneath the car */}
      {cfg.holoplates && (
        <div className="cg-photo-plate" aria-hidden="true">
          <span>NX-Σ·{cfg.finish.slice(0, 3).toUpperCase()}·204</span>
        </div>
      )}

      {/* Underglow */}
      <div
        className="cg-photo-glow"
        style={{
          background: `radial-gradient(ellipse, ${glowColor} 0%, ${glowColor}99 30%, transparent 70%)`,
          opacity: cfg.underglow === "off" ? 0 : 0.85,
          transform: `scaleX(${downforceScale})`,
        }}
      />
      {/* Ground shadow — widens with downforce */}
      <div
        className="cg-photo-shadow"
        style={{
          transform: `scaleX(${downforceScale}) scaleY(${0.7 + cfg.downforce / 200})`,
          opacity: 0.55 + cfg.downforce / 250,
        }}
      />

      {/* Thruster bloom (rear-right) — scales + brightens with output */}
      <div
        className="cg-photo-thrust"
        style={{
          opacity: thrustOpacity,
          background: `radial-gradient(ellipse, ${UNDERGLOW.cyan} 0%, ${UNDERGLOW.cyan}66 35%, transparent 75%)`,
          transform: `scale(${thrustScale})`,
        }}
      />
      {/* Secondary thrust streak — only visible at high output */}
      {cfg.thrust > 30 && (
        <div
          className="cg-photo-thrust-streak"
          style={{
            opacity: (cfg.thrust - 30) / 70,
            background: `linear-gradient(270deg, transparent, ${UNDERGLOW.cyan}, transparent)`,
          }}
        />
      )}

      {/* The car image */}
      <div
        className={`cg-photo-img ${isIrid ? "iridescent" : ""} ${cfg.decal !== "clean" ? "decal-" + cfg.decal : ""}`}
        style={{
          filter: FINISH_FILTERS[cfg.finish],
          transform: `translateY(${rideOffset}px) rotate(${-spoilerTilt}deg)`,
        }}
      >
        <img src="assets/cybercar.png" alt="" draggable="false" />
        {isIrid && <div className="cg-photo-irid-overlay" />}
        {cfg.decal === "stripe" && <div className="cg-photo-decal cg-photo-decal-stripe" />}
        {cfg.decal === "glitch" && <div className="cg-photo-decal cg-photo-decal-glitch" />}
        {cfg.cloak && <div className="cg-photo-cloak" />}
      </div>

      {/* Side neon strip aligned with rocker */}
      <div
        className="cg-photo-neon"
        style={{
          background: `linear-gradient(90deg, transparent, ${glowColor} 12%, ${glowColor} 88%, transparent)`,
          boxShadow: `0 0 18px ${glowColor}, 0 0 6px ${glowColor}`,
          opacity: cfg.underglow === "off" ? 0 : 0.7,
        }}
      />
    </div>
  );
}

function ScanViewport({ cfg, useSvg }) {
  return (
    <div className="cg-stage-center" data-screen-label="scan-viewport">
      <div className="cg-car-wrap">
        <div className="cg-scan-brackets">
          <span className="cg-bracket cg-bracket-tl" />
          <span className="cg-bracket cg-bracket-tr" />
          <span className="cg-bracket cg-bracket-bl" />
          <span className="cg-bracket cg-bracket-br" />
        </div>
        <div className="cg-scan-line" />
        {useSvg ? (
          <RTSigmaCoupe
            finish={cfg.finish}
            underglow={cfg.underglow}
            rideHeight={cfg.ride}
            spoilerAngle={cfg.spoiler}
            thrust={cfg.thrust}
          />
        ) : (
          <CarPhoto cfg={cfg} />
        )}
        <div className="cg-scan-meta">
          <span>UNIT<b>RT-Σ COUPE</b></span>
          <span>FRAME<b>NX-{cfg.finish.slice(0, 3).toUpperCase()}-204</b></span>
          <span>SCAN<b>0.87</b></span>
          <span>LOCK<b>CONFIRMED</b></span>
        </div>
      </div>
    </div>
  );
}

/* =============================================================== */
/* Audio hint (briefly appears before first user gesture)           */
/* =============================================================== */

function AudioHint() {
  const [show, setShow] = useState(true);
  useEffect(() => {
    const onGesture = () => setShow(false);
    window.addEventListener("pointerdown", onGesture, { once: true });
    const t = setTimeout(() => setShow(false), 5000);
    return () => clearTimeout(t);
  }, []);
  if (!show) return null;
  return (
    <div className="cg-audio-hint">
      ◐ CLICK TO BOOT AUDIO SYNTH
    </div>
  );
}

/* =============================================================== */
/* AUDIO PLAYER                                                     */
/* =============================================================== */

const TRACKS = [
  { src: "assets/audio/01-golden-dawn.mp3",     title: "Golden Dawn",     artist: "Marvel83'",   tone: "magenta" },
  { src: "assets/audio/02-remember-when.mp3",   title: "Remember When",   artist: "Marvel83'",   tone: "cyan" },
  { src: "assets/audio/03-crystalex.mp3",       title: "Crystalex",       artist: "Marvel83'",   tone: "magenta" },
  { src: "assets/audio/04-west-side-story.mp3", title: "West Side Story", artist: "Marvel83'",   tone: "cyan" },
  { src: "assets/audio/05-star-eater.mp3",      title: "Star Eater",      artist: "Star Eater",  tone: "magenta" },
  { src: "assets/audio/06-twisted-getaway.mp3", title: "Twisted Getaway", artist: "Neon Nox · Powernerd", tone: "cyan" },
  { src: "assets/audio/07-midnight-outrun.mp3", title: "Midnight Outrun", artist: "Synth Pop '25", tone: "magenta" },
];

function fmtTime(s) {
  if (!isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${r.toString().padStart(2, "0")}`;
}

function AudioPlayer() {
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [open, setOpen] = useState(false);
  const [vol, setVol] = useState(() => {
    const saved = parseFloat(localStorage.getItem("cg-vol"));
    return isFinite(saved) ? saved : 0.35;
  });
  const [volOpen, setVolOpen] = useState(false);
  const ref = useRef(null);

  // Persist + apply volume
  useEffect(() => {
    if (ref.current) ref.current.volume = vol;
    localStorage.setItem("cg-vol", String(vol));
  }, [vol]);

  // Auto-start on first user gesture (browser autoplay policy)
  useEffect(() => {
    const start = () => {
      setPlaying(true);
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("keydown", start);
    };
    window.addEventListener("pointerdown", start, { once: true });
    window.addEventListener("keydown", start, { once: true });
    return () => {
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("keydown", start);
    };
  }, []);

  // When track index changes, swap source and auto-play if we were playing
  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    a.src = TRACKS[idx].src;
    a.load();
    if (playing) {
      const p = a.play();
      if (p && p.catch) p.catch(() => {});
    }
  }, [idx]);

  // Sync play/pause + mute synth ambient when track plays
  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    if (playing) {
      const p = a.play();
      if (p && p.catch) p.catch(() => {});
      if (window.CGSound) window.CGSound.setMusicMute(true);
    } else {
      a.pause();
      if (window.CGSound) window.CGSound.setMusicMute(false);
    }
  }, [playing]);

  const t = TRACKS[idx];
  const pct = duration > 0 ? (time / duration) * 100 : 0;
  const accent = t.tone;

  return (
    <div className={`cg-player ${accent}`} data-screen-label="audio-player">
      <audio
        ref={ref}
        preload="metadata"
        onTimeUpdate={(e) => setTime(e.target.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.target.duration)}
        onEnded={() => setIdx((i) => (i + 1) % TRACKS.length)}
      />

      {/* Album swatch */}
      <button
        className="cg-player-art"
        onClick={() => setOpen((o) => !o)}
        aria-label="open playlist"
        title="playlist"
      >
        <span className={`cg-player-eq ${playing ? "playing" : ""}`}>
          <i /><i /><i /><i />
        </span>
      </button>

      {/* Meta + progress */}
      <div className="cg-player-meta">
        <div className="cg-player-titlerow">
          <span className="cg-player-title" title={t.title}>{t.title}</span>
          <span className="cg-player-time">
            {fmtTime(time)} <span style={{opacity: 0.5}}>/</span> {fmtTime(duration)}
          </span>
        </div>
        <div className="cg-player-artist">{t.artist}</div>
      </div>

      {/* Controls */}
      <div className="cg-player-ctrls">
        <button
          className="cg-player-btn"
          onClick={() => {
            S.click();
            setIdx((i) => (i - 1 + TRACKS.length) % TRACKS.length);
          }}
          aria-label="previous"
        >
          ◀◀
        </button>
        <button
          className={`cg-player-btn play ${playing ? "active" : ""}`}
          onClick={() => {
            S.click();
            setPlaying((p) => !p);
          }}
          aria-label={playing ? "pause" : "play"}
        >
          {playing ? "▮▮" : "▶"}
        </button>
        <button
          className="cg-player-btn"
          onClick={() => {
            S.click();
            setIdx((i) => (i + 1) % TRACKS.length);
          }}
          aria-label="next"
        >
          ▶▶
        </button>
        <button
          className="cg-player-btn vol-step"
          onClick={() => { S.click(); setVol((v) => Math.max(0, +(v - 0.1).toFixed(2))); }}
          aria-label="volume down"
          title="volume down"
        >
          −
        </button>
        <div className="cg-vol-meter" title={`vol ${Math.round(vol * 100)}%`}>
          <div className="cg-vol-meter-fill" style={{ width: `${vol * 100}%` }} />
        </div>
        <button
          className="cg-player-btn vol-step"
          onClick={() => { S.click(); setVol((v) => Math.min(1, +(v + 0.1).toFixed(2))); }}
          aria-label="volume up"
          title="volume up"
        >
          +
        </button>
      </div>

      {/* Playlist popover */}
      {open && (
        <div className="cg-player-list" onMouseLeave={() => setOpen(false)}>
          <div className="cg-player-list-head">PLAYLIST · MIX_42</div>
          {TRACKS.map((tr, i) => (
            <button
              key={tr.src}
              className={`cg-player-list-item ${i === idx ? "active" : ""}`}
              onClick={() => {
                S.click();
                setIdx(i);
                setPlaying(true);
                setOpen(false);
              }}
            >
              <span className="cg-player-list-num">{(i + 1).toString().padStart(2, "0")}</span>
              <span className="cg-player-list-title">{tr.title}</span>
              <span className="cg-player-list-artist">{tr.artist}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* =============================================================== */
/* Ambient particles                                                 */
/* =============================================================== */

function Particles({ count = 28 }) {
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 1 + Math.random() * 2.5,
        dur: 7 + Math.random() * 10,
        delay: -Math.random() * 12,
        cyan: i % 3 === 0,
      })),
    [count]
  );
  return (
    <div className="cg-particles" aria-hidden="true">
      {items.map((p) => (
        <span
          key={p.id}
          className={`cg-particle ${p.cyan ? "cyan" : "magenta"}`}
          style={{
            left: p.left + "%",
            width: p.size + "px",
            height: p.size + "px",
            animationDuration: p.dur + "s",
            animationDelay: p.delay + "s",
          }}
        />
      ))}
    </div>
  );
}

/* =============================================================== */
/* Footer ticker                                                    */
/* =============================================================== */

function Footer() {
  const lines = [
    "<b>SYS.DIAG</b>handshake_ok",
    "<b>GRID_42.LANE_07</b>clear · 142 vph",
    "<b>PLASMA_CELL</b>94.2% nominal",
    "<b>UPLINK</b>nexus.tower_03 :: stable",
    "<b>AI.PILOT</b>idle / awaiting_engage",
    "<b>NAV.ROUTE</b>shibuya_loop_b",
    "<b>WEATHER</b>acid_drizzle · 6°C",
    "<b>TRAFFIC_BCAST</b>chase_protocol::off",
    "<b>SECURITY</b>cloak.cooldown 00:42",
  ];
  return (
    <div className="cg-footer" data-screen-label="footer">
      <span className="cg-footer-tag">▷ DIAG</span>
      <div className="cg-ticker">
        <div className="cg-ticker-inner">
          {Array(2)
            .fill(0)
            .map((_, k) => (
              <React.Fragment key={k}>
                {lines.map((l, i) => (
                  <span key={k + "-" + i} dangerouslySetInnerHTML={{ __html: l }} />
                ))}
              </React.Fragment>
            ))}
        </div>
      </div>
      <span className="cg-version">v4.2.0-build_omega</span>
    </div>
  );
}

/* =============================================================== */
/* CHARGE overlay                                                   */
/* =============================================================== */

const CHARGE_DURATION = 2600;

function ChargeOverlay({ active }) {
  const [pct, setPct] = useState(0);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    if (!active) {
      setPct(0);
      setLogs([]);
      return;
    }
    const start = performance.now();
    let raf;
    const tick = (t) => {
      const p = Math.min(100, ((t - start) / CHARGE_DURATION) * 100);
      setPct(p);
      if (p < 100) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const lineSpec = [
      [80,   "ignition_relay :: <u>ARMED</u>"],
      [380,  "plasma_cell.sync :: <u>94.2%</u>"],
      [760,  "thrust_vector.calibrate :: <u>LOCK</u>"],
      [1180, "uplink.tower_03 :: <u>ACK</u>"],
      [1560, "transit.lane GRID_42 :: <u>CLEAR</u>"],
      [2000, "drive_protocol :: <u>ONLINE</u>"],
      [2300, "<b>ENGAGE</b> in T-00:00.3"],
    ];
    const timers = lineSpec.map(([d, l]) =>
      setTimeout(() => setLogs((L) => [...L, l]), d)
    );

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
    };
  }, [active]);

  return (
    <div className="cg-charge" data-screen-label="charge-overlay">
      <div className="cg-charge-ring" />
      <div className="cg-charge-card">
        <div className="cg-charge-headline">
          Plasma Core // Spooling Up
        </div>
        <div className="cg-charge-pct">
          {Math.floor(pct).toString().padStart(2, "0")}
          <span>%</span>
        </div>
        <div className="cg-charge-bar">
          <div className="cg-charge-fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="cg-charge-logs">
          {logs.map((l, i) => (
            <div
              key={i}
              className="cg-charge-log"
              dangerouslySetInnerHTML={{ __html: "&gt; " + l }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/* =============================================================== */
/* TEST DRIVE overlay                                               */
/* =============================================================== */

function DriveOverlay({ vitals, onExit, driving, cfg }) {
  const series = useSparkSeries(driving, 16, 7);
  return (
    <div className="cg-drive" data-screen-label="drive-overlay">
      <div className="cg-drive-top">
        <span className="cg-drive-rec">REC</span>
        <span className="cg-drive-title">Test Drive Engaged</span>
        <span className="cg-mono" style={{ color: "var(--ink-faint)", fontSize: 10 }}>
          PILOT::N3X-{cfg.finish.slice(0, 1).toUpperCase()}77
        </span>
      </div>

      <button className="cg-drive-exit" onClick={onExit}>
        <span className="cg-drive-exit-key">[ESC]</span>EXIT DRIVE
      </button>

      <div className="cg-drive-left">
        <div className="cg-drive-panel">
          <div className="cg-pod-section-label">Thrust Curve</div>
          <Sparkline label="kN/s" points={series} val={Math.round(vitals.spd / 4)} />
        </div>
        <div className="cg-drive-panel">
          <div className="cg-pod-section-label">Core Telemetry</div>
          <Stat label="CORE" val={Math.round(vitals.temp)} />
          <Stat label="PLSMA" val={Math.round(vitals.plasma)} />
          <Stat label="STRUCT" val={92} />
        </div>
      </div>

      <div className="cg-drive-right">
        <div className="cg-drive-panel magenta">
          <div className="cg-pod-section-label">Nav</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div className="cg-mono" style={{ fontSize: 11, color: "var(--magenta)" }}>
              SHIBUYA / GRID_42 → LANE_07
            </div>
            <div className="cg-mono" style={{ fontSize: 10, color: "var(--ink-faint)" }}>
              ETA · 04:18 · 12.4 km
            </div>
          </div>
        </div>
        <div className="cg-drive-panel magenta">
          <div className="cg-pod-section-label">Comms</div>
          <div className="cg-mono" style={{ fontSize: 10, color: "var(--ink-dim)", lineHeight: 1.5 }}>
            &gt; ai.pilot :: standby<br />
            &gt; tower_03 :: ack<br />
            &gt; uplink :: 320 mbit/s
          </div>
        </div>
      </div>

      <div className="cg-speedo">
        <div className="cg-speedo-num">{Math.round(vitals.spd).toString().padStart(3, "0")}</div>
        <div className="cg-speedo-unit">KM / H</div>
      </div>
    </div>
  );
}

/* =============================================================== */
/* APP                                                              */
/* =============================================================== */

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "showGrid": false,
  "showScanlines": true,
  "videoEnabled": true,
  "carType": "photo",
  "audioEnabled": true,
  "particles": true
}/*EDITMODE-END*/;

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  const [mode, setMode] = useState("garage"); // garage | charging | driving
  const [flash, setFlash] = useState(false);
  const [cfg, setCfg] = useState({
    finish: "chrome",
    underglow: "magenta",
    decal: "clean",
    ride: 45,
    spoiler: 55,
    thrust: 72,
    downforce: 60,
    autopilot: true,
    cloak: false,
    holoplates: true,
    hud: "cyan",
  });

  const set = (k, v) => setCfg((p) => ({ ...p, [k]: v }));
  const vitals = useVitals(mode === "driving");

  // Total price (depends on cfg)
  const total = useMemo(() => {
    let s = BASE_PRICE;
    if (cfg.finish !== "matte") s += UPGRADE_PRICES[`finish_${cfg.finish}`] || 0;
    if (cfg.underglow !== "off") s += UPGRADE_PRICES[`underglow_${cfg.underglow}`] || 0;
    if (cfg.autopilot) s += UPGRADE_PRICES.ai_autopilot;
    if (cfg.cloak) s += UPGRADE_PRICES.cloak;
    if (cfg.hud !== "cyan") s += UPGRADE_PRICES.hud_pkg;
    return s;
  }, [cfg]);

  // ESC to exit drive or cancel charge
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && mode !== "garage") setMode("garage");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode]);

  // Charge → flash → driving
  const onEngage = () => {
    if (mode !== "garage") return;
    S.chargeStart();
    setMode("charging");
    setTimeout(() => {
      S.engageBoom();
      setFlash(true);
      setTimeout(() => setFlash(false), 520);
      setMode("driving");
    }, 2500);
  };

  const onExitDrive = () => {
    S.exit();
    setMode("garage");
  };

  // Sync mute state to audio engine
  useEffect(() => {
    if (window.CGSound) window.CGSound.setMute(!t.audioEnabled);
  }, [t.audioEnabled]);

  // Apply HUD color scheme — swaps the cyan accent across the whole UI
  useEffect(() => {
    const map = {
      cyan:    { c: "#4cdcff", soft: "rgba(76, 220, 255, 0.18)" },
      magenta: { c: "#ff7ad8", soft: "rgba(255, 122, 216, 0.18)" },
      amber:   { c: "#ffb84a", soft: "rgba(255, 184, 74, 0.20)" },
    };
    const v = map[cfg.hud] || map.cyan;
    const r = document.documentElement.style;
    r.setProperty("--cyan", v.c);
    r.setProperty("--cyan-soft", v.soft);
    r.setProperty("--cyan-glow", `0 0 24px ${v.c}99, 0 0 4px ${v.c}`);
  }, [cfg.hud]);

  // Kick video autoplay (some browsers refuse without explicit call)
  useEffect(() => {
    document.querySelectorAll(".cg-bgvid").forEach((v) => {
      v.muted = true;
      const tryPlay = () => v.play().catch(() => {});
      tryPlay();
      v.addEventListener("canplay", tryPlay, { once: true });
    });
  }, []);

  return (
    <>
      <div className="cg-stage" data-mode={mode}>
        {/* Synthwave grid base (dominant in garage) */}
        <div className="cg-grid-bg" />
        <div className="cg-grid-horizon" />

        {/* Background video plate */}
        {t.videoEnabled && (
          <>
            <video
              className="cg-bgvid primary"
              src="uploads/Video Project 2.mp4"
              autoPlay
              muted
              loop
              playsInline
            />
            <video
              className="cg-bgvid alt"
              src="uploads/Video Project 1.mp4"
              autoPlay
              muted
              loop
              playsInline
            />
          </>
        )}
        <div className="cg-veil" />
        {t.particles && <Particles />}
        {t.showGrid && <div className="cg-grid" />}
        {t.showScanlines && <div className="cg-scanlines" />}
        <div className="cg-noise" />

        {/* Scan viewport with car (garage mode) */}
        <ScanViewport cfg={cfg} useSvg={t.carType === "svg"} />

        {/* HUD chrome */}
        <div className="cg-hud">
          <TopBar vitals={vitals} onEngage={onEngage} />
          <AestheticsPod cfg={cfg} set={set} />
          <CyberneticsPod cfg={cfg} set={set} />
          <PerformancePod cfg={cfg} set={set} />
          <TelemetryPod cfg={cfg} total={total} driving={mode === "driving"} />
          <AudioPlayer />
          <Footer />
        </div>

        {/* Charge transition */}
        <ChargeOverlay active={mode === "charging"} />

        {/* Drive overlay */}
        <DriveOverlay
          vitals={vitals}
          onExit={onExitDrive}
          driving={mode === "driving"}
          cfg={cfg}
        />

        {/* Whiteout flash on transition */}
        <div className={`cg-flash ${flash ? "active" : ""}`} />

        {/* Initial audio hint */}
        {t.audioEnabled && <AudioHint />}
      </div>

      <TweaksPanel title="Tweaks">
        <TweakSection title="Audio">
          <TweakToggle
            label="Synth + SFX"
            value={t.audioEnabled}
            onChange={(v) => setTweak("audioEnabled", v)}
          />
        </TweakSection>
        <TweakSection title="Visual layers">
          <TweakToggle
            label="Background video"
            value={t.videoEnabled}
            onChange={(v) => setTweak("videoEnabled", v)}
          />
          <TweakToggle
            label="Particles"
            value={t.particles}
            onChange={(v) => setTweak("particles", v)}
          />
          <TweakToggle
            label="Grid overlay"
            value={t.showGrid}
            onChange={(v) => setTweak("showGrid", v)}
          />
          <TweakToggle
            label="Scanlines"
            value={t.showScanlines}
            onChange={(v) => setTweak("showScanlines", v)}
          />
        </TweakSection>
        <TweakSection title="Quick build">
          <TweakRadio
            label="Finish"
            value={cfg.finish}
            onChange={(v) => set("finish", v)}
            options={[
              { value: "matte", label: "Matte" },
              { value: "chrome", label: "Chrome" },
              { value: "iridescent", label: "Irid." },
            ]}
          />
          <TweakRadio
            label="Car asset"
            value={t.carType}
            onChange={(v) => setTweak("carType", v)}
            options={[
              { value: "photo", label: "Photo" },
              { value: "svg", label: "SVG" },
            ]}
          />
        </TweakSection>
      </TweaksPanel>
    </>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
