'use strict';

/* ---------- Bolhas: um aquário vivo ----------
   Estourar uma bolha solta o peixinho que está dentro. Os peixes vêm atrás do dedo
   e dão cambalhota quando tocados. De tempos em tempos passa uma baleia. */
const PEIXES = [
  { corpo: '#ff8a3d', claro: '#ffd9a8', risca: '#ffffff', alto: 0.62 },
  { corpo: '#ffd23f', claro: '#fff3b8', risca: '#3f6fd8', alto: 0.85 },
  { corpo: '#ff6fa5', claro: '#ffc9de', risca: '#ffe3ef', alto: 0.55 },
  { corpo: '#7ee081', claro: '#d8f8c9', risca: '#2fa36b', alto: 0.7 },
  { corpo: '#a583ff', claro: '#ddd0ff', risca: '#ffe14d', alto: 0.6 },
  { corpo: '#ff5a5a', claro: '#ffc2b0', risca: '#ffffff', alto: 0.78 },
];

function desenhaPeixe(g, c, r, t, nado = 1) {
  const h = r * c.alto, rabo = Math.sin(t * 9 * nado) * 0.28;
  g.fillStyle = c.corpo;
  g.save(); // rabo
  g.translate(-r * 0.82, 0); g.scale(1 - Math.abs(rabo) * 0.5, 1); g.rotate(rabo * 0.6);
  g.beginPath(); g.moveTo(r * 0.12, 0);
  g.quadraticCurveTo(-r * 0.4, -h * 1.05, -r * 0.72, -h * 0.85);
  g.quadraticCurveTo(-r * 0.45, 0, -r * 0.72, h * 0.85);
  g.quadraticCurveTo(-r * 0.4, h * 1.05, r * 0.12, 0);
  g.fill(); g.restore();
  g.beginPath(); // barbatana de cima
  g.moveTo(-r * 0.45, -h * 0.75); g.quadraticCurveTo(-r * 0.15, -h * 1.75, r * 0.4, -h * 0.8); g.fill();
  g.save(); // corpo
  g.beginPath(); g.ellipse(0, 0, r, h, 0, 0, TAU); g.fill(); g.clip();
  g.fillStyle = c.claro;
  g.beginPath(); g.ellipse(r * 0.1, h * 0.85, r * 0.95, h * 0.7, 0, 0, TAU); g.fill();
  g.strokeStyle = c.risca; g.lineWidth = r * 0.17;
  for (const x of [-0.42, 0.02]) {
    g.beginPath(); g.moveTo(r * x, -h); g.quadraticCurveTo(r * (x + 0.2), 0, r * x, h); g.stroke();
  }
  g.fillStyle = 'rgba(255,255,255,.35)';
  g.beginPath(); g.ellipse(0, -h * 0.66, r * 0.6, h * 0.14, 0, 0, TAU); g.fill();
  g.restore();
  g.fillStyle = c.corpo; g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = r * 0.05;
  g.save(); g.translate(-r * 0.05, h * 0.3); g.rotate(0.5 + rabo); // nadadeira
  g.beginPath(); g.ellipse(-r * 0.16, 0, r * 0.28, r * 0.15, 0, 0, TAU); g.fill(); g.stroke(); g.restore();
  olho(g, r * 0.52, -h * 0.18, r * 0.2, 0.6, 0);
  g.fillStyle = 'rgba(255,90,120,.35)'; g.beginPath(); g.arc(r * 0.5, h * 0.28, r * 0.13, 0, TAU); g.fill();
  g.strokeStyle = '#33263f'; g.lineWidth = r * 0.06; g.lineCap = 'round';
  g.beginPath(); g.arc(r * 0.76, h * 0.12, r * 0.13, 0.3, 2.2); g.stroke();
}

function bolhas(s) {
  s.classList.add('g-bolhas');
  const jogo = { tela: bolhas };
  const p = palco(s, jogo);
  const { W, H, U, g, fx } = p;
  homeButton(s);
  const CHAO = H - 13 * U;
  const RB = 13 * U; // raio da bolha no desenho pronto

  /* cenário parado */
  const fundo = p.novaCamada(c => {
    const agua = c.createLinearGradient(0, 0, 0, H);
    agua.addColorStop(0, '#5fe0ee'); agua.addColorStop(0.45, '#23a5dc'); agua.addColorStop(1, '#1b56ad');
    c.fillStyle = agua; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(12,60,130,.28)'; // montanhas lá no fundo
    c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, CHAO - 9 * U - Math.sin(x / (17 * U)) * 6 * U - Math.sin(x / (7 * U)) * 2 * U);
    c.lineTo(W, H); c.fill();
    const areia = c.createLinearGradient(0, CHAO - 3 * U, 0, H);
    areia.addColorStop(0, '#ffe9ad'); areia.addColorStop(1, '#e9b762');
    c.fillStyle = areia; c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, CHAO + Math.sin(x / (22 * U)) * 2 * U);
    c.lineTo(W, H); c.fill();
    c.fillStyle = 'rgba(170,110,40,.22)';
    for (let i = 0; i < 70; i++) { c.beginPath(); c.arc(rand(0, W), rand(CHAO + 3 * U, H), rand(0.2, 0.6) * U, 0, TAU); c.fill(); }
    const coral = (x, cor, alt, fase) => { // galhos arredondados
      c.strokeStyle = cor; c.lineCap = 'round';
      const galho = (x0, y0, a, l, w) => {
        const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l;
        c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
        if (w > 1.5 * U) { galho(x1, y1, a - 0.5 + fase, l * 0.74, w * 0.72); galho(x1, y1, a + 0.42 + fase, l * 0.7, w * 0.72); }
      };
      galho(x, CHAO + 3 * U, -Math.PI / 2, alt, 4 * U);
    };
    coral(W * 0.1, '#ff7f8f', 9 * U, 0.05); coral(W * 0.9, '#ffa24d', 10 * U, -0.06); coral(W * 0.62, '#d583e8', 7 * U, 0.02);
    for (const [x, r, cor] of [[0.2, 6, '#6d7fa8'], [0.235, 4, '#8495bb'], [0.78, 7, '#6d7fa8'], [0.74, 4, '#8fa0c4']]) {
      c.fillStyle = cor; c.beginPath(); c.ellipse(W * x, CHAO + 3 * U, r * U, r * 0.8 * U, 0, Math.PI, 0); c.fill();
      c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(W * x - r * 0.3 * U, CHAO + 3 * U - r * 0.45 * U, r * 0.3 * U, r * 0.15 * U, -0.5, 0, TAU); c.fill();
    }
    c.fillStyle = '#ff9a5c'; c.strokeStyle = '#ff9a5c'; c.lineJoin = 'round'; c.lineWidth = 1.6 * U;
    estrela(c, W * 0.42, CHAO + 6 * U, 3.6 * U, 0.3); c.fill(); c.stroke();
  });
  const bolhaPronta = p.novaCamada(c => {
    c.translate(RB, RB);
    const v = c.createRadialGradient(0, 0, RB * 0.55, 0, 0, RB * 0.98);
    v.addColorStop(0, 'rgba(255,255,255,.04)'); v.addColorStop(0.75, 'rgba(210,245,255,.2)'); v.addColorStop(1, 'rgba(255,255,255,.75)');
    c.fillStyle = v; c.beginPath(); c.arc(0, 0, RB * 0.97, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,190,240,.45)'; c.lineWidth = RB * 0.07; c.lineCap = 'round';
    c.beginPath(); c.arc(0, 0, RB * 0.85, 0.3, 1.5); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.9)';
    c.beginPath(); c.ellipse(-RB * 0.42, -RB * 0.5, RB * 0.2, RB * 0.11, -0.75, 0, TAU); c.fill();
    c.beginPath(); c.arc(-RB * 0.63, -RB * 0.2, RB * 0.06, 0, TAU); c.fill();
  }, RB * 2, RB * 2);

  let bolhasVivas = [], peixes = [], bolhinhas = [];
  let nasce = 0, estouros = 0, notas = 0, baleia = null, rastro = 0;
  const caranguejo = { x: W * 0.5, dir: 1, pulo: 0 };
  const algas = [0.04, 0.07, 0.3, 0.33, 0.55, 0.84, 0.96].map(x => ({ x: W * x, h: rand(20, 36) * U, f: rand(0, 6), cor: pick(['#2fbf83', '#59d184', '#1d9c7c']) }));

  const novoPeixe = (x, y, c, r = rand(5, 8) * U) => {
    peixes.push({ x, y, c, r, vx: rand(-1, 1) * 10 * U, vy: 0, dir: 1, giro: 0, f: rand(0, 9), ax: rand(0, W), ay: rand(H * 0.15, CHAO - 8 * U), troca: rand(1, 4), cresce: 0.5 });
    // Aquário cheio: o mais antigo vai passear para fora da tela.
    const ficam = peixes.filter(f => !f.vaiEmbora);
    if (ficam.length > 10) { ficam[0].vaiEmbora = true; ficam[0].ax = ficam[0].x > W / 2 ? W * 1.3 : -W * 0.3; }
  };
  const novaBolha = y => {
    const r = rand(8.5, 13) * U;
    const oque = Math.random();
    bolhasVivas.push({ x: rand(r + 6 * U, W - r - 6 * U), y: y ?? H + r, r, f: rand(0, 6), v: rand(7, 12) * U, peixe: oque < 0.6 ? pick(PEIXES) : null, estrela: oque > 0.85 });
  };
  const soltaBolhinhas = (n, x, y) => {
    for (let i = 0; i < n && bolhinhas.length < 60; i++) bolhinhas.push({ x: x + rand(-2, 2) * U, y: y + rand(-2, 2) * U, r: rand(0.5, 1.5) * U, v: rand(14, 28) * U, f: rand(0, 6) });
  };
  for (let i = 0; i < 4; i++) novoPeixe(rand(W * 0.2, W * 0.8), rand(H * 0.2, H * 0.7), PEIXES[i]);
  for (let i = 0; i < 5; i++) novaBolha(H * (0.2 + i * 0.17));

  function estoura(b) {
    bolhasVivas.splice(bolhasVivas.indexOf(b), 1);
    sfx.bolha(); sfx.plim(notas++ % 6);
    fx.solta(1, b.x, b.y, { forma: 'anel', cores: ['#ffffff'], r: b.r * 1.6, vel: 0, vida: 0.4 });
    fx.solta(9, b.x, b.y, { cores: ['#ffffff', '#c9f4ff', '#ffd4f0'], r: 1.1 * U, vel: 45 * U, vida: 0.6 });
    soltaBolhinhas(5, b.x, b.y);
    if (b.peixe) novoPeixe(b.x, b.y, b.peixe, b.r * 0.58);
    if (b.estrela) fx.solta(12, b.x, b.y, { forma: 'estrela', r: 3 * U, vel: 70 * U, vida: 1.2 });
    if (++estouros % 12 === 0 && !baleia) chamaBaleia();
  }
  function chamaBaleia() {
    baleia = { x: -45 * U, y: H * rand(0.32, 0.5), jato: 0 };
    // canto de baleia, bem grave e calmo
    tone(150, { dur: 1.4, to: 260, vol: 0.18, attack: 0.3 });
    tone(260, { dur: 1.6, to: 130, vol: 0.18, attack: 0.3, delay: 1.3 });
  }
  function cambalhota(f) {
    f.giro = 1;
    [0, 0.08, 0.16].forEach((d, i) => tone(760 + i * 190, { dur: 0.09, to: 1000 + i * 190, vol: 0.13, delay: d }));
    fx.solta(4, f.x, f.y - f.r, { forma: 'coracao', cores: ['#ff7aa8', '#ffd1e0'], r: 2.2 * U, vel: 18 * U, sobe: 18 * U });
  }

  jogo.toca = (x, y) => {
    // Dedinhos erram: perto da bolha também vale.
    let b = null, menor = 5 * U;
    for (const o of bolhasVivas) { const d = Math.hypot(o.x - x, o.y - y) - o.r; if (d < menor) { menor = d; b = o; } }
    if (b) return estoura(b);
    if (Math.abs(x - caranguejo.x) < 10 * U && y > CHAO - 9 * U) {
      caranguejo.pulo = 1;
      [0, 0.12, 0.24].forEach(d => ruido({ dur: 0.05, tipo: 'bandpass', de: 2200, q: 4, vol: 0.6, delay: d }));
      return;
    }
    if (baleia && Math.hypot(x - baleia.x, y - baleia.y) < 26 * U) { baleia.jato = 1; ruido({ dur: 0.7, tipo: 'bandpass', de: 900, ate: 2500, vol: 0.35 }); return; }
    const f = peixes.find(o => Math.hypot(o.x - x, o.y - y) < o.r + 4 * U);
    if (f) return cambalhota(f);
    sfx.bolha();
    soltaBolhinhas(6, x, y);
  };
  jogo.move = (x, y, d, ax, ay) => {
    const b = bolhasVivas.find(o => Math.hypot(o.x - x, o.y - y) < o.r);
    if (b) return estoura(b);
    rastro += Math.hypot(x - ax, y - ay);
    if (rastro > 5 * U) { rastro = 0; soltaBolhinhas(1, x, y); }
  };

  function nada(f, t, dt) {
    const dedo = p.dedos.size && !f.vaiEmbora ? p.dedos.values().next().value : null;
    let ax = f.ax, ay = f.ay;
    if (dedo) { ax = dedo.x + Math.cos(t * 1.6 + f.f) * 15 * U; ay = dedo.y + Math.sin(t * 1.6 + f.f) * 12 * U; }
    else if ((f.troca -= dt) < 0 && !f.vaiEmbora) { f.troca = rand(3, 7); f.ax = rand(8 * U, W - 8 * U); f.ay = rand(H * 0.12, CHAO - 6 * U); }
    const dx = ax - f.x, dy = ay - f.y, d = Math.hypot(dx, dy) || 1;
    const quer = Math.min(d * 1.3, (dedo ? 60 : f.vaiEmbora ? 30 : 17) * U);
    f.vx += (dx / d * quer - f.vx) * dt * 2.2;
    f.vy += (dy / d * quer - f.vy) * dt * 2.2;
    f.x += f.vx * dt; f.y += (f.vy + Math.sin(t * 2 + f.f) * U) * dt;
    if (Math.abs(f.vx) > 1.5 * U) f.dir += ((f.vx > 0 ? 1 : -1) - f.dir) * Math.min(1, dt * 7);
    f.cresce = Math.min(1, f.cresce + dt);
    f.giro = Math.max(0, f.giro - dt * 1.5);
    const vel = Math.hypot(f.vx, f.vy) / (17 * U);
    g.save();
    g.translate(f.x, f.y);
    g.scale((Math.abs(f.dir) < 0.15 ? 0.15 * Math.sign(f.dir || 1) : f.dir) * f.cresce, f.cresce);
    g.rotate(limita(f.vy / (60 * U), -0.45, 0.45) + f.giro * f.giro * TAU);
    desenhaPeixe(g, f.c, f.r, t + f.f, 0.7 + Math.min(1.2, vel * 0.5));
    g.restore();
  }

  function desenhaBaleia(t, dt) {
    const b = baleia, r = 24 * U;
    b.x += 13 * U * dt; b.jato = Math.max(0, b.jato - dt * 0.7);
    if (b.x > W + 50 * U) { baleia = null; return; }
    if (b.jato > 0.2) soltaBolhinhas(2, b.x + r * 0.2, b.y - r * 0.6);
    g.save(); g.translate(b.x, b.y + Math.sin(t) * 2 * U);
    const rb = Math.sin(t * 2.2) * 0.22;
    g.fillStyle = '#4f7be0';
    g.save(); g.translate(-r * 0.92, -r * 0.05); g.rotate(rb);
    g.beginPath(); g.moveTo(r * 0.35, r * 0.16); g.quadraticCurveTo(-r * 0.3, r * 0.1, -r * 0.62, -r * 0.42);
    g.quadraticCurveTo(-r * 0.3, -r * 0.42, -r * 0.22, -r * 0.2); g.quadraticCurveTo(-r * 0.12, -r * 0.5, r * 0.12, -r * 0.5);
    g.quadraticCurveTo(-r * 0.02, -r * 0.15, r * 0.35, -r * 0.14); g.fill(); g.restore();
    g.save(); g.beginPath(); g.moveTo(-r * 0.95, 0);
    g.bezierCurveTo(-r * 0.6, -r * 0.7, r * 0.95, -r * 0.8, r, 0);
    g.bezierCurveTo(r, r * 0.6, -r * 0.5, r * 0.65, -r * 0.95, 0); g.fill(); g.clip();
    g.fillStyle = '#d7e6ff'; g.beginPath(); g.ellipse(r * 0.35, r * 0.5, r * 0.95, r * 0.36, -0.06, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(79,123,224,.3)'; g.lineWidth = r * 0.02;
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-r * 0.2, r * (0.3 + i * 0.06)); g.lineTo(r * 0.8, r * (0.26 + i * 0.06)); g.stroke(); }
    g.restore();
    g.fillStyle = '#3f67c7'; g.save(); g.translate(r * 0.1, r * 0.3); g.rotate(0.5 + rb);
    g.beginPath(); g.ellipse(-r * 0.15, r * 0.08, r * 0.3, r * 0.11, 0, 0, TAU); g.fill(); g.restore();
    olho(g, r * 0.62, -r * 0.06, r * 0.075, 0.5, 0, Math.sin(t * 0.9) > 0.97);
    g.fillStyle = 'rgba(255,130,160,.45)'; g.beginPath(); g.arc(r * 0.6, r * 0.1, r * 0.06, 0, TAU); g.fill();
    g.strokeStyle = '#2b3f7a'; g.lineWidth = r * 0.025; g.beginPath(); g.arc(r * 0.8, r * 0.02, r * 0.12, 0.5, 2); g.stroke();
    g.restore();
  }

  function desenhaCaranguejo(t, dt) {
    const c = caranguejo, r = 5 * U;
    c.x += c.dir * 5 * U * dt;
    if (c.x > W * 0.75) c.dir = -1;
    if (c.x < W * 0.25) c.dir = 1;
    c.pulo = Math.max(0, c.pulo - dt * 1.6);
    g.save(); g.translate(c.x, CHAO + 3 * U - Math.sin(c.pulo * Math.PI) * 12 * U);
    g.strokeStyle = '#d93f3f'; g.lineWidth = r * 0.2; g.lineCap = 'round';
    for (const l of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const m = Math.sin(t * 9 + i * 2 + l) * 0.15 * r;
        g.beginPath(); g.moveTo(l * r * 0.6, r * 0.2); g.lineTo(l * r * (1.05 + i * 0.18), -r * 0.1 + i * r * 0.22); g.lineTo(l * r * (1.15 + i * 0.16) + m, r * 0.75); g.stroke();
      }
      const abre = c.pulo ? Math.abs(Math.sin(c.pulo * 22)) * 0.6 : 0.3;
      const gy = -r * (0.75 + c.pulo * 0.7);
      g.beginPath(); g.moveTo(l * r * 0.8, -r * 0.1); g.lineTo(l * r * 1.35, gy); g.stroke();
      g.fillStyle = '#ff5f52'; g.beginPath(); g.moveTo(l * r * 1.35, gy);
      g.arc(l * r * 1.35, gy - r * 0.15, r * 0.42, -Math.PI / 2 + abre, -Math.PI / 2 + TAU - abre); g.fill();
      g.beginPath(); g.moveTo(l * r * 0.3, -r * 0.4); g.lineTo(l * r * 0.34, -r * 0.95); g.stroke();
    }
    g.fillStyle = '#ff5f52'; g.beginPath(); g.ellipse(0, 0, r, r * 0.68, 0, 0, TAU); g.fill();
    olho(g, -r * 0.34, -r * 1.05, r * 0.24, c.dir * 0.5, 0); olho(g, r * 0.34, -r * 1.05, r * 0.24, c.dir * 0.5, 0);
    g.strokeStyle = '#8a1f2b'; g.lineWidth = r * 0.09; g.beginPath(); g.arc(0, -r * 0.05, r * 0.3, 0.3, Math.PI - 0.3); g.stroke();
    g.restore();
  }

  jogo.desenha = (t, dt) => {
    p.cola(fundo);
    g.fillStyle = 'rgba(255,255,255,.07)'; // raios de sol balançando
    for (let i = 0; i < 5; i++) {
      const x = W * (0.08 + i * 0.22) + Math.sin(t * 0.35 + i) * 6 * U;
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 9 * U, 0); g.lineTo(x - 12 * U, CHAO); g.lineTo(x - 34 * U, CHAO); g.fill();
    }
    if (baleia) desenhaBaleia(t, dt);
    for (const a of algas) {
      g.strokeStyle = a.cor; g.lineWidth = 2.4 * U; g.lineCap = 'round';
      const b = Math.sin(t * 1.1 + a.f) * 4 * U;
      g.beginPath(); g.moveTo(a.x, CHAO + 4 * U);
      g.bezierCurveTo(a.x - b, CHAO - a.h * 0.3, a.x + b * 1.6, CHAO - a.h * 0.6, a.x + b, CHAO - a.h); g.stroke();
    }
    desenhaCaranguejo(t, dt);
    for (const f of peixes) nada(f, t, dt);
    peixes = peixes.filter(f => !(f.vaiEmbora && (f.x < -10 * U || f.x > W + 10 * U)));

    if ((nasce -= dt) < 0 && bolhasVivas.length < 8) { novaBolha(); nasce = rand(0.7, 1.4); }
    for (const b of bolhasVivas) {
      b.y -= b.v * dt; b.f += dt;
      b.x += Math.sin(b.f * 1.3) * 3 * U * dt;
      const m = Math.sin(b.f * 3) * 0.03;
      g.save(); g.translate(b.x, b.y);
      if (b.peixe) { g.save(); g.rotate(Math.sin(b.f * 1.5) * 0.25); desenhaPeixe(g, b.peixe, b.r * 0.55, t + b.f, 0.6); g.restore(); }
      if (b.estrela) { g.fillStyle = '#ffe14d'; estrela(g, 0, 0, b.r * 0.5, Math.sin(b.f) * 0.4); g.fill(); }
      g.scale(b.r / RB * (1 + m), b.r / RB * (1 - m));
      p.cola(bolhaPronta, -RB, -RB);
      g.restore();
    }
    bolhasVivas = bolhasVivas.filter(b => b.y > -b.r);
    g.fillStyle = 'rgba(255,255,255,.5)';
    for (const b of bolhinhas) {
      b.y -= b.v * dt; b.x += Math.sin(t * 4 + b.f) * 4 * U * dt;
      g.beginPath(); g.arc(b.x, b.y, b.r, 0, TAU); g.fill();
    }
    bolhinhas = bolhinhas.filter(b => b.y > -2 * U);
  };
  p.comeca();
  return p.parar;
}
