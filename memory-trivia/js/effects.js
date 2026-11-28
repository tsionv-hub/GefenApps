// Visual effects: celebrations when a pair is taken.
// Exposes a global `Effects` with celebrate().

const Effects = (() => {
  const COLORS = ['#e5484d', '#ffb400', '#2fb344', '#2b59c3', '#9b4dca', '#ff70a6', '#00b5d8'];
  const r = (min, max) => Math.random() * (max - min) + min;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // ---------- Celebrations (drawn on one full-screen canvas) ----------
  const canvas = document.createElement('canvas');
  canvas.className = 'fx-canvas';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  let particles = [];
  let running = false;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  const W = () => canvas.width;
  const H = () => canvas.height;

  // Each kind returns a list of particles; each particle has update(dt) -> alive? and draw().
  const KINDS = {
    confetti() {
      return Array.from({ length: 160 }, () => {
        const p = {
          x: r(0, W()), y: r(-H() * 0.6, -10),
          vx: r(-60, 60), vy: r(120, 260),
          rot: r(0, 6), vr: r(-8, 8),
          w: r(6, 12), h: r(10, 18), color: pick(COLORS), t: 0,
        };
        p.update = (dt) => {
          p.t += dt; p.x += (p.vx + Math.sin(p.t * 4) * 40) * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
          return p.y < H() + 30;
        };
        p.draw = () => {
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.fillStyle = p.color; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.t * 5)));
          ctx.restore();
        };
        return p;
      });
    },

    fireworks() {
      const list = [];
      for (let k = 0; k < 6; k++) {
        const cx = r(W() * 0.15, W() * 0.85);
        const cy = r(H() * 0.15, H() * 0.5);
        const color = pick(COLORS);
        const delay = k * 0.35;
        for (let i = 0; i < 70; i++) {
          const angle = (i / 70) * Math.PI * 2;
          const speed = r(120, 320);
          const p = { x: cx, y: cy, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1.4, t: -delay, color };
          p.update = (dt) => {
            p.t += dt;
            if (p.t < 0) return true;
            p.x += p.vx * dt; p.y += p.vy * dt;
            p.vx *= 0.97; p.vy = p.vy * 0.97 + 200 * dt;
            return p.t < p.life;
          };
          p.draw = () => {
            if (p.t < 0) return;
            ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
            ctx.fillStyle = p.color;
            ctx.beginPath(); ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha = 1;
          };
          list.push(p);
        }
      }
      return list;
    },

    balloons() {
      return Array.from({ length: 18 }, () => {
        const p = {
          x: r(30, W() - 30), y: H() + r(40, 400),
          vy: r(160, 280), size: r(28, 44), color: pick(COLORS), t: r(0, 6),
        };
        p.update = (dt) => { p.t += dt; p.y -= p.vy * dt; return p.y > -p.size * 4; };
        p.draw = () => {
          const x = p.x + Math.sin(p.t * 2) * 14;
          ctx.strokeStyle = '#777'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(x, p.y + p.size * 1.2);
          ctx.quadraticCurveTo(x + 8, p.y + p.size * 2, x, p.y + p.size * 2.8); ctx.stroke();
          ctx.fillStyle = p.color;
          ctx.beginPath(); ctx.ellipse(x, p.y, p.size, p.size * 1.2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.45)';
          ctx.beginPath(); ctx.ellipse(x - p.size * 0.35, p.y - p.size * 0.4, p.size * 0.18, p.size * 0.3, -0.4, 0, Math.PI * 2); ctx.fill();
        };
        return p;
      });
    },

    stars() {
      return Array.from({ length: 60 }, () => {
        const p = {
          x: r(0, W()), y: r(-H() * 0.7, -20), vy: r(140, 260),
          rot: r(0, 6), vr: r(-3, 3), size: r(22, 44), ch: pick(['⭐', '🌟', '✨']),
        };
        p.update = (dt) => { p.y += p.vy * dt; p.rot += p.vr * dt; return p.y < H() + 50; };
        p.draw = () => {
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.font = `${p.size}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(p.ch, 0, 0); ctx.restore();
        };
        return p;
      });
    },

    emojiBurst() {
      const cx = W() / 2;
      const cy = H() / 2;
      return Array.from({ length: 45 }, () => {
        const angle = r(0, Math.PI * 2);
        const speed = r(250, 600);
        const p = {
          x: cx, y: cy, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 200,
          size: r(26, 46), ch: pick(['🎉', '🥳', '👏', '💪', '🏆', '❤️']), t: 0,
        };
        p.update = (dt) => {
          p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt;
          return p.t < 2.4 && p.y < H() + 60;
        };
        p.draw = () => {
          ctx.font = `${p.size}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(p.ch, p.x, p.y);
        };
        return p;
      });
    },
  };

  // A shuffled "bag" so every celebration is different from the previous ones.
  let bag = [];
  function nextKind() {
    if (!bag.length) {
      bag = Object.keys(KINDS).sort(() => Math.random() - 0.5);
    }
    return bag.pop();
  }

  let last = 0;
  function frame(t) {
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
    last = t;
    ctx.clearRect(0, 0, W(), H());
    particles = particles.filter((p) => p.update(dt));
    for (const p of particles) p.draw();
    if (particles.length) {
      requestAnimationFrame(frame);
    } else {
      running = false;
      ctx.clearRect(0, 0, W(), H());
    }
  }

  function celebrate(kind = nextKind()) {
    particles.push(...KINDS[kind]());
    if (!running) {
      running = true;
      last = 0;
      requestAnimationFrame(frame);
    }
  }
  return { celebrate };
})();
