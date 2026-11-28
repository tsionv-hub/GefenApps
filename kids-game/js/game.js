// Pop the Balloons — a simple, no-lose game for kids.
// Plain JS, no build step: open index.html in Chrome.

(() => {
  const COLORS = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93', '#ff70a6', '#ff924c'];
  const CHEERS = ['כל הכבוד! 🎉', 'מדהים! 🌟', 'אלופים! 🏆', 'יופי! 👏', 'וואו! 🚀'];
  const SPAWN_EVERY_MS = 900;
  const CHEER_EVERY = 10;

  const playfield = document.getElementById('playfield');
  const scoreEl = document.getElementById('score');
  const startScreen = document.getElementById('start-screen');
  const startBtn = document.getElementById('start-btn');
  const soundBtn = document.getElementById('sound-btn');
  const cheerEl = document.getElementById('cheer');

  let score = 0;
  let soundOn = true;
  let audioCtx = null;
  let balloons = [];
  let lastSpawn = 0;
  let lastFrame = 0;
  let running = false;

  const rand = (min, max) => Math.random() * (max - min) + min;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function playPop() {
    if (!soundOn) return;
    audioCtx ??= new AudioContext();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const now = audioCtx.currentTime;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(rand(500, 900), now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.15);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  function spawnBalloon() {
    const el = document.createElement('div');
    el.className = 'balloon';
    el.style.background = pick(COLORS);
    const x = rand(10, Math.max(20, window.innerWidth - 100));
    const b = {
      el,
      x,
      y: window.innerHeight + 20,
      speed: rand(60, 130),          // px per second — slow enough for little hands
      wobble: rand(0, Math.PI * 2),
    };
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      popBalloon(b);
    });
    playfield.appendChild(el);
    balloons.push(b);
  }

  function popBalloon(b) {
    const rect = b.el.getBoundingClientRect();
    const boom = document.createElement('div');
    boom.className = 'pop';
    boom.textContent = '💥';
    boom.style.left = `${rect.left + 15}px`;
    boom.style.top = `${rect.top + 20}px`;
    playfield.appendChild(boom);
    setTimeout(() => boom.remove(), 400);

    removeBalloon(b);
    playPop();
    score++;
    scoreEl.textContent = score;
    if (score % CHEER_EVERY === 0) showCheer();
  }

  function removeBalloon(b) {
    b.el.remove();
    balloons = balloons.filter((x) => x !== b);
  }

  function showCheer() {
    cheerEl.textContent = pick(CHEERS);
    cheerEl.hidden = false;
    // restart the CSS animation
    cheerEl.style.animation = 'none';
    void cheerEl.offsetWidth;
    cheerEl.style.animation = '';
    setTimeout(() => { cheerEl.hidden = true; }, 1500);
  }

  function tick(t) {
    if (!running) return;
    const dt = lastFrame ? (t - lastFrame) / 1000 : 0;
    lastFrame = t;

    if (t - lastSpawn > SPAWN_EVERY_MS) {
      spawnBalloon();
      lastSpawn = t;
    }

    for (const b of [...balloons]) {
      b.y -= b.speed * dt;
      b.wobble += dt * 2;
      const wx = Math.sin(b.wobble) * 12;
      b.el.style.transform = `translate(${b.x + wx}px, ${b.y}px)`;
      if (b.y < -180) removeBalloon(b); // floated away — no penalty
    }

    requestAnimationFrame(tick);
  }

  function start() {
    startScreen.hidden = true;
    startScreen.style.display = 'none';
    running = true;
    lastFrame = 0;
    requestAnimationFrame(tick);
  }

  startBtn.addEventListener('click', start);
  soundBtn.addEventListener('click', () => {
    soundOn = !soundOn;
    soundBtn.textContent = soundOn ? '🔊' : '🔇';
  });

  // Pause when the tab is hidden so balloons don't pile up.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      running = false;
    } else if (startScreen.hidden) {
      running = true;
      lastFrame = 0;
      requestAnimationFrame(tick);
    }
  });
})();
