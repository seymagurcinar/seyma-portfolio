// Yıl
document.getElementById('yr').textContent = new Date().getFullYear();

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Yazı efekti
const typed = document.getElementById('typed');
const words = ['Yapay Zekâ', 'İHA ve Otonom Sistemler', 'Robotik', 'Yazılım Geliştirme'];
if (reduce) {
  typed.textContent = words.join(' · ');
} else {
  let w = 0, c = 0, del = false;
  (function tick() {
    const word = words[w];
    c += del ? -1 : 1;
    typed.textContent = word.slice(0, c);
    let wait = del ? 40 : 90;
    if (!del && c === word.length) { del = true; wait = 1400; }
    else if (del && c === 0) { del = false; w = (w + 1) % words.length; wait = 300; }
    setTimeout(tick, wait);
  })();
}

// Drone rotada ilerler
const route = document.getElementById('route');
const drone = document.getElementById('drone');
const tele = document.getElementById('tele');
if (route && drone) {
  const len = route.getTotalLength();
  const place = t => {
    const p = route.getPointAtLength(t * len);
    drone.setAttribute('transform', `translate(${p.x} ${p.y})`);
    const alt = Math.round(120 - p.y * 0.3 + 30);
    const mode = t > 0.9 ? 'RTL' : (t > 0.28 && t < 0.38 ? 'Hold' : 'Görev');
    tele.innerHTML = `Mod: ${mode} &nbsp;|&nbsp; İrtifa: ${Math.max(alt, 0)} m`;
  };
  if (reduce) { place(0.3); }
  else {
    let start = null;
    const dur = 14000;
    (function frame(ts) {
      if (start === null) start = ts;
      place(((ts - start) % dur) / dur);
      requestAnimationFrame(frame);
    })(performance.now());
  }
}

// Mobil menü
const burger = document.getElementById('burger');
const menu = document.getElementById('menu');
burger.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  burger.setAttribute('aria-expanded', open);
});
menu.addEventListener('click', e => {
  if (e.target.tagName === 'A') { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
});

// Aktif menü bağlantısı
const links = [...menu.querySelectorAll('a')];
const io = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) {
      links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id));
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach(s => io.observe(s));

// İletişim formu: e-posta uygulamasını açar (sunucu gerekmez)
document.getElementById('form').addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('fn').value;
  const msg = document.getElementById('fm').value;
  const subject = encodeURIComponent('Web sitesinden mesaj: ' + name);
  const body = encodeURIComponent(msg + '\n\n– ' + name);
  window.location.href = `mailto:seymagurcinar1@gmail.com?subject=${subject}&body=${body}`;
});

// ===== Teknoloji arka planı: devre kartı izleri + veri sinyalleri + ağ düğümleri =====
(function () {
  const cv = document.createElement('canvas');
  cv.id = 'techbg';
  cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const ctx = cv.getContext('2d');
  const G = 40; // ızgara aralığı
  let W, H, traces, nodes;
  const mouse = { x: -999, y: -999 };

  // Izgaraya oturan, 90° ve 45° dönüşlü rastgele devre izi
  function makeTrace() {
    const dirs = [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
    let x = Math.round(Math.random() * W / G) * G;
    let y = Math.round(Math.random() * H / G) * G;
    let d = Math.floor(Math.random() * 8);
    const pts = [[x, y]];
    const segs = 5 + Math.floor(Math.random() * 6);
    for (let k = 0; k < segs; k++) {
      const steps = 1 + Math.floor(Math.random() * 4);
      x += dirs[d][0] * G * steps; y += dirs[d][1] * G * steps;
      pts.push([x, y]);
      d = (d + (Math.random() < .5 ? 1 : 7)) % 8;       // 45° sağa/sola
      if (Math.random() < .3) d = (d + (Math.random() < .5 ? 1 : 7)) % 8;
    }
    const cum = [0];
    for (let k = 1; k < pts.length; k++)
      cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    return { pts, cum, len: cum[cum.length - 1], pos: Math.random() * cum[cum.length - 1],
             speed: .6 + Math.random() * 1.1, hue: Math.random() < .3 ? 'p' : 'c' };
  }
  function pointAt(t, dist) {
    let k = 1;
    while (k < t.cum.length - 1 && t.cum[k] < dist) k++;
    const f = (dist - t.cum[k - 1]) / ((t.cum[k] - t.cum[k - 1]) || 1);
    return [t.pts[k - 1][0] + (t.pts[k][0] - t.pts[k - 1][0]) * f,
            t.pts[k - 1][1] + (t.pts[k][1] - t.pts[k - 1][1]) * f];
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const tn = Math.min(40, Math.floor(W * H / 24000));
    traces = Array.from({ length: tn }, makeTrace);
    const n = Math.min(40, Math.floor(W * H / 40000));
    nodes = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35
    }));
  }
  resize();
  addEventListener('resize', resize);
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // devre izleri
    ctx.lineWidth = 1.5;
    ctx.lineJoin = 'round';
    for (const t of traces) {
      ctx.strokeStyle = t.hue === 'p' ? 'rgba(255,43,214,.20)' : 'rgba(0,229,255,.20)';
      ctx.beginPath();
      t.pts.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
      ctx.stroke();
      // uç pedleri
      for (const p of [t.pts[0], t.pts[t.pts.length - 1]]) {
        ctx.beginPath(); ctx.arc(p[0], p[1], 4, 0, 6.283);
        ctx.stroke();
      }
    }

    // veri sinyalleri (iz boyunca akan parlak noktalar + kuyruk)
    ctx.shadowBlur = 14;
    for (const t of traces) {
      const col = t.hue === 'p' ? '255,43,214' : '0,229,255';
      ctx.shadowColor = `rgb(${col})`;
      for (let k = 0; k < 14; k++) {
        const d = t.pos - k * 5;
        if (d < 0 || d > t.len) continue;
        const [x, y] = pointAt(t, d);
        ctx.fillStyle = `rgba(${col},${1 - k / 14})`;
        ctx.beginPath(); ctx.arc(x, y, 3 - k * .15, 0, 6.283); ctx.fill();
      }
      t.pos += t.speed;
      if (t.pos > t.len + 80) t.pos = -Math.random() * 200;
    }
    ctx.shadowBlur = 0;

    // ağ düğümleri
    for (const p of nodes) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 160) {
          ctx.strokeStyle = `rgba(0,229,255,${(1 - d / 160) * .35})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (dm < 190) {
        ctx.strokeStyle = `rgba(255,43,214,${(1 - dm / 190) * .8})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
      ctx.fillStyle = '#00E5FF';
      ctx.beginPath(); ctx.arc(a.x, a.y, 2, 0, 6.283); ctx.fill();
    }
  }

  if (reduce) { draw(); return; }
  let raf;
  const loop = () => { draw(); raf = requestAnimationFrame(loop); };
  loop();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf); else loop();
  });
})();