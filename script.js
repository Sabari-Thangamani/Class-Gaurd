const loader = document.getElementById("loader");
const timelineItems = Array.from(document.querySelectorAll(".timeline li"));
const timelineProgress = document.getElementById("timeline-progress");
const scenes = Array.from(document.querySelectorAll(".scene"));
const revealItems = Array.from(document.querySelectorAll("[data-reveal]"));
const videos = Array.from(document.querySelectorAll("[data-video-scene]"));
const timerEl = document.getElementById("usage-timer");
const replayBtn = document.getElementById("replay-btn");
const liveDemoBtn = document.getElementById("live-demo-btn");
const launchDemoBtn = document.getElementById("launch-demo");
const demoModal = document.getElementById("demo-modal");
const demoSteps = document.getElementById("demo-steps");
const closeDemoBtn = document.getElementById("close-demo");
const cursorGlow = document.getElementById("cursor-glow");
const aiThought = document.getElementById("ai-thought");
const alertFlash = document.getElementById("alert-flash");
const interactiveToggle = document.getElementById("interactive-toggle");
const fullscreenBtn = document.getElementById("fullscreen-btn");
const interactiveTargets = Array.from(document.querySelectorAll("[data-interactive]"));
const hudCounts = Array.from(document.querySelectorAll(".hud-count"));
const glassPanels = Array.from(document.querySelectorAll(".glass-panel"));
const outro = document.getElementById("cinematic-outro");

let timerAnimated = false;
let interactiveMode = false;
let outroShown = false;
let audioContext;
const sceneSoundPlayed = new Set();
const aiMessages = {
  scene1: "Monitoring classroom...",
  scene2: "Analyzing behavior...",
  scene3: "Violation detected...",
  scene4: "Validating threshold...",
  scene5: "Sending alert...",
  scene6: "Delivering message to faculty...",
  scene7: "Classroom stability restored..."
};

window.addEventListener("load", () => {
  setTimeout(() => loader.classList.add("hide"), 1200);
});

document.addEventListener("DOMContentLoaded", () => {
  optimizeVideoPreload();
  initReveal();
  initSceneObserver();
  initVideoObserver();
  initTimelineClicks();
  initParticles();
  initCursorGlow();
  initButtons();
  initClickSoundAndRipple();
  initHudCounters();
  initInteractiveMode();
  initTiltDepth();
  initOutroTrigger();
});

function optimizeVideoPreload() {
  videos.forEach((video, index) => {
    if (index > 1) {
      video.preload = "none";
    }
  });
}

function initReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }
        entry.target.classList.add("show");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.15 }
  );

  revealItems.forEach((item) => observer.observe(item));
}

function initSceneObserver() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        const sceneId = entry.target.id;
        const index = Number(entry.target.dataset.sceneIndex || 0);
        document.body.dataset.scene = sceneId;
        activateTimeline(sceneId, index);
        updateAiThought(sceneId);

        if (sceneId === "scene4") {
          animateTimer();
        }
        if (sceneId === "scene3" && !sceneSoundPlayed.has("scene3")) {
          playTone(240, 0.12, 0.05);
          sceneSoundPlayed.add("scene3");
        }
        if (sceneId === "scene5" && !sceneSoundPlayed.has("scene5")) {
          triggerAlertImpact();
          startAlertTypewriter();
          playAlertSpatialTone();
          sceneSoundPlayed.add("scene5");
        }
      });
    },
    { threshold: 0.55 }
  );

  scenes.forEach((scene) => observer.observe(scene));
}

function initVideoObserver() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const video = entry.target;
        if (!entry.isIntersecting) {
          video.pause();
          return;
        }
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {});
        }
      });
    },
    { threshold: 0.45 }
  );

  videos.forEach((video) => observer.observe(video));
}

function initTimelineClicks() {
  timelineItems.forEach((item) => {
    item.addEventListener("click", () => {
      const targetId = item.dataset.target;
      const targetScene = document.getElementById(targetId);
      if (targetScene) {
        targetScene.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });
}

function activateTimeline(sceneId, index) {
  timelineItems.forEach((item) => {
    item.classList.toggle("active", item.dataset.target === sceneId);
  });
  const total = Math.max(timelineItems.length - 1, 1);
  const ratio = ((index + 1) / (total + 1)) * 100;
  timelineProgress.style.height = `${ratio}%`;
}

function updateAiThought(sceneId) {
  if (!aiThought) {
    return;
  }
  aiThought.textContent = aiMessages[sceneId] || "Monitoring classroom...";
}

function animateTimer() {
  if (timerAnimated) {
    return;
  }
  timerAnimated = true;

  const start = performance.now();
  const duration = 1800;

  function frame(now) {
    const t = Math.min((now - start) / duration, 1);
    const value = Math.floor(t * 20);
    timerEl.textContent = String(value);
    if (t < 1) {
      requestAnimationFrame(frame);
    }
  }

  requestAnimationFrame(frame);
}

function triggerAlertImpact() {
  alertFlash.classList.remove("show");
  void alertFlash.offsetWidth;
  alertFlash.classList.add("show");

  document.body.classList.add("scene-shake");
  setTimeout(() => document.body.classList.remove("scene-shake"), 400);
}

function startAlertTypewriter() {
  const lines = document.querySelectorAll("#scene5 .alert-card p");
  lines.forEach((line, idx) => {
    const full = line.dataset.fullText || line.textContent;
    line.dataset.fullText = full;
    line.textContent = "";
    line.classList.add("typewriter");

    setTimeout(() => {
      let i = 0;
      const interval = setInterval(() => {
        line.textContent = full.slice(0, i + 1);
        i += 1;
        if (i >= full.length) {
          clearInterval(interval);
          line.classList.remove("typewriter");
        }
      }, 16);
    }, idx * 170);
  });
}

function initButtons() {
  replayBtn.addEventListener("click", () => {
    timerAnimated = false;
    timerEl.textContent = "0";
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  liveDemoBtn.addEventListener("click", runSimulation);
  launchDemoBtn.addEventListener("click", runSimulation);

  closeDemoBtn.addEventListener("click", closeSimulation);

  demoModal.addEventListener("click", (event) => {
    if (event.target === demoModal) {
      closeSimulation();
    }
  });

  fullscreenBtn.addEventListener("click", toggleFullscreen);

  document.addEventListener("keydown", (event) => {
    if (event.key.toLowerCase() === "f") {
      toggleFullscreen();
    }
  });
}

function runSimulation() {
  demoModal.classList.add("show");
  demoModal.setAttribute("aria-hidden", "false");
  demoSteps.innerHTML = "";

  const steps = [
    "Camera monitoring classroom...",
    "Student mobile usage detected...",
    "Analyzing usage duration: 20+ seconds...",
    "Violation alert generated for SABARI T...",
    "Alert message sent to faculty successfully."
  ];

  steps.forEach((text, index) => {
    setTimeout(() => {
      const li = document.createElement("li");
      li.textContent = text;
      demoSteps.appendChild(li);

      if (index === 1) {
        playTone(240, 0.12, 0.05);
      }
      if (index === 3) {
        playAlertSpatialTone();
      }
    }, 650 * index);
  });
}

function closeSimulation() {
  demoModal.classList.remove("show");
  demoModal.setAttribute("aria-hidden", "true");
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
}

function initInteractiveMode() {
  interactiveToggle.addEventListener("click", () => {
    interactiveMode = !interactiveMode;
    document.body.classList.toggle("interactive-on", interactiveMode);
    interactiveToggle.textContent = `Interactive Mode: ${interactiveMode ? "ON" : "OFF"}`;
    interactiveToggle.setAttribute("aria-pressed", String(interactiveMode));
  });

  interactiveTargets.forEach((target) => {
    target.addEventListener("mouseenter", () => document.body.classList.add("hovering-interactive"));
    target.addEventListener("mouseleave", () => document.body.classList.remove("hovering-interactive"));

    target.addEventListener("click", () => {
      if (!interactiveMode) {
        return;
      }
      const role = target.dataset.interactive;
      if (role === "student") {
        updateAiThought("scene3");
        document.getElementById("scene4")?.scrollIntoView({ behavior: "smooth", block: "start" });
        playTone(260, 0.1, 0.06);
      }
      if (role === "teacher") {
        updateAiThought("scene5");
        document.getElementById("scene5")?.scrollIntoView({ behavior: "smooth", block: "start" });
        triggerAlertImpact();
        playAlertSpatialTone();
      }
    });
  });
}

function initHudCounters() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }
        const el = entry.target;
        const target = Number(el.dataset.target || 0);
        const start = performance.now();
        const duration = 1600;

        function step(now) {
          const progress = Math.min((now - start) / duration, 1);
          const value = target * progress;
          el.textContent = Number.isInteger(target) ? String(Math.round(value)) : value.toFixed(1);
          if (progress < 1) {
            requestAnimationFrame(step);
          }
        }

        requestAnimationFrame(step);
        observer.unobserve(el);
      });
    },
    { threshold: 0.6 }
  );

  hudCounts.forEach((counter) => observer.observe(counter));
}

function initTiltDepth() {
  if (window.innerWidth < 900) {
    return;
  }

  glassPanels.forEach((panel) => {
    panel.addEventListener("mousemove", (event) => {
      const rect = panel.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      const rx = (0.5 - py) * 5;
      const ry = (px - 0.5) * 7;
      panel.style.transform = `perspective(1200px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(6px)`;
    });

    panel.addEventListener("mouseleave", () => {
      panel.style.transform = "";
    });
  });
}

function initCursorGlow() {
  if (!cursorGlow || window.innerWidth < 760) {
    return;
  }

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let posX = mouseX;
  let posY = mouseY;

  window.addEventListener("mousemove", (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
  });

  function render() {
    posX += (mouseX - posX) * 0.14;
    posY += (mouseY - posY) * 0.14;
    cursorGlow.style.left = `${posX}px`;
    cursorGlow.style.top = `${posY}px`;
    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
}

function initParticles() {
  const canvas = document.getElementById("particle-canvas");
  if (!canvas) {
    return;
  }

  const ctx = canvas.getContext("2d");
  const particles = [];
  const particleCount = Math.min(74, Math.floor(window.innerWidth / 18));

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createParticle() {
    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      r: Math.random() * 2 + 0.45
    };
  }

  resize();
  for (let i = 0; i < particleCount; i += 1) {
    particles.push(createParticle());
  }

  function drawWaveLines() {
    ctx.beginPath();
    const amp = 14;
    const baseY = canvas.height * 0.8;
    for (let x = 0; x <= canvas.width; x += 12) {
      const y = baseY + Math.sin((x + performance.now() * 0.08) * 0.01) * amp;
      if (x === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.strokeStyle = "rgba(0, 209, 255, 0.12)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  function updateAndDraw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < -10 || p.x > canvas.width + 10 || p.y < -10 || p.y > canvas.height + 10) {
        Object.assign(p, createParticle());
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0, 209, 255, 0.68)";
      ctx.fill();
    });

    for (let i = 0; i < particles.length; i += 1) {
      for (let j = i + 1; j < particles.length; j += 1) {
        const a = particles[i];
        const b = particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 118) {
          const alpha = (1 - dist / 118) * 0.2;
          ctx.strokeStyle = `rgba(123, 97, 255, ${alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    drawWaveLines();
    requestAnimationFrame(updateAndDraw);
  }

  updateAndDraw();
  window.addEventListener("resize", resize);
}

function initClickSoundAndRipple() {
  const clickables = document.querySelectorAll("button, .timeline li");
  clickables.forEach((el) => {
    el.addEventListener("click", (event) => {
      createRipple(event, el);
      playCenterClickTone();
    });
  });
}

function createRipple(event, element) {
  if (!(element instanceof HTMLElement)) {
    return;
  }
  const ripple = document.createElement("span");
  ripple.className = "ripple";

  const rect = element.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const x = event.clientX - rect.left - size / 2;
  const y = event.clientY - rect.top - size / 2;

  ripple.style.width = `${size}px`;
  ripple.style.height = `${size}px`;
  ripple.style.left = `${x}px`;
  ripple.style.top = `${y}px`;

  element.appendChild(ripple);
  setTimeout(() => ripple.remove(), 560);
}

function getAudioContext() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioContext;
}

function playCenterClickTone() {
  playSpatialTone(510, 0.055, 0.03, 0);
}

function playAlertSpatialTone() {
  playSpatialTone(690, 0.11, 0.06, 1);
}

function playTone(freq, duration, volume) {
  playSpatialTone(freq, duration, volume, 0);
}

function playSpatialTone(freq, duration, volume, panValue) {
  try {
    const ctx = getAudioContext();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;

    oscillator.type = "triangle";
    oscillator.frequency.value = freq;
    gain.gain.value = volume;

    oscillator.connect(gain);
    if (panner) {
      panner.pan.value = panValue;
      gain.connect(panner);
      panner.connect(ctx.destination);
    } else {
      gain.connect(ctx.destination);
    }

    oscillator.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    oscillator.stop(ctx.currentTime + duration);
  } catch (error) {
    // Browser policy may block audio until user interaction.
  }
}

function initOutroTrigger() {
  const finalSection = document.getElementById("final");
  if (!finalSection || !outro) {
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting || outroShown) {
          return;
        }
        outroShown = true;
        setTimeout(() => {
          outro.classList.add("show");
          setTimeout(() => outro.classList.remove("show"), 2200);
        }, 700);
      });
    },
    { threshold: 0.75 }
  );

  observer.observe(finalSection);
}
