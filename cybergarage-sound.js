/* ================================================================ */
/* CyberGarage — Web Audio synth engine + SFX                         */
/* ================================================================ */
/* Generated entirely in browser — no audio files.                    */
/* Auto-inits on first user gesture.                                  */
/* ================================================================ */

(function () {
  let ctx, master, padGain, arpGain, padOscs = [], padFilter, arpTimer, lfoTimer;
  let initialized = false;
  let muted = false;
  let baseVolume = 0.32;

  function init() {
    if (initialized) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch (e) {
      return;
    }
    initialized = true;
    if (ctx.state === "suspended") ctx.resume();

    master = ctx.createGain();
    master.gain.value = muted ? 0 : baseVolume;
    // Soft limiter via compressor
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.knee.value = 12;
    comp.ratio.value = 6;
    comp.attack.value = 0.005;
    comp.release.value = 0.25;
    master.connect(comp).connect(ctx.destination);

    // Ambient pad + arp are off by default — only SFX. Re-enable via setMusicMute(false).
    // (Music tracks from the audio player are the main soundtrack.)
  }

  /* -------------------- ambient synth pad -------------------- */

  function startAmbientPad() {
    padGain = ctx.createGain();
    padGain.gain.value = 0.55;

    padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 700;
    padFilter.Q.value = 1.4;

    // Slow chorus via second slightly-detuned bus
    const delay = ctx.createDelay();
    delay.delayTime.value = 0.018;
    const wet = ctx.createGain();
    wet.gain.value = 0.35;

    padFilter.connect(padGain).connect(master);
    padFilter.connect(delay).connect(wet).connect(master);

    // Chord: A minor 9 (A2, C3, E3, B3) — synthwave-friendly
    const notes = [110, 130.81, 164.81, 246.94];
    padOscs = notes.flatMap((f, i) => {
      const a = ctx.createOscillator();
      const b = ctx.createOscillator();
      a.type = "sawtooth";
      b.type = "sawtooth";
      a.frequency.value = f;
      b.frequency.value = f;
      a.detune.value = -6 - i;
      b.detune.value = +6 + i;
      const gA = ctx.createGain();
      const gB = ctx.createGain();
      gA.gain.value = 0.07;
      gB.gain.value = 0.07;
      a.connect(gA).connect(padFilter);
      b.connect(gB).connect(padFilter);
      a.start();
      b.start();
      return [a, b];
    });

    // LFO on filter cutoff (slow wave for "ambient breath")
    lfoTimer = setInterval(() => {
      if (!padFilter) return;
      const target = 380 + Math.random() * 800;
      padFilter.frequency.setTargetAtTime(target, ctx.currentTime, 1.8);
    }, 3200);
  }

  /* -------------------- arpeggiator (synthwave 16ths) -------- */

  function startArpeggiator() {
    arpGain = ctx.createGain();
    arpGain.gain.value = 0.18;
    const arpFilter = ctx.createBiquadFilter();
    arpFilter.type = "bandpass";
    arpFilter.frequency.value = 1800;
    arpFilter.Q.value = 1.4;
    arpGain.connect(arpFilter).connect(master);

    // A minor pentatonic over two octaves
    const scale = [220, 261.63, 329.63, 392, 440, 523.25, 659.25];
    const pattern = [0, 2, 4, 6, 4, 2, 5, 3]; // synthwave hook feel
    let step = 0;

    arpTimer = setInterval(() => {
      if (!ctx || muted) return;
      const f = scale[pattern[step % pattern.length]];
      step++;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.value = f;
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.13, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.18);
      osc.connect(gain).connect(arpGain);
      osc.start(now);
      osc.stop(now + 0.2);
    }, 220);
  }

  /* -------------------- helper: simple synth voice ----------- */

  function blip({ freq = 880, type = "square", dur = 0.06, vol = 0.18, slide = 0 } = {}) {
    if (!initialized || muted) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), now + dur);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(gain).connect(master);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function noise({ dur = 0.25, vol = 0.18, filterStart = 800, filterEnd = 3000 } = {}) {
    if (!initialized || muted) return;
    const bufSize = ctx.sampleRate * dur;
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const flt = ctx.createBiquadFilter();
    flt.type = "bandpass";
    flt.Q.value = 1.8;
    flt.frequency.setValueAtTime(filterStart, ctx.currentTime);
    flt.frequency.exponentialRampToValueAtTime(Math.max(80, filterEnd), ctx.currentTime + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, ctx.currentTime);
    g.gain.linearRampToValueAtTime(vol, ctx.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + dur);
    src.connect(flt).connect(g).connect(master);
    src.start();
    src.stop(ctx.currentTime + dur + 0.02);
  }

  /* -------------------- public SFX --------------------------- */

  function click() {
    blip({ freq: 1240, type: "square", dur: 0.04, vol: 0.13, slide: -200 });
  }
  function toggle(on) {
    blip({ freq: on ? 880 : 440, type: "triangle", dur: 0.1, vol: 0.16, slide: on ? 280 : -120 });
  }
  function slider() {
    blip({ freq: 1800 + Math.random() * 600, type: "square", dur: 0.025, vol: 0.06 });
  }
  function chip() {
    blip({ freq: 1500, type: "square", dur: 0.05, vol: 0.12 });
    setTimeout(() => blip({ freq: 2200, type: "square", dur: 0.04, vol: 0.08 }), 28);
  }
  function chargeStart() {
    if (!initialized || muted) return;
    // 2.5s rising sawtooth + filtered noise
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    const gain = ctx.createGain();
    const flt = ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.frequency.value = 200;
    const now = ctx.currentTime;
    osc.frequency.setValueAtTime(80, now);
    osc.frequency.exponentialRampToValueAtTime(900, now + 2.4);
    flt.frequency.setValueAtTime(200, now);
    flt.frequency.exponentialRampToValueAtTime(3500, now + 2.4);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.2);
    gain.gain.linearRampToValueAtTime(0.32, now + 2.3);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 2.55);
    osc.connect(flt).connect(gain).connect(master);
    osc.start(now);
    osc.stop(now + 2.6);

    // overlaid noise sweep
    noise({ dur: 2.5, vol: 0.12, filterStart: 200, filterEnd: 5500 });
  }
  function engageBoom() {
    if (!initialized || muted) return;
    // Low boom + high cymbal hiss
    const osc = ctx.createOscillator();
    osc.type = "sine";
    const g = ctx.createGain();
    const now = ctx.currentTime;
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(35, now + 0.5);
    g.gain.setValueAtTime(0.6, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc.connect(g).connect(master);
    osc.start(now);
    osc.stop(now + 0.7);
    noise({ dur: 0.6, vol: 0.2, filterStart: 6000, filterEnd: 200 });
  }
  function exit() {
    blip({ freq: 600, type: "triangle", dur: 0.18, vol: 0.16, slide: -350 });
  }
  function hover() {
    blip({ freq: 2400, type: "sine", dur: 0.018, vol: 0.04 });
  }

  function setMute(m) {
    muted = !!m;
    if (master) master.gain.setTargetAtTime(muted ? 0 : baseVolume, ctx.currentTime, 0.05);
  }
  function setMusicMute(m) {
    if (!ctx) return;
    const target = m ? 0 : 1;
    if (padGain) padGain.gain.setTargetAtTime(target * 0.55, ctx.currentTime, 0.4);
    if (arpGain) arpGain.gain.setTargetAtTime(target * 0.18, ctx.currentTime, 0.4);
  }
  function setVolume(v) {
    baseVolume = Math.max(0, Math.min(1, v));
    if (master && !muted) master.gain.setTargetAtTime(baseVolume, ctx.currentTime, 0.05);
  }
  function isInitialized() { return initialized; }
  function isMuted() { return muted; }

  // Auto-init on first user gesture (browser autoplay policy)
  function bootstrap() {
    const onGesture = () => {
      init();
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
    };
    window.addEventListener("pointerdown", onGesture, { once: true });
    window.addEventListener("keydown", onGesture, { once: true });
  }
  bootstrap();

  window.CGSound = {
    init, click, toggle, slider, chip, chargeStart, engageBoom, exit, hover,
    setMute, setMusicMute, setVolume, isInitialized, isMuted,
  };
})();
