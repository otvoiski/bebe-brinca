'use strict';

/* ---------- Pintar: livro de colorir mágico ----------
   A tinta nunca sai da linha: ela fica dentro da parte do desenho que está debaixo
   do dedo. Quando a parte está quase cheia, ela se completa sozinha. */
const E = (x, y, rx, ry = rx) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;
const R = (x, y, w, h, r = 3) => `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${2 * r - w}q${-r} 0 ${-r} ${-r}v${2 * r - h}q0 ${-r} ${r} ${-r}Z`;

// Cada desenho cabe em 100x100. "partes" vão de trás para a frente; "traco" e "preto" não se pintam.
const DESENHOS = [
  { // peixe
    partes: [
      'M27 52C14 36 2 30 -2 34C4 46 4 58 -2 72C4 75 16 68 27 52Z',
      'M38 30C44 12 64 10 76 18C72 22 70 26 70 32Z',
      'M44 74C48 88 60 92 68 90C66 84 66 80 68 74Z',
      E(56, 52, 36, 26),
      'M39 29C46 42 46 62 39 75C46 78 50 78 54 78C61 62 61 42 54 26C49 26 44 27 39 29Z',
      E(97, 24, 6), E(106, 9, 4.5),
    ],
    traco: 'M78 60Q84 64 88 58M62 58Q54 66 64 70Q72 66 62 58',
    olhos: [[77, 45, 5]],
  },
  { // borboleta
    partes: [
      'M50 46C40 14 8 6 0 20C-6 34 14 54 50 50Z', 'M50 46C60 14 92 6 100 20C106 34 86 54 50 50Z',
      'M50 52C22 50 8 66 16 82C26 96 46 80 50 58Z', 'M50 52C78 50 92 66 84 82C74 96 54 80 50 58Z',
      E(20, 28, 9), E(80, 28, 9), E(29, 73, 7), E(71, 73, 7),
      E(50, 54, 6, 26), E(50, 26, 9),
    ],
    traco: 'M46 18Q42 6 34 6M54 18Q58 6 66 6M46.5 29Q50 33 53.5 29',
    olhos: [[46.5, 25, 2], [53.5, 25, 2]],
  },
  { // carro
    partes: [
      E(100, 12, 11),
      'M24 48C28 26 34 20 46 20H62C74 20 80 32 84 48Z',
      'M33 46C36 32 38 28 46 28H51V46Z', 'M57 46V28H62C69 28 73 36 75 46Z',
      'M2 72V56Q2 48 12 47L84 46Q106 48 108 60V72Q108 76 103 76H7Q2 76 2 72Z',
      E(28, 76, 14), E(82, 76, 14), E(28, 76, 6), E(82, 76, 6),
      E(101, 60, 4),
    ],
    traco: 'M54 48V72M60 55H67',
    olhos: [],
  },
  { // casa
    partes: [
      E(-2, 14, 11),
      R(68, 12, 11, 24, 2), 'M50 6L94 44H6Z', R(14, 44, 72, 46, 2),
      'M42 90V68Q42 58 51 58Q60 58 60 68V90Z', R(22, 54, 14, 14, 2), R(66, 54, 14, 14, 2),
      R(104, 66, 7, 24, 1), E(108, 50, 17, 21),
      E(50, 30, 7),
    ],
    traco: 'M29 54V68M22 61H36M73 54V68M66 61H80M-12 90H122',
    olhos: [[56, 76, 1.2]],
  },
  { // gato
    partes: [
      'M74 84C96 88 104 70 96 56C92 50 86 54 88 60C92 70 86 76 74 72Z',
      'M50 48C24 48 20 74 22 90Q22 95 28 95H72Q78 95 78 90C80 74 76 48 50 48Z',
      E(50, 78, 15, 15),
      'M24 26L22 2L42 12Z', 'M76 26L78 2L58 12Z',
      E(50, 32, 30, 25),
      E(35, 93, 9, 5), E(65, 93, 9, 5),
    ],
    traco: 'M50 41V44M50 44Q45 50 41 45M50 44Q55 50 59 45M16 34L28 37M15 43L28 42M84 34L72 37M85 43L72 42',
    preto: ['M46 38H54L50 42Z'],
    olhos: [[39, 30, 4.2], [61, 30, 4.2]],
  },
  { // foguete
    partes: [
      'M40 78Q36 92 50 104Q64 92 60 78Z',
      'M34 48Q12 58 14 82L36 74Z', 'M66 48Q88 58 86 82L64 74Z',
      'M50 -4C70 14 72 46 64 78H36C28 46 30 14 50 -4Z',
      'M50 -4C58 3 64 12 66.5 22H33.5C36 12 42 3 50 -4Z',
      E(50, 38, 10), R(34, 62, 32, 8, 2),
      E(-4, 22, 10), E(104, 60, 8), E(98, 14, 5),
    ],
    traco: 'M-7 18A3 3 0 1 0 -6.9 18M101 58A2 2 0 1 0 101.1 58',
    olhos: [[46.5, 37, 1.8], [53.5, 37, 1.8]],
  },
  { // flor
    partes: [
      'M47 56H53V98H47Z', 'M53 84C60 66 78 66 88 70C82 86 66 92 53 90Z', 'M47 92C40 76 24 74 14 78C20 92 34 98 47 96Z',
      E(50, 12, 13, 15), E(74, 25, 14), E(74, 51, 14), E(50, 63, 13, 14), E(26, 51, 14), E(26, 25, 14),
      E(50, 38, 16),
      E(104, 18, 7, 9), E(94, 20, 7, 9),
    ],
    traco: 'M43 42Q50 50 57 42M99 10V32',
    olhos: [[44.5, 35, 2.2], [55.5, 35, 2.2]],
  },
  { // sorvete
    partes: [
      'M28 54H72L52 100Q50 103 48 100Z',
      E(32, 42, 17), E(68, 42, 17), E(50, 24, 18), E(50, 2, 6),
      'M24 50H76Q80 50 80 54Q80 59 76 59H24Q20 59 20 54Q20 50 24 50Z',
    ],
    traco: 'M36 59L56 84M50 59L62 76M64 59L44 84M50 59L38 76M50 -4Q52 -11 60 -11M44 29Q50 35 56 29',
    olhos: [[44, 22, 2.2], [56, 22, 2.2]],
  },
  { partes: [], livre: true }, // folha em branco
];
const TINTAS = ['#f4433c', '#ff9320', '#ffd91a', '#4cc14f', '#2f9bf5', '#9a4be0', '#ff70b8', '#8d5a3a', 'arcoiris'];
let desenhoAtual = -1; // lembra onde parou quando volta ao menu

function pintar(s) {
  s.classList.add('g-pintar');
  const jogo = { tela: pintar };
  const p = palco(s, jogo);
  const { W, H, U, g, fx, dpr } = p;
  homeButton(s);

  const Z = H * 0.82 / 104;                       // tamanho de 1 unidade do desenho
  const X0 = (W - 6 * U) / 2 - 50 * Z, Y0 = H * 0.09 + 3 * Z;
  const PINCEL = 13 * U / Z;                      // largura do traço, em unidades
  const naFolha = c => c.setTransform(dpr * Z, 0, 0, dpr * Z, X0 * dpr, Y0 * dpr);
  const tinta = p.novaCamada(), linhas = p.novaCamada();
  let cor = 'arcoiris', matiz = 0, partes = [], festa = 0, pulo = 0, desenho = null, limpando = 0;
  const timers = new Set();
  const depois = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };

  function abre(i) {
    desenhoAtual = i; desenho = DESENHOS[i]; festa = 0; pulo = 1;
    timers.forEach(clearTimeout); timers.clear();
    limpa(tinta.g); limpa(linhas.g);
    const folha = new Path2D(); folha.rect(-300, -300, 800, 800);
    const vao = 4; // de quantas em quantas unidades olhamos se já tem tinta
    partes = [folha, ...desenho.partes.map(d => new Path2D(d))].map((path, n) => ({ path, fundo: n === 0, pontos: [], total: 0, cheia: false }));
    const lg = linhas.g;
    lg.save(); lg.setTransform(1, 0, 0, 1, 0, 0);
    for (let y = -14; y < 110; y += vao) for (let x = -20; x < 130; x += vao) {
      for (let n = partes.length - 1; n > 0; n--) if (lg.isPointInPath(partes[n].path, x, y)) { partes[n].pontos.push([x, y]); break; }
    }
    lg.restore();
    // Recorte = a parte, menos o que está na frente dela.
    partes.forEach((q, n) => {
      q.total = q.pontos.length;
      q.furos = partes.slice(n + 1).map(o => { const f = new Path2D(folha); f.addPath(o.path); return f; });
    });
    naFolha(lg);
    lg.lineJoin = lg.lineCap = 'round'; lg.strokeStyle = lg.fillStyle = '#3a2f4a'; lg.lineWidth = 1.7;
    // Desenha as linhas de trás para a frente, apagando o que fica escondido.
    partes.forEach(q => {
      if (q.fundo) return;
      lg.save(); lg.globalCompositeOperation = 'destination-out'; lg.fill(q.path); lg.restore();
      lg.stroke(q.path);
    });
    if (desenho.traco) lg.stroke(new Path2D(desenho.traco));
    (desenho.preto || []).forEach(d => lg.fill(new Path2D(d)));
    (desenho.olhos || []).forEach(([x, y, r]) => {
      lg.fillStyle = '#3a2f4a'; lg.beginPath(); lg.arc(x, y, r, 0, TAU); lg.fill();
      lg.fillStyle = '#fff'; lg.beginPath(); lg.arc(x - r * 0.3, y - r * 0.35, r * 0.35, 0, TAU); lg.fill();
    });
  }
  function limpa(c) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); }

  function parteEm(x, y) {
    const c = linhas.g;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    let achou = partes[0];
    for (let n = partes.length - 1; n > 0; n--) if (c.isPointInPath(partes[n].path, x, y)) { achou = partes[n]; break; }
    c.restore();
    return achou;
  }
  function dentroDe(q, fn) {
    const c = tinta.g;
    c.save(); naFolha(c);
    c.clip(q.path);
    q.furos.forEach(f => c.clip(f, 'evenodd'));
    fn(c);
    c.restore();
  }
  const corAgora = () => cor === 'arcoiris' ? `hsl(${matiz % 360},88%,60%)` : cor;

  function risca(d, x, y, ax, ay) {
    const ux = (x - X0) / Z, uy = (y - Y0) / Z, vx = (ax - X0) / Z, vy = (ay - Y0) / Z;
    const q = parteEm(ux, uy);
    if (q !== d.parte) { d.parte = q; if (cor === 'arcoiris') matiz += 47; }
    matiz += Math.hypot(ux - vx, uy - vy) * (desenho.livre ? 1.6 : 0.25);
    dentroDe(q, c => {
      c.strokeStyle = corAgora(); c.lineWidth = PINCEL; c.lineCap = 'round';
      c.beginPath(); c.moveTo(vx, vy); c.lineTo(ux + 0.01, uy); c.stroke();
    });
    if (q.fundo || q.cheia) return;
    const r2 = (PINCEL * 0.5) ** 2;
    q.pontos = q.pontos.filter(([a, b]) => (a - ux) ** 2 + (b - uy) ** 2 > r2);
    if (q.pontos.length <= q.total * 0.4) completa(q, x, y);
  }
  function completa(q, x, y) {
    q.cheia = true;
    dentroDe(q, c => { c.globalCompositeOperation = 'destination-over'; c.fillStyle = corAgora(); c.fill(q.path); });
    const prontas = partes.filter(o => o.cheia).length;
    sfx.plim(prontas - 1);
    fx.solta(7, x, y, { forma: 'estrela', r: 2.4 * U, vel: 55 * U });
    pulo = 0.5;
    if (prontas === partes.length - 1) {
      festa = 1;
      depois(sfx.tada, 250);
      for (let i = 0; i < 5; i++) depois(() => fx.solta(16, rand(W * 0.2, W * 0.8), rand(H * 0.1, H * 0.5), { forma: pick(['estrela', 'bola', 'coracao']), r: 2.4 * U, vel: 70 * U, grav: 60 * U, vida: 1.6 }), 250 + i * 260);
    }
  }

  // Um som macio que sobe e desce com o dedo.
  function comecaSom(d) {
    const a = audio(), o = a.createOscillator(), v = a.createGain();
    o.frequency.value = 330; v.gain.value = 0;
    o.connect(v); v.connect(master); o.start();
    d.som = { o, v };
  }
  jogo.toca = (x, y, d) => { comecaSom(d); d.parte = null; risca(d, x, y, x, y); sfx.bolha(); };
  jogo.move = (x, y, d, ax, ay) => {
    if (Math.hypot(x - ax, y - ay) < 0.5) return;
    risca(d, x, y, ax, ay);
    const t = audio().currentTime;
    d.som.v.gain.setTargetAtTime(0.035, t, 0.03);
    d.som.v.gain.setTargetAtTime(0, t + 0.09, 0.06); // parou de mexer, o som some
    d.som.o.frequency.setTargetAtTime(260 + (1 - y / H) * 330, t, 0.05);
    d.anda = (d.anda || 0) + Math.hypot(x - ax, y - ay);
    if (d.anda > 14 * U) { d.anda = 0; fx.solta(1, x, y, { forma: 'estrela', r: 1.6 * U, vel: 25 * U }); }
  };
  jogo.solta = d => {
    if (!d.som) return;
    const t = audio().currentTime;
    d.som.v.gain.setTargetAtTime(0, t, 0.04); d.som.o.stop(t + 0.3);
    d.som = null;
  };

  jogo.desenha = (t, dt) => {
    g.fillStyle = '#fffdf6'; g.fillRect(0, 0, W, H);
    pulo = Math.max(0, pulo - dt * 2.2);
    const danca = festa ? Math.sin(t * 6) * 0.035 : 0;
    const k = 1 + Math.sin(pulo * Math.PI) * 0.035;
    if (limpando) {
      limpando = Math.max(0, limpando - dt * 2.6);
      if (!limpando) { limpa(tinta.g); partes.forEach(q => { q.cheia = false; }); abre(desenhoAtual); }
    }
    g.save();
    g.translate(W / 2, H * 0.55); g.rotate(danca); g.scale(k, k); g.translate(-W / 2, -H * 0.55);
    if (limpando) g.globalAlpha = limpando;
    p.cola(tinta);
    g.globalAlpha = 1;
    p.cola(linhas);
    g.restore();
  };

  const paleta = el('div', 'paleta');
  TINTAS.forEach(c => {
    const b = botao('tinta' + (c === cor ? ' on' : ''), '', () => {
      cor = c;
      paleta.querySelectorAll('.tinta').forEach(o => o.classList.toggle('on', o === b));
      sfx.plim(TINTAS.indexOf(c));
    });
    b.style.background = c === 'arcoiris' ? 'conic-gradient(#f4433c,#ff9320,#ffd91a,#4cc14f,#2f9bf5,#9a4be0,#f4433c)' : c;
    paleta.appendChild(b);
  });
  s.append(paleta,
    botao('redondo b1', '🧽', () => { sfx.whoosh(); if (!limpando) limpando = 1; festa = 0; }),
    botao('redondo b2', '➡️', () => { sfx.whoosh(); limpando = 0; abre((desenhoAtual + 1) % DESENHOS.length); }));

  abre(desenhoAtual < 0 ? 0 : desenhoAtual);
  p.comeca();
  return () => { p.parar(); timers.forEach(clearTimeout); };
}
