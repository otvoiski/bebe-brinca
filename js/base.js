'use strict';

/* Peças que todos os jogos usam: som, partículas e a tela de desenho. */

const $app = document.getElementById('app');
// Dentro do app Android existe esta ponte (ver android/): serve para sair da tela travada.
const tablet = window.Tablet || null;

const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const limita = (v, a, b) => Math.max(a, Math.min(b, v));
const TAU = Math.PI * 2;
function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}

/* ---------- Som (sintetizado, funciona sem internet) ---------- */
let ac, master;
function audio() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ac.createDynamicsCompressor();
    comp.connect(ac.destination);
    master = ac.createGain();
    master.gain.value = 0.7;
    master.connect(comp);
    // Um eco de sala bem curtinho deixa os sons menos "de computador".
    const n = Math.floor(ac.sampleRate * 0.9);
    const sala = ac.createBuffer(1, n, ac.sampleRate);
    const d = sala.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    const eco = ac.createConvolver();
    eco.buffer = sala;
    const quanto = ac.createGain();
    quanto.gain.value = 0.16;
    master.connect(eco); eco.connect(quanto); quanto.connect(comp);
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function tone(freq, { dur = 0.3, type = 'sine', vol = 0.25, delay = 0, to = null, attack = 0.01 } = {}) {
  const a = audio();
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(master);
  o.start(t);
  o.stop(t + dur + 0.05);
}
let chiado;
function ruido({ dur = 0.3, tipo = 'lowpass', de = 800, ate = de, q = 1, vol = 0.4, delay = 0 } = {}) {
  const a = audio();
  const t = a.currentTime + delay;
  if (!chiado) {
    chiado = a.createBuffer(1, a.sampleRate, a.sampleRate);
    const d = chiado.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const src = a.createBufferSource();
  src.buffer = chiado;
  src.loop = true;
  const f = a.createBiquadFilter();
  f.type = tipo;
  f.Q.value = q;
  f.frequency.setValueAtTime(de, t);
  f.frequency.exponentialRampToValueAtTime(ate, t + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f); f.connect(g); g.connect(master);
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur + 0.02);
}
const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
const sfx = {
  boing() { tone(180, { dur: 0.35, to: 520, type: 'triangle', vol: 0.3 }); },
  tap() { tone(rand(600, 900), { dur: 0.15, vol: 0.1 }); },
  plim(i) { const f = PENTA[i % PENTA.length]; tone(f, { dur: 0.7, vol: 0.2 }); tone(f * 3, { dur: 0.15, vol: 0.03 }); },
  bolha() { const f = rand(320, 520); tone(f, { dur: 0.11, to: f * 2.4, vol: 0.3 }); },
  tada() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, { dur: 0.45, delay: i * 0.1, type: 'triangle', vol: 0.2 }));
    [523, 659, 784].forEach(f => tone(f, { dur: 1, delay: 0.42, vol: 0.09 }));
  },
  whoosh() { ruido({ dur: 0.45, tipo: 'bandpass', de: 400, ate: 2600, q: 1.5, vol: 0.4 }); },
};

/* ---------- Partículas (desenhadas no canvas) ---------- */
function estrela(g, x, y, r, giro = 0) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = giro - Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.5 : r;
    g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
  }
  g.closePath();
}
function coracao(g, x, y, r) {
  g.beginPath();
  g.moveTo(x, y + r);
  g.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.9, y - r * 1.4, x, y - r * 0.4);
  g.bezierCurveTo(x + r * 0.9, y - r * 1.4, x + r * 1.7, y - r * 0.2, x, y + r);
  g.closePath();
}
const FESTA = ['#ff5d73', '#ffb52e', '#ffe14d', '#5fd36a', '#4cb8ff', '#b07cff', '#ff8ad1'];
class Particulas {
  constructor() { this.lista = []; }
  // forma: bola | estrela | coracao | caco | anel | texto
  solta(n, x, y, { forma = 'bola', cores = FESTA, r = 8, vel = 200, sobe = 0, grav = 0, vida = 0.9, texto = '' } = {}) {
    for (let i = 0; i < n && this.lista.length < 170; i++) {
      const a = rand(0, TAU), v = rand(vel * 0.35, vel);
      this.lista.push({
        forma, texto, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sobe, grav,
        r: r * rand(0.6, 1.25), cor: pick(cores), giro: rand(0, TAU), vg: rand(-6, 6),
        t: 0, vida: vida * rand(0.7, 1.2),
      });
    }
  }
  desenha(g, dt) {
    for (const p of this.lista) {
      p.t += dt;
      const k = p.t / p.vida;
      if (k >= 1) continue;
      p.vy += p.grav * dt;
      if (!p.grav) { p.vx *= 1 - 2 * dt; p.vy *= 1 - 2 * dt; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.giro += p.vg * dt;
      g.globalAlpha = k < 0.6 ? 1 : (1 - k) / 0.4;
      g.fillStyle = p.cor;
      if (p.forma === 'bola') { g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); }
      else if (p.forma === 'estrela') { estrela(g, p.x, p.y, p.r, p.giro); g.fill(); }
      else if (p.forma === 'coracao') { coracao(g, p.x, p.y, p.r); g.fill(); }
      else if (p.forma === 'anel') {
        g.strokeStyle = p.cor; g.lineWidth = p.r * 0.18 * (1 - k) + 1;
        g.beginPath(); g.arc(p.x, p.y, p.r * (0.3 + k), 0, TAU); g.stroke();
      } else if (p.forma === 'caco') {
        const c = Math.cos(p.giro) * p.r, s = Math.sin(p.giro) * p.r;
        g.beginPath(); g.moveTo(p.x + c, p.y + s); g.lineTo(p.x - s, p.y + c); g.lineTo(p.x - c * 0.6, p.y - s * 0.9); g.closePath(); g.fill();
      } else {
        g.font = `900 ${p.r * 2}px system-ui, sans-serif`; g.textAlign = 'center';
        g.lineWidth = p.r * 0.35; g.strokeStyle = '#fff'; g.lineJoin = 'round';
        g.strokeText(p.texto, p.x, p.y); g.fillText(p.texto, p.x, p.y);
      }
    }
    g.globalAlpha = 1;
    this.lista = this.lista.filter(p => p.t < p.vida);
  }
}

/* ---------- Tela de desenho com vários dedos ---------- */
// Devolve { W, H, U (1% do lado menor), g, fx, parar, novaCamada }.
// jogo.desenha(t, dt) roda a cada quadro; toca/move/solta recebem (x, y, dedo).
function palco(s, jogo) {
  const cv = el('canvas', 'palco');
  s.appendChild(cv);
  const g = cv.getContext('2d');
  // Desenhar em resolução cheia pesa demais no tablet; 1,5 já fica nítido.
  const dpr = Math.min(1.5, window.devicePixelRatio || 1);
  const W = s.clientWidth, H = s.clientHeight;
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(H * dpr);
  const p = { W, H, U: Math.min(W, H) / 100, dpr, g, cv, fx: new Particulas() };
  // Imagem parada (cenário, por exemplo), desenhada uma vez só. "conta" recebe o contexto em px da tela.
  p.novaCamada = (conta, w = W, h = H) => {
    const c = document.createElement('canvas');
    c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr);
    const cg = c.getContext('2d');
    cg.scale(dpr, dpr);
    if (conta) conta(cg);
    c.w = w; c.h = h; c.g = cg;
    return c;
  };
  p.cola = (camada, x = 0, y = 0) => g.drawImage(camada, x, y, camada.w, camada.h);

  const dedos = new Map();
  cv.addEventListener('pointerdown', e => {
    try { cv.setPointerCapture(e.pointerId); } catch (_) { /* toque já terminou */ }
    const d = { x: e.clientX, y: e.clientY };
    dedos.set(e.pointerId, d);
    jogo.toca?.(d.x, d.y, d);
  });
  cv.addEventListener('pointermove', e => {
    const d = dedos.get(e.pointerId);
    if (!d) return;
    const juntos = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    for (const ev of (juntos.length ? juntos : [e])) {
      const ax = d.x, ay = d.y;
      d.x = ev.clientX; d.y = ev.clientY;
      jogo.move?.(d.x, d.y, d, ax, ay);
    }
  });
  const fim = e => {
    const d = dedos.get(e.pointerId);
    if (!d) return;
    dedos.delete(e.pointerId);
    jogo.solta?.(d);
  };
  cv.addEventListener('pointerup', fim);
  cv.addEventListener('pointercancel', fim);
  p.dedos = dedos;

  let raf = 0, antes = performance.now();
  const quadro = t => {
    raf = requestAnimationFrame(quadro);
    const dt = Math.min(0.05, Math.max(0, (t - antes) / 1000));
    antes = t;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    jogo.desenha(t / 1000, dt);
    p.fx.desenha(g, dt);
  };
  p.comeca = () => { raf = requestAnimationFrame(quadro); };
  // Girou ou mudou de tamanho: recomeça o jogo na medida nova.
  let timer = 0;
  const mudou = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (s.clientWidth !== W || s.clientHeight !== H) show(jogo.tela);
    }, 300);
  };
  window.addEventListener('resize', mudou);
  p.parar = () => {
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    window.removeEventListener('resize', mudou);
    dedos.forEach(d => jogo.solta?.(d));
  };
  return p;
}

// Botão redondo que funciona no primeiro toque e não deixa o toque passar para o jogo.
function botao(cls, icone, aoTocar) {
  const b = el('button', cls, icone);
  b.addEventListener('pointerdown', e => { e.stopPropagation(); aoTocar(b); });
  return b;
}
function olho(g, x, y, r, ox = 0, oy = 0, fechado = false) {
  if (fechado) {
    g.strokeStyle = '#33263f'; g.lineWidth = r * 0.4; g.lineCap = 'round';
    g.beginPath(); g.arc(x, y + r * 0.3, r * 0.7, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    return;
  }
  g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.fillStyle = '#33263f'; g.beginPath(); g.arc(x + ox * r * 0.35, y + oy * r * 0.35, r * 0.62, 0, TAU); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(x + ox * r * 0.35 - r * 0.2, y + oy * r * 0.35 - r * 0.24, r * 0.22, 0, TAU); g.fill();
}
