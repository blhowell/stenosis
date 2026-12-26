(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy") || "";
      try {
        await navigator.clipboard.writeText(text);
        const prev = btn.textContent;
        btn.textContent = "copied";
        window.setTimeout(() => {
          btn.textContent = prev;
        }, 1200);
      } catch {
        btn.textContent = "select";
      }
    });
  });

  const shimmer = document.getElementById("shimmer");
  if (shimmer && !reduceMotion) {
    const ctx = shimmer.getContext("2d", { alpha: true });
    const drops = [];
    let width = 0;
    let height = 0;
    let raf = 0;
    let running = true;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      shimmer.width = Math.floor(width * dpr);
      shimmer.height = Math.floor(height * dpr);
      shimmer.style.width = width + "px";
      shimmer.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawn = (n) => {
      drops.length = 0;
      for (let i = 0; i < n; i += 1) {
        drops.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.6 + Math.random() * 1.8,
          vy: 0.08 + Math.random() * 0.22,
          vx: (Math.random() - 0.5) * 0.08,
          a: 0.04 + Math.random() * 0.1,
        });
      }
    };

    const tick = () => {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);
      for (const d of drops) {
        d.y += d.vy;
        d.x += d.vx;
        if (d.y - d.r > height) {
          d.y = -d.r;
          d.x = Math.random() * width;
        }
        ctx.beginPath();
        ctx.fillStyle = `rgba(220, 31, 58, ${d.a})`;
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = window.requestAnimationFrame(tick);
    };

    resize();
    spawn(Math.round(Math.min(70, Math.max(28, width / 22))));
    tick();

    window.addEventListener("resize", () => {
      resize();
      spawn(Math.round(Math.min(70, Math.max(28, width / 22))));
    });

    let videoPlaying = false;
    const stopShimmer = () => {
      running = false;
      window.cancelAnimationFrame(raf);
    };
    const startShimmer = () => {
      if (running || document.hidden || videoPlaying) return;
      running = true;
      tick();
    };

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        stopShimmer();
      } else {
        startShimmer();
      }
    });

    const film = document.querySelector(".theater video");
    if (film) {
      film.addEventListener("play", () => {
        videoPlaying = true;
        stopShimmer();
      });
      const resumeShimmer = () => {
        videoPlaying = false;
        if (!document.hidden) startShimmer();
      };
      film.addEventListener("pause", resumeShimmer);
      film.addEventListener("ended", resumeShimmer);
    }
  }

  const canvas = document.getElementById("pipe-canvas");
  const startBtn = document.getElementById("pipe-start");
  const resetBtn = document.getElementById("pipe-reset");
  const statusEl = document.getElementById("pipe-status");
  const countEl = document.getElementById("pipe-count");
  const timeEl = document.getElementById("pipe-time");
  if (!canvas || !startBtn || !resetBtn || !statusEl || !countEl || !timeEl) return;

  const ctx = canvas.getContext("2d");
  const TOTAL = 10240;
  const RATE = 2048;
  const BURST = 2048;
  let emitted = 0;
  let startedAt = 0;
  let running = false;
  let raf = 0;
  let last = 0;
  let tokens = BURST;

  let cssW = 0;
  let cssH = 0;

  const fitCanvas = () => {
    const nextW = Math.max(280, Math.floor(canvas.clientWidth || 880));
    const nextH = Math.max(120, Math.round(nextW * (160 / 880)));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (nextW !== cssW || nextH !== cssH) {
      cssW = nextW;
      cssH = nextH;
      canvas.width = Math.floor(cssW * dpr);
      canvas.height = Math.floor(cssH * dpr);
      canvas.style.height = cssH + "px";
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w: cssW, h: cssH };
  };

  const draw = () => {
    const { w, h } = fitCanvas();
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#0c0c0c";
    ctx.fillRect(0, 0, w, h);

    const mid = h / 2;
    const left = Math.max(18, w * 0.04);
    const right = w - left;
    const open = Math.max(22, h * 0.28);
    const narrow = Math.max(8, h * 0.09);
    const neck0 = w * 0.42;
    const neck1 = w * 0.58;

    ctx.strokeStyle = "#3a3a3a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(left, mid - open);
    ctx.lineTo(neck0, mid - open);
    ctx.lineTo(neck0 + 28, mid - narrow);
    ctx.lineTo(neck1 - 28, mid - narrow);
    ctx.lineTo(neck1, mid - open);
    ctx.lineTo(right, mid - open);
    ctx.moveTo(left, mid + open);
    ctx.lineTo(neck0, mid + open);
    ctx.lineTo(neck0 + 28, mid + narrow);
    ctx.lineTo(neck1 - 28, mid + narrow);
    ctx.lineTo(neck1, mid + open);
    ctx.lineTo(right, mid + open);
    ctx.stroke();

    const progress = emitted / TOTAL;
    const fillX = left + (right - left) * progress;
    ctx.fillStyle = "rgba(220, 31, 58, 0.82)";
    ctx.beginPath();
    ctx.moveTo(left, mid - open + 4);
    ctx.lineTo(Math.min(fillX, neck0), mid - open + 4);
    if (fillX > neck0) {
      ctx.lineTo(Math.min(Math.max(fillX, neck0 + 28), neck1 - 28), mid - narrow + 3);
    }
    if (fillX > neck1) {
      ctx.lineTo(fillX, mid - open + 4);
      ctx.lineTo(fillX, mid + open - 4);
      ctx.lineTo(neck1, mid + open - 4);
      ctx.lineTo(neck1 - 28, mid + narrow - 3);
    } else if (fillX > neck0) {
      ctx.lineTo(Math.min(fillX, neck1 - 28), mid + narrow - 3);
    }
    ctx.lineTo(Math.min(fillX, neck0), mid + open - 4);
    ctx.lineTo(left, mid + open - 4);
    ctx.closePath();
    ctx.fill();

    const label = Math.max(11, Math.round(h * 0.09));
    ctx.fillStyle = "#a2a2a2";
    ctx.font = `${label}px IBM Plex Mono, monospace`;
    ctx.fillText("stdin", left, label + 8);
    const stdoutW = ctx.measureText("stdout").width;
    ctx.fillText("stdout", right - stdoutW, label + 8);
    ctx.fillStyle = "#dc1f3a";
    const rate = "--rate 2K";
    ctx.fillText(rate, (w - ctx.measureText(rate).width) / 2, h - 10);
  };

  const setIdle = (text) => {
    statusEl.textContent = text;
    countEl.textContent = String(Math.floor(emitted));
    timeEl.textContent = startedAt ? ((performance.now() - startedAt) / 1000).toFixed(1) : "0.0";
  };

  const finish = () => {
    running = false;
    emitted = TOTAL;
    startBtn.textContent = "start";
    const elapsed = (performance.now() - startedAt) / 1000;
    setIdle(`done. ${TOTAL} bytes in ${elapsed.toFixed(1)} s. the first burst was immediate.`);
    draw();
  };

  const step = (now) => {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    tokens = Math.min(BURST, tokens + RATE * dt);
    const n = Math.min(TOTAL - emitted, Math.floor(tokens));
    if (n > 0) {
      tokens -= n;
      emitted += n;
    }
    const elapsed = (now - startedAt) / 1000;
    countEl.textContent = String(emitted);
    timeEl.textContent = elapsed.toFixed(1);
    statusEl.textContent =
      emitted < BURST
        ? "burst leaving immediately."
        : "paced at 2K bytes per second.";
    draw();
    if (emitted >= TOTAL) {
      finish();
      return;
    }
    raf = window.requestAnimationFrame(step);
  };

  startBtn.addEventListener("click", () => {
    if (running) {
      running = false;
      window.cancelAnimationFrame(raf);
      startBtn.textContent = "start";
      setIdle("paused. the remaining bytes wait.");
      return;
    }
    if (emitted >= TOTAL) {
      emitted = 0;
      tokens = BURST;
    }
    running = true;
    startedAt = performance.now() - (emitted / RATE) * 1000;
    last = performance.now();
    startBtn.textContent = "pause";
    raf = window.requestAnimationFrame(step);
  });

  resetBtn.addEventListener("click", () => {
    running = false;
    window.cancelAnimationFrame(raf);
    emitted = 0;
    tokens = BURST;
    startedAt = 0;
    startBtn.textContent = "start";
    setIdle("idle. press start. 10240 bytes at 2K, burst first.");
    draw();
  });

  window.addEventListener("resize", draw);
  draw();
})();
