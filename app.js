(() => {
  const WISH_TEXT =
    "Wishing you a truly magical Christmas filled with warmth, laughter, and the kind of peace that stays with you long after the lights fade.\n\n" +
    "You deserve every bright moment, every soft smile, and every quiet blessing this season brings. May God surround you with love, protect your heart, and light every step ahead of you.\n\n" +
    "As 2027 begins, I pray this new year unfolds with joy, answered prayers, beautiful surprises, and dreams coming true — one golden day at a time. ✨💖";

  const PALETTE = [
    "#ff5ea8", // Rose pink
    "#ffd166", // Champagne gold
    "#c084fc", // Fairy lavender
    "#5eead4", // Aurora mint
    "#ff9e80", // Warm peach
    "#fff1f7", // Soft pearl
  ];

  const BURST_ICONS = ["✨", "💖", "🌸", "⭐", "🎄", "💝", "❄️"];

  const audio = document.getElementById("bg-music");
  const introScreen = document.getElementById("intro-screen");
  const openBtn = document.getElementById("open-wish-btn");
  const wishStage = document.getElementById("wish-stage");
  const wishCard = document.querySelector(".wish-card");
  const typedEl = document.getElementById("typed-wish");
  const cursorEl = document.getElementById("typing-cursor");
  const signatureEl = document.getElementById("signature");
  const musicBtn = document.getElementById("music-toggle");
  const musicLabel = document.getElementById("music-label");
  const sparkleBtn = document.getElementById("sparkle-btn");
  const motionBtn = document.getElementById("motion-toggle");
  const canvas = document.getElementById("festive-canvas");
  const ctx = canvas.getContext("2d");

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let motionPaused = reducedMotionQuery.matches;
  let hasOpened = false;
  let typingTimer = null;
  let typingDone = false;

  // ---------------------------------------------------------------------------
  // Audio control (100% mobile Safari & Chrome gesture-safe)
  // ---------------------------------------------------------------------------
  function syncAudioUI() {
    const playing = audio && !audio.paused;
    musicBtn.classList.toggle("is-playing", playing);
    musicLabel.textContent = playing ? "Pause Music" : "Play Music";
  }

  function startMusic() {
    if (!audio) return;
    audio.muted = false;
    audio.volume = 0.85;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise.then(syncAudioUI).catch(syncAudioUI);
    } else {
      syncAudioUI();
    }
  }

  function toggleMusic(event) {
    if (event) event.stopPropagation();
    if (!audio) return;
    if (audio.paused) {
      startMusic();
    } else {
      audio.pause();
      syncAudioUI();
    }
  }

  audio.addEventListener("play", syncAudioUI);
  audio.addEventListener("pause", syncAudioUI);
  audio.addEventListener("ended", syncAudioUI);

  // ---------------------------------------------------------------------------
  // Colorful Canvas Animation: Bokeh Stars + Pastel Snow + Interactive Fireworks
  // ---------------------------------------------------------------------------
  let width = 0;
  let height = 0;
  let dpr = 1;
  const flakes = [];
  const bursts = [];

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seedFlakes() {
    flakes.length = 0;
    const count = Math.min(72, Math.max(36, Math.floor((width * height) / 14000)));
    for (let i = 0; i < count; i++) {
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.5 + Math.random() * 3.8,
        vy: 0.35 + Math.random() * 0.95,
        vx: (Math.random() - 0.5) * 0.5,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.01 + Math.random() * 0.02,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        alpha: 0.35 + Math.random() * 0.55,
        twinkle: Math.random() * Math.PI * 2,
        kind: Math.random() < 0.28 ? "star" : "dot",
      });
    }
  }

  function spawnBurst(x, y, count = 26) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 2.0 + Math.random() * 4.8;
      const isIcon = i % 5 === 0;
      bursts.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        gravity: 0.065,
        drag: 0.975,
        life: 1.0,
        decay: 0.012 + Math.random() * 0.012,
        size: isIcon ? 16 + Math.random() * 6 : 3 + Math.random() * 4,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        icon: isIcon ? BURST_ICONS[Math.floor(Math.random() * BURST_ICONS.length)] : null,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.14,
      });
    }
  }

  function drawStar(x, y, r, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.translate(x, y);
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.lineTo(Math.cos(a) * r * 1.9, Math.sin(a) * r * 1.9);
      ctx.lineTo(Math.cos(a + Math.PI / 4) * r * 0.55, Math.sin(a + Math.PI / 4) * r * 0.55);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  let rafId = null;

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);

    // Ambient colorful snow & twinkling bokeh stars
    for (const f of flakes) {
      if (!motionPaused) {
        f.wobble += f.wobbleSpeed;
        f.twinkle += 0.035;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.wobble) * 0.35;
        if (f.y > height + 10) {
          f.y = -10;
          f.x = Math.random() * width;
        }
        if (f.x < -10) f.x = width + 10;
        if (f.x > width + 10) f.x = -10;
      }

      const a = f.alpha * (0.65 + 0.35 * Math.sin(f.twinkle));
      if (f.kind === "star") {
        drawStar(f.x, f.y, f.r, f.color, a);
      } else {
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = f.color;
        ctx.shadowColor = f.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Interactive colorful tap fireworks
    for (let i = bursts.length - 1; i >= 0; i--) {
      const p = bursts[i];
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.rotSpeed;
      p.life -= p.decay;

      if (p.life <= 0) {
        bursts.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      if (p.icon) {
        ctx.font = `${Math.round(p.size)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(p.icon, 0, 0);
      } else {
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
      }
      ctx.restore();
    }

    if (!motionPaused || bursts.length > 0) {
      rafId = window.requestAnimationFrame(drawFrame);
    } else {
      rafId = null;
    }
  }

  function ensureLoop() {
    if (rafId === null) {
      rafId = window.requestAnimationFrame(drawFrame);
    }
  }

  // ---------------------------------------------------------------------------
  // Typewriter Reveal
  // ---------------------------------------------------------------------------
  function finishTypingImmediately() {
    if (typingTimer) {
      clearTimeout(typingTimer);
      typingTimer = null;
    }
    typedEl.textContent = WISH_TEXT;
    typingDone = true;
    cursorEl.classList.add("is-done");
    signatureEl.classList.remove("is-hidden");
  }

  function startTyping() {
    if (motionPaused) {
      finishTypingImmediately();
      return;
    }
    let idx = 0;
    typedEl.textContent = "";
    function step() {
      if (idx < WISH_TEXT.length) {
        const ch = WISH_TEXT[idx++];
        typedEl.textContent += ch;
        const delay = ch === "\n" ? 260 : ch === "." || ch === "," ? 95 : 28 + Math.random() * 14;
        typingTimer = setTimeout(step, delay);
      } else {
        finishTypingImmediately();
        spawnBurst(width * 0.5, height * 0.28, 30);
        ensureLoop();
      }
    }
    typingTimer = setTimeout(step, 350);
  }

  // ---------------------------------------------------------------------------
  // Open Wish Flow
  // ---------------------------------------------------------------------------
  function openWish(event) {
    if (hasOpened) return;
    hasOpened = true;

    // 1. Unlock and play the integrated song right inside the tap gesture
    startMusic();

    // 2. Joyful multi-point colorful burst
    const cx = event && event.clientX ? event.clientX : width * 0.5;
    const cy = event && event.clientY ? event.clientY : height * 0.5;
    spawnBurst(cx, cy, 34);
    setTimeout(() => spawnBurst(width * 0.25, height * 0.3, 20), 220);
    setTimeout(() => spawnBurst(width * 0.75, height * 0.3, 20), 420);
    ensureLoop();

    // 3. Smoothly transition from envelope to festive card
    introScreen.classList.add("is-leaving");
    wishStage.hidden = false;

    window.requestAnimationFrame(() => {
      wishCard.classList.add("is-visible");
    });

    setTimeout(() => {
      introScreen.hidden = true;
      startTyping();
    }, 360);
  }

  // Allow tapping either the gift button or anywhere on the intro screen
  openBtn.addEventListener("click", openWish);
  introScreen.addEventListener("click", openWish);

  // Interactive tap-anywhere colorful fireworks + ensure audio starts if still paused
  document.addEventListener("click", (event) => {
    if (!hasOpened) return;
    if (event.target.closest("button")) return;

    if (!typingDone && event.target.closest(".letter-box")) {
      finishTypingImmediately();
    }

    spawnBurst(event.clientX || width * 0.5, event.clientY || height * 0.4, 24);
    ensureLoop();
  });

  musicBtn.addEventListener("click", toggleMusic);

  sparkleBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    spawnBurst(width * 0.5, height * 0.32, 34);
    setTimeout(() => spawnBurst(width * 0.22, height * 0.5, 22), 160);
    setTimeout(() => spawnBurst(width * 0.78, height * 0.5, 22), 300);
    ensureLoop();
  });

  function syncMotionUI() {
    document.body.classList.toggle("motion-paused", motionPaused);
    motionBtn.textContent = motionPaused ? "Resume Effects" : "Pause Effects";
  }

  motionBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    motionPaused = !motionPaused;
    syncMotionUI();
    if (!motionPaused) {
      ensureLoop();
    }
  });

  window.addEventListener("resize", () => {
    resizeCanvas();
    seedFlakes();
    drawFrame();
  });

  // Boot
  resizeCanvas();
  seedFlakes();
  syncMotionUI();
  syncAudioUI();
  drawFrame();
})();
