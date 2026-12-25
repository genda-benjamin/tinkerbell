(() => {
  const music = document.getElementById("bg-music");
  const tapHint = document.getElementById("tapHint");
  const heartEl = document.querySelector(".glitch");
  const codeElement = document.getElementById("codeBlock");
  const terminalEl = document.querySelector(".terminal");
  const canvas = document.getElementById("matrix");
  const ctx = canvas.getContext("2d");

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

  // Keep canvas sized cleanly, blank until tap
  const chars = "01✦★♥❄✨";
  const matrixColors = ["#00ff88", "#ff5ea8", "#ffd166", "#00ffe0", "#c084fc", "#ff8fab"];
  const fontSize = 14;
  let columns = 0;
  let drops = [];
  let colColors = [];

  function resizeCanvas() {
    canvas.height = window.innerHeight;
    canvas.width = window.innerWidth;
    columns = Math.ceil(canvas.width / fontSize);
    drops = [];
    colColors = [];
    for (let x = 0; x < columns; x++) {
      drops[x] = Math.floor(Math.random() * -20);
      colColors[x] = matrixColors[x % matrixColors.length];
    }
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function drawMatrix() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.06)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = fontSize + "px monospace";

    for (let i = 0; i < drops.length; i++) {
      const text = chars.charAt(Math.floor(Math.random() * chars.length));
      ctx.fillStyle = colColors[i];
      ctx.fillText(text, i * fontSize, drops[i] * fontSize);

      if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
        drops[i] = 0;
        colColors[i] = matrixColors[Math.floor(Math.random() * matrixColors.length)];
      }
      drops[i]++;
    }
  }

  const symbols = ["🎄", "❄️", "🌸", "💝", "🌹", "✨", "🎁", "❤", "💛", "⭐", "🎀", "🌺"];

  function createFallingSymbol() {
    const span = document.createElement("span");
    span.className = "falling";
    span.style.left = Math.random() * 96 + "vw";
    span.style.animationDuration = 3.5 + Math.random() * 4.5 + "s";
    span.style.fontSize = (Math.random() * 14 + 18) + "px";
    span.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    document.body.appendChild(span);
    setTimeout(() => span.remove(), 8500);
  }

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
      const scale = beatPhase < 0.18 ? 1 + 0.14 * Math.sin((beatPhase / 0.18) * Math.PI) : 1;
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

  // Nothing starts until the very first tap/click anywhere on the screen
  document.body.classList.add("waiting-tap");

  function startExperience() {
    if (started) return;
    started = true;
    startPerf = performance.now();

    document.body.classList.remove("waiting-tap");
    if (tapHint) {
      tapHint.classList.add("hidden");
    }

    // 1. Start song immediately inside the tap gesture and smoothly swell volume 0.4 -> 1.0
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
      function swellVolume(now) {
        const progress = Math.min(1, (now - fadeStart) / FADE_MS);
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

    // 2. Start colorful Matrix rain
    setInterval(drawMatrix, 55);

    // 3. Start colorful Christmas + petals falling
    for (let n = 0; n < 8; n++) {
      setTimeout(createFallingSymbol, n * 120);
    }
    setInterval(createFallingSymbol, 340);

    // 4. Start 90 BPM heart pulse & rhythm-synced typing
    requestAnimationFrame(beatLoop);
    setTimeout(type, 350);

    window.removeEventListener("click", startExperience);
    window.removeEventListener("touchend", startExperience);
    window.removeEventListener("keydown", startExperience);
  }

  window.addEventListener("click", startExperience);
  window.addEventListener("touchend", startExperience);
  window.addEventListener("keydown", startExperience);
})();
