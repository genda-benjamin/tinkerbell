(() => {
  // 0. DEFAULT VOLUME + AUTO AUDIO ON LOAD OR FIRST INTERACTION
  // Note: Mobile browsers (iOS Safari / Android Chrome) require a user tap to unmute audio.
  const music = document.getElementById("bg-music");
  const musicPill = document.getElementById("music-pill");
  const heartEl = document.querySelector(".glitch");
  const DEFAULT_VOLUME = 0.75;
  let audioStarted = false;

  function updateMusicPill() {
    if (!musicPill || !music) return;
    const playing = !music.paused && !music.muted;
    musicPill.classList.toggle("is-playing", playing);
    musicPill.classList.toggle("needs-tap", !playing);
    musicPill.textContent = playing ? "🎵" : "🎵 ▶";
  }

  function removeUnlockListeners() {
    window.removeEventListener("pointerdown", unlockAudio, true);
    window.removeEventListener("touchstart", unlockAudio, true);
    window.removeEventListener("touchend", unlockAudio, true);
    window.removeEventListener("click", unlockAudio, true);
    window.removeEventListener("keydown", unlockAudio, true);
  }

  function tryStartMusic() {
    if (!music) return;
    music.volume = DEFAULT_VOLUME;
    music.muted = false;
    const p = music.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        audioStarted = true;
        removeUnlockListeners();
        updateMusicPill();
      }).catch(() => {
        updateMusicPill();
      });
    } else {
      audioStarted = !music.paused;
      if (audioStarted) removeUnlockListeners();
      updateMusicPill();
    }
  }

  function unlockAudio(ev) {
    if (ev && ev.target === musicPill) return;
    tryStartMusic();
  }

  if (music) {
    music.volume = DEFAULT_VOLUME;
    music.addEventListener("play", updateMusicPill);
    music.addEventListener("pause", updateMusicPill);
    tryStartMusic();

    window.addEventListener("pointerdown", unlockAudio, true);
    window.addEventListener("touchstart", unlockAudio, true);
    window.addEventListener("touchend", unlockAudio, true);
    window.addEventListener("click", unlockAudio, true);
    window.addEventListener("keydown", unlockAudio, true);
  }

  if (musicPill && music) {
    musicPill.addEventListener("click", (ev) => {
      ev.stopPropagation();
      if (music.paused || music.muted) {
        tryStartMusic();
      } else {
        music.pause();
        updateMusicPill();
      }
    });
  }

  // 1. EXACT MESSAGE + 90 BPM RHYTHM-SYNCED TYPEWRITER ("Just A Dream" = 90 BPM, 3:58)
  const cyberCode =
    "As the day begins, I find myself writing to you—not with expectation, but with love, the kind that stays even when words go unread. I wonder how you are, what thoughts fill your quiet hours, and if the sky above you tonight feels soft and kind.\n" +
    "You don't have to say a word, you don't have to be near. Just knowing you exist brings me some kind of peace.\n\n" +
    "You're always somewhere in my thoughts—quietly, softly, like a familiar melody in the background. God be with you, gentle guide. May His counsel lead you true, through every storm life brings to you. And when the weight feels hard to bear, I pray that He holds you in His care. Love's bright banner still will fly, even when we say goodbye. I won't forget, nor fade, nor run—I'll find you when the time has come.\n\n" +
    "You are my favorite thought, my deepest hope, and my most beautiful dream. Today and every day, I send my heart with you to stay. God be with you till we meet, where joy and wholeness are complete. 💝💕\n\n" +
    "Merry Christmas and a joyful, blessed Happy New Year—may this season fill your days with warmth, laughter, and bright new beginnings. 🎄✨❄️";

  const BPM = 90;
  const BEAT_MS = 60000 / BPM; // 666.67ms per beat
  const codeElement = document.getElementById("codeBlock");
  const terminalEl = document.querySelector(".terminal");
  const bootPerf = performance.now();
  let idx = 0;

  function songSeconds() {
    if (music && !music.paused && music.currentTime > 0) {
      return music.currentTime;
    }
    return (performance.now() - bootPerf) / 1000;
  }

  // Subtle heart pulse synced to the 90 BPM beat of "Just A Dream"
  function beatLoop() {
    if (heartEl) {
      const t = songSeconds();
      const beatPhase = (t * (BPM / 60)) % 1;
      // Sharp gentle thump on each downbeat (phase < 0.18), relaxing cleanly
      const scale = beatPhase < 0.18 ? 1 + 0.14 * Math.sin((beatPhase / 0.18) * Math.PI) : 1;
      heartEl.style.transform = `scale(${scale.toFixed(3)})`;
    }
    requestAnimationFrame(beatLoop);
  }
  requestAnimationFrame(beatLoop);

  // Compute rhythm-matched delay for each character based on song section & beat phase
  function nextRhythmDelay(ch, nextCh) {
    const t = songSeconds();

    // Base subdivision by song section ("Just A Dream" 90 BPM structure):
    // 0-16s soft acoustic intro -> slower, dreamy (~195ms)
    // 16-52s Verse 1 -> steady 1/4 beat (~150ms)
    // 52-84s Chorus 1 -> energetic chorus flow (~118ms)
    // 84s+ Verse 2 / Chorus 2 -> smooth groove (~135ms)
    let baseMs;
    if (t < 16) {
      baseMs = BEAT_MS / 3.4; // ~196ms
    } else if (t < 52) {
      baseMs = BEAT_MS / 4.4; // ~151ms
    } else if (t < 84) {
      baseMs = BEAT_MS / 5.6; // ~119ms
    } else {
      baseMs = BEAT_MS / 4.8; // ~139ms
    }

    // Gentle beat-wave modulation so characters sway with the 90 BPM cadence
    const beatPhase = (t * (BPM / 60)) % 1;
    const groove = 0.88 + 0.24 * Math.sin(beatPhase * Math.PI * 2);

    // Musical phrasing pauses on punctuation & paragraph breaks
    if (ch === "\n" && nextCh === "\n") return BEAT_MS * 1.5; // 1.5 beats on stanza break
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
  setTimeout(type, 500);

  // 2. COLORFUL FESTIVE MATRIX RAIN ANIMATION
  const canvas = document.getElementById("matrix");
  const ctx = canvas.getContext("2d");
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
      drops[x] = Math.floor(Math.random() * -25);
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
  setInterval(drawMatrix, 55);

  // 3. COLORFUL FALLING CHRISTMAS + PETALS & HEARTS ANIMATION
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

  for (let n = 0; n < 8; n++) {
    setTimeout(createFallingSymbol, n * 120);
  }
  setInterval(createFallingSymbol, 340);
})();
