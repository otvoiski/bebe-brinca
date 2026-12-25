'use strict';

/* ---------- Derruba: prédios que quebram de verdade ----------
   Canhão (mira sozinho no bloco mais perto do dedo), bomba que cai do céu e um
   dinossauro que atravessa a tela pisando em tudo. Acabou? Festa e prédio novo. */

// Prédios feitos de peças [x, y, largura, altura, material]; medidas em quadrinhos,
// x a partir do meio e y a partir do chão (canto de baixo, à esquerda).
const COR_BLOCO = { r: '#ff5d5d', o: '#ff9a3d', y: '#ffd23f', g: '#58cc6b', b: '#4aa8ff', p: '#a878ff', k: '#ff85c0', m: '#c98a4b', c: '#b9c3d6' };
const parede = (x, y, larg, alt, mat, lado = 1) => {
  const l = [];
  for (let j = 0; j < alt; j++) for (let i = 0; i < larg; i++) l.push([x + i * lado, y + j * lado, lado, lado, typeof mat === 'function' ? mat(i, j) : mat]);
  return l;
};
const PREDIOS = [
  // castelo
  [...parede(-5, 0, 2, 4, (i, j) => (j === 2 && i === 0 ? 'vidro' : 'c')), ...parede(3, 0, 2, 4, (i, j) => (j === 2 && i === 1 ? 'vidro' : 'c')),
    [-5, 4, 2, 2, 'teto-r'], [3, 4, 2, 2, 'teto-r'], [-3, 0, 2, 2, 'p'], [1, 0, 2, 2, 'p'], [-1, 0, 2, 2, 'vidro'],
    [-3, 2, 6, 0.8, 'm'], [-3, 2.8, 1.4, 1.4, 'k'], [1.6, 2.8, 1.4, 1.4, 'k'], [-1, 2.8, 2, 2, 'cara-y']],
  // prédios da cidade
  [...parede(-6, 0, 3, 5, (i, j) => (i === 1 && j % 2 ? 'vidro' : 'b')), [-6, 5, 3, 0.7, 'm'],
    ...parede(-1.5, 0, 3, 3, (i, j) => (i === 1 && j === 1 ? 'vidro' : 'o')), [-1.5, 3, 3, 2, 'teto-g'],
    ...parede(3, 0, 3, 6, (i, j) => (i === 1 && j % 2 ? 'vidro' : 'k')), [3.5, 6, 2, 2, 'cara-y']],
  // robô
  [[-3, 0, 2, 2, 'c'], [1, 0, 2, 2, 'c'], [-3.5, 2, 7, 0.8, 'm'], ...parede(-3, 2.8, 3, 2, (i, j) => (i === 1 && j === 1 ? 'vidro' : 'b'), 2),
    [-2, 6.8, 4, 3, 'cara-b'], [-0.5, 9.8, 1, 1, 'r'],
    [-6, 0, 2, 2, 'y'], [-6, 2, 2, 2, 'o'], [4, 0, 2, 2, 'y'], [4, 2, 2, 2, 'o']],
  // pirâmide de gelatinas
  [...[5, 4, 3, 2, 1].flatMap((n, j) => Array.from({ length: n }, (_, i) => [-n + i * 2, j * 2, 2, 2, 'cara-' + 'roygp'[j]]))],
  // torre bem alta
  [...[0, 1, 2, 3].flatMap(j => [[-3, j * 2.7, 1.6, 2, 'rgbp'[j]], [-0.8, j * 2.7, 1.6, 2, 'vidro'], [1.4, j * 2.7, 1.6, 2, 'rgbp'[j]], [-3.4, j * 2.7 + 2, 6.8, 0.7, 'm']]), [-1, 10.8, 2, 2, 'cara-k']],
  // casinhas
  [...[-6.5, -2, 2.5].flatMap((x, n) => [[x, 0, 1.5, 3, 'yob'[n]], [x + 1.5, 0, 1, 3, 'vidro'], [x + 2.5, 0, 1.5, 3, 'yob'[n]], [x, 3, 4, 2.4, 'teto-' + 'rgp'[n]]]),
    [-5.2, 5.4, 10.4, 0.7, 'm'], [-1, 6.1, 2, 2, 'cara-g']],
];
let ultimoPredio = -1;

function derruba(s) {
  s.classList.add('g-derruba');
  const jogo = { tela: derruba };
  const p = palco(s, jogo);
  const { W, H, U, g, fx } = p;
  homeButton(s);
  const { Engine, Bodies, Body, Composite, Sleeping, Events } = Matter;

  const DT = 1000 / 60;
  const engine = Engine.create({ enableSleeping: true, positionIterations: 6, velocityIterations: 5 });
  engine.gravity.scale = 0.0013;
  const world = engine.world;
  const CHAO = H - 13 * U;
  const Q = Math.min(5.6 * U, W / 17); // lado de um quadrinho
  Composite.add(world, Bodies.rectangle(W / 2, CHAO + 30 * U, W * 3, 60 * U, { isStatic: true, friction: 0.9 }));

  let blocos = [], voos = [], bombas = [], dino = null, estado = 'jogando', total = 0;
  let ferramenta = 'canhao', ultimoTiro = 0, ultimoToque = performance.now(), treme = 0, barulho = 0;
  const canhao = { x: W / 2, y: H - 1 * U, ang: -Math.PI / 2, recuo: 0 };
  const timers = new Set();
  const depois = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };

  const fundo = p.novaCamada(c => {
    const ceu = c.createLinearGradient(0, 0, 0, CHAO);
    ceu.addColorStop(0, '#5cc3ff'); ceu.addColorStop(1, '#d9f4ff');
    c.fillStyle = ceu; c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff3b0'; c.beginPath(); c.arc(W * 0.17, H * 0.27, 11 * U, 0, TAU); c.fill();
    c.fillStyle = '#ffe14d'; c.beginPath(); c.arc(W * 0.17, H * 0.27, 8.5 * U, 0, TAU); c.fill();
    const morro = (cor, base, alt, larg, fase) => {
      c.fillStyle = cor; c.beginPath(); c.moveTo(0, H);
      for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, base - (Math.sin(x / larg + fase) + 1) * alt);
      c.lineTo(W, H); c.fill();
    };
    morro('#a6dfa8', CHAO - 7 * U, 9 * U, 26 * U, 1); morro('#83cf86', CHAO - 3 * U, 5 * U, 18 * U, 3.4);
    c.fillStyle = '#6cc04a'; c.fillRect(0, CHAO, W, H);
    c.fillStyle = '#8bd95f'; c.fillRect(0, CHAO, W, 1.8 * U);
    c.fillStyle = 'rgba(40,110,30,.16)';
    for (let i = 0; i < 40; i++) { c.beginPath(); c.ellipse(rand(0, W), rand(CHAO + 3 * U, H), rand(0.5, 1.6) * U, 0.4 * U, 0, 0, TAU); c.fill(); }
  });
  const nuvens = [0.12, 0.5, 0.82].map((x, i) => ({ x: W * x, y: H * (0.1 + i * 0.08), r: rand(4, 6) * U }));

  /* ----- prédio ----- */
  function novoPredio() {
    blocos.forEach(b => Composite.remove(world, b));
    let i;
    do { i = Math.floor(Math.random() * PREDIOS.length); } while (i === ultimoPredio);
    ultimoPredio = i;
    const agora = performance.now();
    blocos = PREDIOS[i].map(([x, y, w, h, mat]) => {
      const cx = W / 2 + (x + w / 2) * Q, cy = CHAO - (y + h / 2) * Q, lw = w * Q - 1, lh = h * Q - 0.3;
      const [tipo, c] = mat.split('-');
      const op = { friction: 0.7, restitution: tipo === 'cara' ? 0.45 : 0.08, density: tipo === 'vidro' ? 0.0007 : 0.001 };
      const b = tipo === 'teto'
        ? Bodies.fromVertices(cx, cy, [[{ x: -lw / 2, y: lh / 2 }, { x: lw / 2, y: lh / 2 }, { x: 0, y: -lh / 2 }]], op)
        : Bodies.rectangle(cx, cy, lw, lh, op);
      if (tipo === 'teto') Body.setPosition(b, { x: cx, y: CHAO - y * Q - lh / 3 }); // o peso do triângulo fica a 1/3 da base
      Object.assign(b, { tipo, w: lw, h: lh, cor: tipo === 'vidro' ? '#bdeaff' : COR_BLOCO[c || mat], vida: tipo === 'vidro' ? 1 : 2, nasce: agora + y * 75 + Math.abs(x) * 25 });
      Sleeping.set(b, true); // fica firme até o primeiro tiro
      return b;
    });
    total = blocos.length;
    Composite.add(world, blocos);
    estado = 'jogando';
    [0, 1, 2, 3].forEach(k => tone(260 + k * 70, { dur: 0.09, vol: 0.09, delay: k * 0.13, type: 'triangle' }));
  }

  // Muitos blocos quebram juntos; limita para não virar barulheira.
  function podeSoar() { const t = performance.now(); if (t - barulho < 55) return false; barulho = t; return true; }
  function quebra(b) {
    if (b.morto) return;
    b.morto = true;
    Composite.remove(world, b);
    const { x, y } = b.position, vidro = b.tipo === 'vidro', gelatina = b.tipo === 'cara';
    fx.solta(vidro ? 9 : 6, x, y, { forma: gelatina ? 'bola' : 'caco', cores: vidro ? ['#ffffff', '#bdeaff', '#8fd6ff'] : [b.cor, b.cor, '#fff3d6'], r: Math.min(b.w, b.h) * (gelatina ? 0.17 : 0.3), vel: 60 * U, sobe: 25 * U, grav: 150 * U, vida: 1.1 });
    if (gelatina) fx.solta(3, x, y, { forma: 'coracao', r: 2.4 * U, vel: 25 * U, sobe: 25 * U, vida: 1.2 });
    if (!podeSoar()) return;
    if (vidro) { ruido({ dur: 0.18, tipo: 'highpass', de: 3500, vol: 0.13 }); [0, 0.03, 0.07].forEach(d => tone(rand(1900, 3400), { dur: 0.13, vol: 0.05, delay: d })); }
    else if (gelatina) tone(rand(280, 420), { dur: 0.22, to: 900, vol: 0.22 });
    else { ruido({ dur: 0.13, tipo: 'bandpass', de: rand(350, 700), q: 1.2, vol: 0.6 }); tone(rand(110, 170), { dur: 0.1, to: 70, vol: 0.2 }); }
  }
  function acorda() { blocos.forEach(b => Sleeping.set(b, false)); }

  function explode(x, y, raio, forca) {
    acorda();
    treme = Math.max(treme, forca);
    tone(105, { dur: 0.45, to: 36, vol: 0.5 });
    ruido({ dur: 0.4 + forca * 0.2, de: 1300, ate: 120, vol: 0.5 });
    fx.solta(1, x, y, { forma: 'anel', cores: ['#fff'], r: raio * 1.3, vel: 0, vida: 0.4 });
    fx.solta(10, x, y, { cores: ['#fff3b0', '#ffd23f', '#ff9a3d', '#ff5d5d'], r: 3 * U, vel: raio * 3.2, vida: 0.55 });
    fx.solta(5, x, y, { cores: ['rgba(255,255,255,.8)', 'rgba(210,210,225,.8)'], r: 4 * U, vel: raio * 1.4, sobe: 8 * U, vida: 1 });
    for (const b of blocos) {
      const dx = b.position.x - x, dy = b.position.y - y;
      // distância até a borda do bloco, para os compridos também sentirem
      const d = Math.hypot(Math.max(0, Math.abs(dx) - b.w / 2), Math.max(0, Math.abs(dy) - b.h / 2));
      if (d > raio) continue;
      const k = 1 - d / raio;
      b.vida -= k > 0.55 ? 2 : 1;
      if (b.vida <= 0) { quebra(b); continue; }
      const n = Math.hypot(dx, dy) || 1;
      Body.setVelocity(b, { x: dx / n * (5 + 11 * k) * forca, y: (dy / n * 6 - 5 - 5 * k) * forca });
      Body.setAngularVelocity(b, rand(-0.25, 0.25));
    }
  }
  // Batida forte: vidro estilhaça, o resto só faz "toc".
  Events.on(engine, 'collisionStart', ev => {
    for (const { bodyA: a, bodyB: b } of ev.pairs) {
      const v = Math.hypot(a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y);
      for (const o of [a, b]) {
        if (o.bomba && !o.bateu) { o.bateu = true; o.pavio = Math.min(o.pavio, 0.35); }
        if (o.tipo && v > 7 && (o.tipo === 'vidro' || v > 15)) o.trincou = true;
      }
      if (v > 4 && podeSoar()) ruido({ dur: 0.06, tipo: 'bandpass', de: rand(300, 600), q: 2, vol: Math.min(0.35, v * 0.025) });
    }
  });

  /* ----- brinquedos ----- */
  function atira(tx, ty) {
    let perto = null, menor = Infinity;
    for (const b of blocos) { const d = Math.hypot(b.position.x - tx, b.position.y - ty); if (d < menor) { menor = d; perto = b; } }
    if (perto) { tx = perto.position.x; ty = perto.position.y; }
    canhao.ang = Math.atan2(ty - canhao.y, tx - canhao.x); canhao.recuo = 1;
    const x0 = canhao.x + Math.cos(canhao.ang) * 14 * U, y0 = canhao.y + Math.sin(canhao.ang) * 14 * U;
    voos.push({ x0, y0, x1: tx, y1: ty, k: 0, cor: pick(FESTA) });
    tone(170, { dur: 0.2, to: 60, vol: 0.4 }); ruido({ dur: 0.15, de: 900, ate: 200, vol: 0.3 });
    fx.solta(4, x0, y0, { cores: ['rgba(255,255,255,.85)'], r: 2.6 * U, vel: 25 * U, vida: 0.5 });
  }
  function soltaBomba(x) {
    const b = Bodies.circle(limita(x, 8 * U, W - 8 * U), -6 * U, 4.6 * U, { density: 0.004, friction: 0.6, restitution: 0.25 });
    b.bomba = true; b.pavio = 2.5;
    Body.setVelocity(b, { x: 0, y: 9 });
    acorda();
    Composite.add(world, b); bombas.push(b);
    tone(1300, { dur: 0.6, to: 420, vol: 0.1 });
  }
  function chamaDino() {
    if (dino) return;
    dino = { x: -30 * U, passo: 0, boca: 1 };
    const a = audio(), t = a.currentTime; // rugido
    const o = a.createOscillator(), f = a.createBiquadFilter(), v = a.createGain(), lfo = a.createOscillator(), lg = a.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(95, t); o.frequency.linearRampToValueAtTime(175, t + 0.3); o.frequency.linearRampToValueAtTime(70, t + 1.1);
    lfo.frequency.value = 27; lg.gain.value = 22; lfo.connect(lg); lg.connect(o.frequency);
    f.type = 'lowpass'; f.frequency.value = 900;
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(0.3, t + 0.12); v.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);
    o.connect(f); f.connect(v); v.connect(master); o.start(t); lfo.start(t); o.stop(t + 1.2); lfo.stop(t + 1.2);
  }
  jogo.toca = (x, y) => {
    const agora = performance.now();
    ultimoToque = agora;
    if (agora - ultimoTiro < 220) return;
    ultimoTiro = agora;
    if (estado !== 'jogando') { fx.solta(8, x, y, { forma: 'estrela', r: 2.4 * U, vel: 60 * U }); sfx.plim(Math.floor(rand(0, 6))); return; }
    if (ferramenta === 'bomba') soltaBomba(x); else atira(x, y);
  };

  function confere() {
    blocos.forEach(b => { if (b.trincou || b.position.x < -8 * U || b.position.x > W + 8 * U) quebra(b); });
    blocos = blocos.filter(b => !b.morto);
    if (estado === 'jogando' && blocos.length <= total * 0.25) {
      estado = 'festa';
      blocos.forEach((b, i) => depois(() => quebra(b), 250 + i * 130)); // o resto estoura feito pipoca
      const espera = 250 + blocos.length * 130;
      depois(sfx.tada, espera);
      for (let i = 0; i < 5; i++) depois(() => fx.solta(14, rand(W * 0.2, W * 0.8), rand(H * 0.15, H * 0.5), { forma: pick(['estrela', 'bola', 'coracao']), r: 2.6 * U, vel: 75 * U, grav: 70 * U, vida: 1.6 }), espera + i * 240);
      depois(novoPredio, espera + 2300);
    }
  }

  /* ----- desenho ----- */
  function desenhaBloco(b, agora) {
    const k = limita((agora - b.nasce) / 320, 0, 1);
    if (!k) return;
    const sc = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2), { w, h } = b, r = Math.min(w, h) * 0.16;
    g.save(); g.translate(b.position.x, b.position.y); g.rotate(b.angle); g.scale(sc, sc);
    if (b.tipo === 'teto') {
      g.fillStyle = g.strokeStyle = b.cor; g.lineJoin = 'round'; g.lineWidth = r;
      g.beginPath(); g.moveTo(-w / 2 + r, h / 3 - r / 2); g.lineTo(w / 2 - r, h / 3 - r / 2); g.lineTo(0, -h * 2 / 3 + r); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = r * 0.6; g.beginPath(); g.moveTo(-w * 0.3, h * 0.05); g.lineTo(-w * 0.06, -h * 0.42); g.stroke();
    } else {
      const gel = b.tipo === 'cara', vid = b.tipo === 'vidro';
      g.globalAlpha = vid ? 0.75 : 1;
      g.fillStyle = b.cor; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, gel ? Math.min(w, h) * 0.28 : r); g.fill();
      g.globalAlpha = 1;
      if (vid) {
        g.strokeStyle = '#fff'; g.lineWidth = 0.4 * U; g.beginPath(); g.roundRect(-w / 2 + 0.3 * U, -h / 2 + 0.3 * U, w - 0.6 * U, h - 0.6 * U, r); g.stroke();
        g.beginPath(); g.moveTo(-w * 0.25, h * 0.1); g.lineTo(w * 0.05, -h * 0.25); g.moveTo(-w * 0.1, h * 0.25); g.lineTo(w * 0.25, -h * 0.15); g.stroke();
      } else {
        g.fillStyle = 'rgba(0,0,0,.13)'; g.beginPath(); g.roundRect(-w / 2, h / 2 - Math.min(h * 0.2, 1.2 * U), w, Math.min(h * 0.2, 1.2 * U), r); g.fill();
        g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.roundRect(-w / 2 + 0.7 * U, -h / 2 + 0.6 * U, w * 0.45, Math.min(h * 0.16, 0.9 * U), 0.5 * U); g.fill();
        if (gel) {
          const e = Math.min(w, h), susto = b.speed > 1.5;
          olho(g, -e * 0.2, -e * 0.06, e * 0.12, 0, susto ? -0.6 : 0.2); olho(g, e * 0.2, -e * 0.06, e * 0.12, 0, susto ? -0.6 : 0.2);
          g.fillStyle = g.strokeStyle = '#33263f'; g.lineWidth = e * 0.045; g.lineCap = 'round'; g.beginPath();
          if (susto) { g.ellipse(0, e * 0.22, e * 0.08, e * 0.11, 0, 0, TAU); g.fill(); } else { g.arc(0, e * 0.12, e * 0.13, 0.3, Math.PI - 0.3); g.stroke(); }
        } else if (b.vida < 2) { // rachado
          g.strokeStyle = 'rgba(60,30,40,.5)'; g.lineWidth = 0.35 * U; g.beginPath(); g.moveTo(-w * 0.15, -h / 2); g.lineTo(w * 0.05, -h * 0.12); g.lineTo(-w * 0.12, h * 0.1); g.lineTo(w * 0.14, h * 0.42); g.stroke();
        }
      }
    }
    g.restore();
  }
  function desenhaBomba(b, t) {
    const r = 4.6 * U;
    g.save(); g.translate(b.position.x, b.position.y); g.rotate(b.angle);
    g.strokeStyle = '#c98a4b'; g.lineWidth = 0.9 * U; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(r * 0.3, -r * 1.6, r * 0.7, -r * 1.5); g.stroke();
    g.fillStyle = '#ffd23f'; estrela(g, r * 0.7, -r * 1.5, (1.6 + Math.sin(t * 40) * 0.6) * U, t * 9); g.fill();
    g.fillStyle = '#2b2440'; g.fillRect(-r * 0.28, -r * 1.12, r * 0.56, r * 0.3);
    g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(-r * 0.4, -r * 0.45, r * 0.25, r * 0.15, -0.7, 0, TAU); g.fill();
    olho(g, -r * 0.32, 0, r * 0.22); olho(g, r * 0.32, 0, r * 0.22);
    g.strokeStyle = '#fff'; g.lineWidth = r * 0.09; g.beginPath(); g.arc(0, r * 0.2, r * 0.28, 0.3, Math.PI - 0.3); g.stroke();
    g.restore();
  }
  function desenhaDino(t, dt) {
    const d = dino, r = 15 * U, antes = Math.floor(d.passo / Math.PI);
    d.x += 30 * U * dt; d.passo += dt * 9; d.boca = Math.max(0, d.boca - dt * 0.8);
    if (Math.floor(d.passo / Math.PI) !== antes) { treme = Math.max(treme, 0.5); tone(75, { dur: 0.18, to: 38, vol: 0.45 }); fx.solta(3, d.x, CHAO, { cores: ['#d9c79b'], r: 1.6 * U, vel: 20 * U, sobe: 12 * U, vida: 0.5 }); }
    // Tudo o que encosta na barriga ou na cabeça quebra ou sai voando.
    acorda();
    for (const b of blocos) {
      const dx = b.position.x - b.w / 2 - d.x;
      if (dx > r * 0.95 || b.position.x < d.x - r * 1.4 || estado !== 'jogando') continue;
      if (b.position.y > CHAO - r * 2.9 || Math.random() < 0.05) quebra(b);
    }
    if (d.x > W + 35 * U) { dino = null; return; }
    const ph = d.passo, sobe = Math.abs(Math.sin(ph)) * 1.5 * U;
    g.save(); g.translate(d.x, CHAO - sobe);
    const verde = '#5ecb6b', escuro = '#3fa651', claro = '#d8f5b8';
    const perna = (x, f, cor) => { const l = Math.sin(f); g.save(); g.translate(x + l * r * 0.22, -Math.max(0, Math.cos(f)) * r * 0.18 + sobe); g.fillStyle = cor; g.beginPath(); g.roundRect(-r * 0.22, -r * 0.8, r * 0.44, r * 0.8, r * 0.16); g.fill(); g.beginPath(); g.roundRect(-r * 0.24, -r * 0.24, r * 0.66, r * 0.24, r * 0.12); g.fill(); g.restore(); };
    perna(r * 0.16, ph + Math.PI, escuro);
    g.fillStyle = verde; // rabo
    g.beginPath(); g.moveTo(-r * 0.2, -r * 1.5); g.quadraticCurveTo(-r * 1.1, -r * 0.9, -r * 1.75, -r * (1.25 + Math.sin(ph) * 0.14)); g.quadraticCurveTo(-r * 1.1, -r * 0.4, -r * 0.1, -r * 0.55); g.fill();
    g.fillStyle = '#ff9a3d'; // placas das costas
    for (const [x, y, q] of [[-1.05, 0.98, 0.17], [-0.68, 1.25, 0.22], [-0.42, 1.65, 0.24], [-0.24, 2.1, 0.22], [-0.05, 2.5, 0.18]]) { g.beginPath(); g.arc(x * r, -y * r, q * r, 0, TAU); g.fill(); }
    g.fillStyle = verde;
    g.beginPath(); g.ellipse(0, -r * 1.12, r * 0.62, r * 0.78, 0.12, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(r * 0.12, -r * 1.75, r * 0.36, r * 0.6, 0.2, 0, TAU); g.fill();
    g.fillStyle = claro; g.beginPath(); g.ellipse(r * 0.26, -r * 1.02, r * 0.35, r * 0.58, 0.1, 0, TAU); g.fill();
    g.save(); g.translate(r * 0.3, -r * 2.3); g.rotate(Math.sin(ph) * 0.05 - d.boca * 0.25); // cabeça
    const abre = 0.12 + d.boca * 0.4 + Math.max(0, Math.sin(ph)) * 0.14;
    g.save(); g.rotate(abre); g.fillStyle = escuro; g.beginPath(); g.roundRect(-r * 0.2, r * 0.02, r * 0.92, r * 0.25, r * 0.12); g.fill(); g.restore();
    g.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(r * (0.22 + i * 0.15), r * 0.08); g.lineTo(r * (0.35 + i * 0.15), r * 0.08); g.lineTo(r * (0.285 + i * 0.15), r * 0.2); g.fill(); }
    g.fillStyle = verde; g.beginPath(); g.roundRect(-r * 0.4, -r * 0.46, r * 1.26, r * 0.58, r * 0.25); g.fill();
    olho(g, r * 0.12, -r * 0.3, r * 0.17, 0.6, 0);
    g.fillStyle = escuro; g.beginPath(); g.arc(r * 0.72, -r * 0.26, r * 0.045, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,90,120,.35)'; g.beginPath(); g.arc(r * 0.3, -r * 0.04, r * 0.1, 0, TAU); g.fill();
    g.restore();
    g.strokeStyle = escuro; g.lineWidth = r * 0.15; g.lineCap = 'round'; g.beginPath(); g.moveTo(r * 0.36, -r * 1.5); g.lineTo(r * 0.66, -r * (1.36 + Math.sin(ph * 2) * 0.08)); g.stroke();
    perna(-r * 0.12, ph, verde);
    g.restore();
  }
  function desenhaCanhao() {
    const { x, y } = canhao;
    canhao.recuo *= 0.86;
    g.save(); g.translate(x, y); g.rotate(canhao.ang); g.translate(-canhao.recuo * 3 * U, 0);
    g.fillStyle = '#6a4be0'; g.beginPath(); g.roundRect(-2 * U, -5 * U, 16 * U, 10 * U, 4 * U); g.fill();
    g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.roundRect(0, -3.6 * U, 10 * U, 2 * U, U); g.fill();
    g.fillStyle = '#ffd23f'; g.beginPath(); g.roundRect(11.5 * U, -5.8 * U, 3 * U, 11.6 * U, 1.4 * U); g.fill();
    g.restore();
    g.fillStyle = '#ff5d73'; g.beginPath(); g.ellipse(x, y + 2 * U, 10 * U, 6.5 * U, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#fff'; estrela(g, x, y - 0.6 * U, 2.2 * U); g.fill();
  }

  let sobra = 0;
  jogo.desenha = (t, dt) => {
    const agora = performance.now();
    sobra += dt * 1000;
    while (sobra >= DT) { Engine.update(engine, DT); sobra -= DT; }
    confere();
    g.save();
    if (treme > 0.02) { g.translate(rand(-1, 1) * treme * U, rand(-1, 1) * treme * U); treme *= Math.pow(0.02, dt * 2); }
    p.cola(fundo);
    g.fillStyle = 'rgba(255,255,255,.9)';
    for (const n of nuvens) {
      n.x += U * dt; if (n.x > W + 20 * U) n.x = -20 * U;
      g.beginPath(); g.arc(n.x, n.y, n.r, 0, TAU); g.arc(n.x + n.r * 1.1, n.y + n.r * 0.2, n.r * 0.8, 0, TAU); g.arc(n.x - n.r * 1.1, n.y + n.r * 0.25, n.r * 0.7, 0, TAU); g.fill();
    }
    for (const b of blocos) desenhaBloco(b, agora);
    bombas = bombas.filter(b => {
      if ((b.pavio -= dt) > 0) { desenhaBomba(b, t); return true; }
      Composite.remove(world, b); explode(b.position.x, b.position.y, 21 * U, 1.25); return false;
    });
    if (dino) desenhaDino(t, dt);
    voos = voos.filter(v => {
      if ((v.k += dt / 0.36) >= 1) { explode(v.x1, v.y1, 11 * U, 0.8); return false; }
      const x = v.x0 + (v.x1 - v.x0) * v.k, y = v.y0 + (v.y1 - v.y0) * v.k - Math.sin(v.k * Math.PI) * 7 * U, r = (5 - 2.2 * v.k) * U;
      g.fillStyle = v.cor; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.35, r * 0.28, 0, TAU); g.fill();
      return true;
    });
    desenhaCanhao();
    g.restore();
    if (agora - ultimoToque > 7000) { ultimoToque = agora; canhao.recuo = 0.8; } // convite, em silêncio
  };

  const barra = el('div', 'barra');
  const escolhe = nome => b => { ferramenta = nome; barra.querySelectorAll('.inst').forEach(o => o.classList.toggle('on', o === b)); sfx.boing(); };
  barra.append(botao('redondo inst on', '🎯', escolhe('canhao')), botao('redondo inst', '💣', escolhe('bomba')),
    botao('redondo', '🦖', () => { ultimoToque = performance.now(); if (estado === 'jogando') chamaDino(); }));
  s.appendChild(barra);
  novoPredio();
  p.comeca();
  return () => { p.parar(); timers.forEach(clearTimeout); Events.off(engine); Engine.clear(engine); };
}
