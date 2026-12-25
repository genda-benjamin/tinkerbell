(() => {
  // 0. DEFAULT VOLUME + AUTO AUDIO ON LOAD OR FIRST TOUCH/CLICK (no prompt)
  const music = document.getElementById("bg-music");
  const DEFAULT_VOLUME = 0.75;

  function playMusic() {
    if (!music) return;
    music.volume = DEFAULT_VOLUME;
    music.muted = false;
    const p = music.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {});
    }
  }

  if (music) {
    music.volume = DEFAULT_VOLUME;
    playMusic();
    const unlock = () => {
      playMusic();
      if (!music.paused) {
        document.removeEventListener("click", unlock);
        document.removeEventListener("touchstart", unlock);
        document.removeEventListener("pointerdown", unlock);
      }
    };
    document.addEventListener("click", unlock, { passive: true });
    document.addEventListener("touchstart", unlock, { passive: true });
    document.addEventListener("pointerdown", unlock, { passive: true });
  }

  // 1. EXACT TINKERBELL MESSAGE + MERRY CHRISTMAS & HAPPY NEW YEAR ADD-ON
  const cyberCode =
    "As night falls again, I find myself writing to you—not with expectation, but with love, the kind that stays even when words go unread. I wonder how you are, what thoughts fill your quiet hours, and if the sky above you tonight feels soft and kind.\n" +
    "You don't have to say a word, you don't have to be near. Just knowing you exist brings me some kind of peace.\n\n" +
    "You're always somewhere in my thoughts—quietly, softly, like a familiar melody in the background. God be with you, gentle guide. May His counsel lead you true, through every storm life brings to you. And when the weight feels hard to bear, I pray that He holds you in His care. Love's bright banner still will fly, even when we say goodbye. I won't forget, nor fade, nor run—I'll find you when the time has come.\n\n" +
    "You are my favorite thought, my deepest hope, and my most beautiful dream. But tonight, and every day, I send my heart with you to stay. God be with you till we meet, where joy and wholeness are complete. 💝💕\n\n" +
    "Merry Christmas and a joyful, blessed Happy New Year 2027—may this season fill your days with warmth, laughter, and bright new beginnings. 🎄✨❄️";

  let idx = 0;
  const codeElement = document.getElementById("codeBlock");
  const terminalEl = document.querySelector(".terminal");

  function type() {
    if (idx < cyberCode.length) {
      codeElement.textContent += cyberCode[idx];
      idx++;
      if (terminalEl) {
        terminalEl.scrollTop = terminalEl.scrollHeight;
      }
      setTimeout(type, Math.random() * 15 + 50);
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

  // Immediate festive flurry on open + steady stream
  for (let n = 0; n < 8; n++) {
    setTimeout(createFallingSymbol, n * 120);
  }
  setInterval(createFallingSymbol, 340);
})();
