(() => {
  const music = document.getElementById("bg-music");
  const tapHint = document.getElementById("tapHint");
  const heartEl = document.querySelector(".glitch");
  const codeElement = document.getElementById("codeBlock");
  const terminalEl = document.querySelector(".terminal");
  const canvas = document.getElementById("matrix");
  const ctx = canvas.getContext("2d");
  const fxCanvas = document.getElementById("fx-canvas");
  const fxCtx = fxCanvas.getContext("2d");

  const START_VOLUME = 0.4;
  const MAX_VOLUME = 1.0;
  const FADE_MS = 2500;
  const BPM = 90;
  const BEAT_MS = 60000 / BPM; // 666.67ms per beat ("Just A Dream" = 90 BPM)

  const cyberCode =
    "As the day begins, I find myself writing to you—not with expectation, but with love, the kind that stays even when words go unread. I wonder how you are, what thoughts fill your quiet hours, and if the sky above you this morning feels soft and kind.\n" +
    "You don't have to say a word, you don't have to be near. Just knowing you exist brings me some kind of peace.\n\n" +
    "You're always somewhere in my thoughts—quietly, softly, like a familiar melody in the background. God be with you, gentle guide. May His counsel lead you true, through every storm life brings to you. And when the weight feels hard to bear, I pray that He holds you in His care. Love's bright banner still will fly, even when I won't see you again. I won't forget, nor fade, nor run—I'l remain just remain hopeful, that everything goes well with you.\n\n" +
    "You are my favorite thought, my deepest hope, and my most beautiful dream. Today and every day, I send my heart with you to stay. God be with you till we meet, where joy and wholeness are complete. 💝💕\n\n" +
    "Merry Christmas and a joyful, blessed Happy New Year—may this season fill your days with warmth, laughter, and bright new beginnings. 🎄✨❄️";

  // ---------------------------------------------------------------------------
  // Matrix Color Moods (smoothly shift every 3 playful taps!)
  // ---------------------------------------------------------------------------
  const MATRIX_MOODS = [
    ["#00ff88", "#ff5ea8", "#ffd166", "#00ffe0", "#c084fc", "#ff8fab"], // Christmas Aurora
    ["#ff5ea8", "#ff8fab", "#c084fc", "#f472b6", "#ffd6e7", "#ffd166"], // Fairy Rose & Lavender
    ["#00ffe0", "#7dd3fc", "#bae6fd", "#e0f2fe", "#a5f3fc", "#ffd166"], // Winter Ice & Starlight
    ["#ffd166", "#ff9e80", "#ff5ea8", "#5eead4", "#fde68a", "#c084fc"], // Golden Celebration
  ];
  let moodIdx = 0;

  const chars = "01✦★♥❄";
  const fontSize = 13;
  const colStep = 28; // Clean breathing room between rain streams on mobile & desktop
  let columns = 0;
  let drops = [];
  let colColors = [];
  let dpr = 1;

  function currentPalette() {
    return MATRIX_MOODS[moodIdx];
  }

  function resizeCanvases() {
    canvas.height = window.innerHeight;
    canvas.width = window.innerWidth;
    columns = Math.ceil(canvas.width / colStep);
    drops = [];
    colColors = [];
    const pal = currentPalette();
    for (let x = 0; x < columns; x++) {
      drops[x] = Math.floor(Math.random() * -35);
      colColors[x] = pal[x % pal.length];
    }

    dpr = Math.min(window.devicePixelRatio || 1, 2);
    fxCanvas.width = Math.floor(window.innerWidth * dpr);
    fxCanvas.height = Math.floor(window.innerHeight * dpr);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvases();
  window.addEventListener("resize", resizeCanvases);

  function drawMatrix() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = fontSize + "px monospace";
    const pal = currentPalette();

    for (let i = 0; i < drops.length; i++) {
      if (drops[i] >= 0) {
        const text = chars.charAt(Math.floor(Math.random() * chars.length));
        ctx.fillStyle = colColors[i];
        ctx.fillText(text, i * colStep + 6, drops[i] * (fontSize + 4));
      }

      if (drops[i] * (fontSize + 4) > canvas.height && Math.random() > 0.985) {
        drops[i] = Math.floor(Math.random() * -12);
        colColors[i] = pal[Math.floor(Math.random() * pal.length)];
      }
      drops[i]++;
    }
  }

  // ---------------------------------------------------------------------------
  // Falling Christmas Icons & Petals
  // ---------------------------------------------------------------------------
  const symbols = ["🎄", "❄️", "🌸", "💝", "🌹", "✨", "🎁", "❤", "💛", "⭐", "🎀", "🌺"];
  const heartShowerSymbols = ["💗", "💖", "💝", "🌹", "🌸", "✨", "⭐", "💛"];

  function createFallingSymbol(customSet) {
    const pool = customSet || symbols;
    const span = document.createElement("span");
    span.className = "falling";
    span.style.left = Math.random() * 94 + "vw";
    span.style.animationDuration = (customSet ? 2.4 : 3.5) + Math.random() * 4.0 + "s";
    span.style.fontSize = (Math.random() * 14 + 18) + "px";
    span.textContent = pool[Math.floor(Math.random() * pool.length)];
    document.body.appendChild(span);
    setTimeout(() => span.remove(), 8200);
  }

  // ---------------------------------------------------------------------------
  // Playful Tap Fireworks Overlay (#fx-canvas)
  // ---------------------------------------------------------------------------
  const sparks = [];
  const burstIcons = ["💖", "✨", "❄️", "🌸", "⭐", "🎄", "💝"];
  let fxRaf = null;

  function spawnFirework(x, y, count = 18) {
    const pal = currentPalette();
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 1.9 + Math.random() * 4.4;
      const isIcon = i % 4 === 0;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.1,
        gravity: 0.068,
        drag: 0.972,
        life: 1.0,
        decay: 0.015 + Math.random() * 0.014,
        size: isIcon ? 14 + Math.random() * 6 : 2.5 + Math.random() * 3.5,
        color: pal[Math.floor(Math.random() * pal.length)],
        icon: isIcon ? burstIcons[Math.floor(Math.random() * burstIcons.length)] : null,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.16,
      });
    }
    if (fxRaf === null) {
      fxRaf = requestAnimationFrame(drawFireworks);
    }
  }

  function drawFireworks() {
    fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.rotSpeed;
      p.life -= p.decay;

      if (p.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }

      fxCtx.save();
      fxCtx.globalAlpha = Math.max(0, p.life);
      fxCtx.translate(p.x, p.y);
      fxCtx.rotate(p.rot);
      if (p.icon) {
        fxCtx.font = `${Math.round(p.size)}px sans-serif`;
        fxCtx.textAlign = "center";
        fxCtx.textBaseline = "middle";
        fxCtx.fillText(p.icon, 0, 0);
      } else {
        fxCtx.fillStyle = p.color;
        fxCtx.shadowColor = p.color;
        fxCtx.shadowBlur = 10;
        fxCtx.beginPath();
        fxCtx.arc(0, 0, p.size, 0, Math.PI * 2);
        fxCtx.fill();
      }
      fxCtx.restore();
    }

    if (sparks.length > 0) {
      fxRaf = requestAnimationFrame(drawFireworks);
    } else {
      fxRaf = null;
    }
  }

  // ---------------------------------------------------------------------------
  // "I'll Love You Till..." Interactive Tap Poem + Heart Shower + Finale
  // ---------------------------------------------------------------------------
  const POEM_LINES = [
    "I'll love you till Tom catches Jerry 🐱🐭",
    "Till the ocean runs out of waves 🌊",
    "Till the stars forget how to shine ✨",
    "Till the moon stops chasing the sun 🌙☀️",
    "Till snow forgets how to fall ❄️",
    "Till rainbows run out of colors 🌈",
    "Till roses forget how to bloom 🌹",
    "Till my favorite song stops playing 🎵",
    "Till forever runs out of days ⏳",
    "Basically… even after the end of time 💝",
  ];
  let poemIdx = 0;
  let playfulTaps = 0;
  let heartBounceBoost = 0;
  const activeNotes = [];

  function spawnPoemLine(x, y, text) {
    // Keep screen readable if she taps quickly (max 2 floating lines visible)
    while (activeNotes.length >= 2) {
      const oldest = activeNotes.shift();
      if (oldest && oldest.parentNode) oldest.remove();
    }
    const note = document.createElement("span");
    note.className = "float-note";
    note.textContent = text;
    // Keep centered enough horizontally so full poem lines never clip on narrow phones
    const safeX = Math.max(window.innerWidth * 0.32, Math.min(window.innerWidth * 0.68, x));
    const safeY = Math.max(84, Math.min(window.innerHeight - 70, y - 18));
    note.style.left = `${safeX}px`;
    note.style.top = `${safeY}px`;
    document.body.appendChild(note);
    activeNotes.push(note);
    setTimeout(() => {
      const i = activeNotes.indexOf(note);
      if (i !== -1) activeNotes.splice(i, 1);
      if (note.parentNode) note.remove();
    }, 4500);
  }

  function triggerHeartShower(x, y) {
    heartBounceBoost = 0.45;
    spawnFirework(x, y, 28);
    for (let k = 0; k < 14; k++) {
      setTimeout(() => createFallingSymbol(heartShowerSymbols), k * 75);
    }
  }

  function triggerPoemFinale(finaleText) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    spawnFirework(w * 0.25, h * 0.35, 24);
    setTimeout(() => spawnFirework(w * 0.5, h * 0.28, 30), 180);
    setTimeout(() => spawnFirework(w * 0.75, h * 0.35, 24), 360);
    for (let k = 0; k < 14; k++) {
      setTimeout(() => createFallingSymbol(heartShowerSymbols), k * 85);
    }

    const toast = document.createElement("div");
    toast.className = "secret-toast";
    toast.textContent = finaleText;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 5900);
  }

  function shiftMatrixMood() {
    moodIdx = (moodIdx + 1) % MATRIX_MOODS.length;
    const pal = currentPalette();
    for (let i = 0; i < colColors.length; i++) {
      colColors[i] = pal[i % pal.length];
    }
  }

  // ---------------------------------------------------------------------------
  // 90 BPM Heartbeat & Rhythm-Synced Typewriter
  // ---------------------------------------------------------------------------
  let started = false;
  let startPerf = 0;
  let idx = 0;

  function songSeconds() {
    if (music && !music.paused && music.currentTime > 0) {
      return music.currentTime;
    }
    return (performance.now() - startPerf) / 1000;
  }

  function beatLoop() {
    if (heartEl) {
      const t = songSeconds();
      const beatPhase = (t * (BPM / 60)) % 1;
      const beatScale = beatPhase < 0.18 ? 0.14 * Math.sin((beatPhase / 0.18) * Math.PI) : 0;
      heartBounceBoost *= 0.88;
      if (heartBounceBoost < 0.005) heartBounceBoost = 0;
      const scale = 1 + beatScale + heartBounceBoost;
      heartEl.style.transform = `scale(${scale.toFixed(3)})`;
    }
    requestAnimationFrame(beatLoop);
  }

  function nextRhythmDelay(ch, nextCh) {
    const t = songSeconds();
    let baseMs;
    if (t < 16) {
      baseMs = BEAT_MS / 3.4; // ~196ms intro
    } else if (t < 52) {
      baseMs = BEAT_MS / 4.4; // ~151ms verse 1
    } else if (t < 84) {
      baseMs = BEAT_MS / 5.6; // ~119ms chorus 1
    } else {
      baseMs = BEAT_MS / 4.8; // ~139ms verse 2 / chorus 2
    }

    const beatPhase = (t * (BPM / 60)) % 1;
    const groove = 0.88 + 0.24 * Math.sin(beatPhase * Math.PI * 2);

    if (ch === "\n" && nextCh === "\n") return BEAT_MS * 1.5;
    if (ch === "\n") return BEAT_MS * 0.75;
    if (ch === "." || ch === "!" || ch === "?") return BEAT_MS * 0.65;
    if (ch === "—") return BEAT_MS * 0.5;
    if (ch === ",") return BEAT_MS * 0.35;
    if (ch === " ") return baseMs * 0.65;

    return baseMs * groove;
  }

  function type() {
    if (idx < cyberCode.length) {
      const ch = cyberCode[idx];
      const nextCh = cyberCode[idx + 1] || "";
      codeElement.textContent += ch;
      idx++;
      if (terminalEl) {
        terminalEl.scrollTop = terminalEl.scrollHeight;
      }
      setTimeout(type, nextRhythmDelay(ch, nextCh));
    }
  }

  // ---------------------------------------------------------------------------
  // Tap Coordinates & Deduplicated First-Tap + Playful-Tap Handler
  // ---------------------------------------------------------------------------
  document.body.classList.add("waiting-tap");
  let lastTapMs = 0;

  function getTapPoint(ev) {
    if (ev && ev.changedTouches && ev.changedTouches.length) {
      return { x: ev.changedTouches[0].clientX, y: ev.changedTouches[0].clientY };
    }
    if (ev && typeof ev.clientX === "number" && (ev.clientX !== 0 || ev.clientY !== 0)) {
      return { x: ev.clientX, y: ev.clientY };
    }
    return { x: window.innerWidth * 0.5, y: window.innerHeight * 0.45 };
  }

  function handleInteraction(ev) {
    const now = performance.now();
    // Prevent mobile touchend + synthetic click from double-firing on a single tap
    if (now - lastTapMs < 240) return;
    lastTapMs = now;

    const { x, y } = getTapPoint(ev);

    if (!started) {
      started = true;
      startPerf = now;

      document.body.classList.remove("waiting-tap");
      if (tapHint) {
        tapHint.classList.add("hidden");
      }

      // 1. Start song inside tap gesture and smoothly swell volume 0.4 -> 1.0
      if (music) {
        try {
          music.volume = START_VOLUME;
        } catch (_) {}
        music.muted = false;
        const p = music.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => {});
        }
        const fadeStart = performance.now();
        function swellVolume(ts) {
          const progress = Math.min(1, (ts - fadeStart) / FADE_MS);
          try {
            music.volume = START_VOLUME + (MAX_VOLUME - START_VOLUME) * progress;
          } catch (_) {
            return;
          }
          if (progress < 1) {
            requestAnimationFrame(swellVolume);
          }
        }
        requestAnimationFrame(swellVolume);
      }

      // 2. Start spacious subtle Matrix rain + falling Christmas & petals
      setInterval(drawMatrix, 75);
      for (let n = 0; n < 6; n++) {
        setTimeout(() => createFallingSymbol(), n * 160);
      }
      setInterval(() => createFallingSymbol(), 480);

      // 3. Welcome sparkle burst + start 90 BPM heart pulse & rhythm typing
      spawnFirework(x, y, 20);
      requestAnimationFrame(beatLoop);
      setTimeout(type, 350);
      return;
    }

    // Playful post-start touches!
    playfulTaps++;

    // Ensure music is playing if a mobile browser needed a second tap
    if (music && music.paused) {
      const p = music.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    }

    // Shift Matrix color mood smoothly every 3 playful taps
    if (playfulTaps % 3 === 0) {
      shiftMatrixMood();
    }

    const line = POEM_LINES[poemIdx % POEM_LINES.length];
    const isFinale = (poemIdx % POEM_LINES.length) === POEM_LINES.length - 1;
    poemIdx++;

    // Tapping directly on the glitch heart also triggers the bouncy heart/rose shower
    const tappedHeart = ev && ev.target && heartEl && (ev.target === heartEl || heartEl.contains(ev.target));
    if (tappedHeart) {
      triggerHeartShower(x, y);
    }

    // Final line of the poem launches the grand triple firework finale banner
    if (isFinale) {
      triggerPoemFinale(line);
      return;
    }

    if (!tappedHeart) {
      spawnFirework(x, y, 18);
    }
    spawnPoemLine(x, y, line);
  }

  window.addEventListener("click", handleInteraction);
  window.addEventListener("touchend", handleInteraction, { passive: true });
  window.addEventListener("keydown", (ev) => {
    if (ev.key === " " || ev.key === "Enter") {
      handleInteraction(ev);
    }
  });
})();
