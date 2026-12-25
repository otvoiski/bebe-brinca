'use strict';

/* ---------- Música: piano com um coral de bichinhos ----------
   Cada tecla tem um bichinho que pula e canta. No modo estrela, qualquer toque
   toca a próxima nota de uma musiquinha: o bebê "sabe tocar" de verdade. */
const NOTAS_MIDI = [60, 62, 64, 65, 67, 69, 71, 72];
const PRETAS = [[0, 61], [1, 63], [3, 66], [4, 68], [5, 70]]; // [fica depois da tecla, nota]
const CORES_NOTAS = ['#ff5a5f', '#ff9838', '#ffd02e', '#5ccb5f', '#2fc7c9', '#4a9dff', '#9d6bff', '#ff70b8'];
const CANCOES = [ // graus da escala, começando em 0 = dó
  [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0, 4, 4, 3, 3, 2, 2, 1, 4, 4, 3, 3, 2, 2, 1, 0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0], // Brilha, brilha, estrelinha
  [2, 2, 2, 2, 2, 2, 2, 4, 0, 1, 2, 3, 3, 3, 3, 3, 2, 2, 2, 4, 4, 3, 1, 0], // Bate o sino
  [2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2, 2, 1, 1, 2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2, 1, 0, 0], // Ode à alegria
  [2, 1, 0, 1, 2, 2, 2, 1, 1, 1, 2, 4, 4, 2, 1, 0, 1, 2, 2, 2, 2, 1, 1, 2, 1, 0], // Maria tinha um carneirinho
];

// Calcula o som de cada nota uma vez só; depois é só tocar.
const notasProntas = new Map();
function notaPronta(tipo, midi) {
  const chave = tipo + midi;
  if (notasProntas.has(chave)) return notasProntas.get(chave);
  const sr = 24000, f = 440 * Math.pow(2, (midi - 69) / 12);
  const n = Math.floor(sr * (tipo === 'sino' ? 2.2 : 1.7));
  const buf = audio().createBuffer(1, n, sr), d = buf.getChannelData(0);
  if (tipo === 'violao') { // corda beliscada (Karplus-Strong)
    const per = Math.round(sr / f), corda = new Float32Array(per);
    let m = 0;
    for (let i = 0; i < per; i++) { m = m * 0.5 + (Math.random() * 2 - 1) * 0.5; corda[i] = m; }
    for (let i = 0, j = 0; i < n; i++) {
      const prox = (j + 1) % per;
      d[i] = corda[j] * 1.1;
      corda[j] = (corda[j] + corda[prox]) * 0.4985;
      j = prox;
    }
  } else {
    const vozes = tipo === 'sino'
      ? [[1, 0.5, 2.2], [2.76, 0.22, 4], [5.4, 0.1, 8], [2, 0.12, 3]]
      : [[1, 0.5, 2.6], [2.002, 0.24, 3.6], [3.006, 0.12, 5], [4.014, 0.07, 7], [5.03, 0.035, 9]];
    for (const [h, amp, cai] of vozes) {
      const w = TAU * f * h / sr, queda = Math.exp(-cai / sr);
      let e = amp;
      for (let i = 0; i < n; i++) { d[i] += Math.sin(w * i) * e; e *= queda; }
    }
    if (tipo === 'piano') for (let i = 0; i < 500; i++) d[i] += (Math.random() * 2 - 1) * 0.05 * (1 - i / 500); // martelinho
  }
  let pico = 0;
  for (let i = 0; i < n; i++) pico = Math.max(pico, Math.abs(d[i]));
  for (let i = 0; i < n; i++) d[i] *= 0.5 / pico * Math.min(1, i / 40) * Math.min(1, (n - i) / 3000);
  notasProntas.set(chave, buf);
  return buf;
}

function musica(s) {
  s.classList.add('g-musica');
  const jogo = { tela: musica };
  const p = palco(s, jogo);
  const { W, H, U, g, fx } = p;
  homeButton(s);
  const M = 3 * U, LT = (W - 2 * M) / 8, TOPO = H * 0.45, ALT = H - TOPO - 3 * U;
  const ALT_PRETA = ALT * 0.52, LP = LT * 0.52;
  let instrumento = 'piano', cancao = -1, passo = 0, ultimo = 0, proximaCancao = 0, fim = 0;
  const teclas = NOTAS_MIDI.map((midi, i) => ({ midi, i, x: M + i * LT, aperta: 0, pulo: 0, canta: 0, pisca: rand(1, 5) }));
  const pretas = PRETAS.map(([i, midi]) => ({ midi, i, x: M + (i + 1) * LT - LP / 2, preta: true, aperta: 0 }));

  const fundo = p.novaCamada(c => {
    const ceu = c.createLinearGradient(0, 0, 0, H);
    ceu.addColorStop(0, '#3b2a7a'); ceu.addColorStop(0.5, '#8a4fbd'); ceu.addColorStop(1, '#f58bb5');
    c.fillStyle = ceu; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${rand(0.2, 0.8)})`; c.beginPath(); c.arc(rand(0, W), rand(0, TOPO), rand(0.15, 0.45) * U, 0, TAU); c.fill(); }
    c.fillStyle = '#5a2f8f'; // palquinho onde o coral fica
    c.beginPath(); c.roundRect(M * 0.4, TOPO - 5 * U, W - M * 0.8, H, 4 * U); c.fill();
    c.fillStyle = '#7443ad'; c.beginPath(); c.roundRect(M * 0.4, TOPO - 5 * U, W - M * 0.8, 3 * U, 1.5 * U); c.fill();
  });

  // Deixa as notas prontas aos poucos, sem travar a abertura.
  const fila = [];
  for (const tipo of ['piano', 'sino', 'violao']) for (const m of [...NOTAS_MIDI, ...PRETAS.map(x => x[1])]) fila.push([tipo, m]);
  let preparo = 0;
  const prepara = () => { const q = fila.shift(); if (!q) return; notaPronta(...q); preparo = setTimeout(prepara, 16); };
  prepara();

  function soa(midi) {
    const a = audio(), src = a.createBufferSource(), v = a.createGain();
    src.buffer = notaPronta(instrumento, midi);
    v.gain.value = 0.55;
    src.connect(v); v.connect(master); src.start();
  }
  function teclaEm(x, y) {
    if (y < TOPO - 24 * U) return null;
    if (y > TOPO && y < TOPO + ALT_PRETA) { const q = pretas.find(o => x >= o.x && x <= o.x + LP); if (q) return q; }
    return teclas[limita(Math.floor((x - M) / LT), 0, 7)];
  }
  function toca(q, x, y) {
    ultimo = performance.now();
    if (cancao >= 0) { // modo estrela: a música anda, não importa onde tocou
      if (fim) return;
      const musica = CANCOES[cancao];
      q = teclas[musica[passo++]];
      if (passo >= musica.length) { fim = 2.6; setTimeout(sfx.tada, 500); }
    }
    q.aperta = 1;
    soa(q.midi);
    const quem = q.preta ? [teclas[q.i], teclas[q.i + 1]] : [q];
    quem.forEach(o => { o.pulo = 1; o.canta = 0.45; });
    fx.solta(1, x, Math.min(y, H * 0.6), { forma: 'texto', texto: pick(['♪', '♫']), cores: [CORES_NOTAS[q.i]], r: 5 * U, vel: 12 * U, sobe: 55 * U, vida: 1.3 });
    if (cancao >= 0) fx.solta(4, q.x + LT / 2, TOPO + ALT * 0.8, { forma: 'estrela', cores: ['#fff', '#ffe14d'], r: 1.8 * U, vel: 40 * U });
  }
  jogo.toca = (x, y, d) => {
    const q = teclaEm(x, y);
    d.tecla = q;
    if (q) toca(q, x, y);
    else fx.solta(5, x, y, { forma: 'estrela', cores: ['#fff', '#ffe14d'], r: 1.8 * U, vel: 40 * U });
  };
  jogo.move = (x, y, d) => {
    const q = teclaEm(x, y);
    // Escorregar toca as brancas em sequência; as pretas só com toque direto.
    if (q && q !== d.tecla && !q.preta) { d.tecla = q; toca(q, x, y); }
  };

  function bichinho(q, t, dt) {
    const r = Math.min(LT * 0.36, 9 * U), cor = CORES_NOTAS[q.i];
    q.pulo = Math.max(0, q.pulo - dt * 2.4); q.canta = Math.max(0, q.canta - dt);
    if ((q.pisca -= dt) < -0.13) q.pisca = rand(2, 6);
    const danca = fim ? Math.abs(Math.sin(t * 7 + q.i)) * 7 * U : 0;
    const sobe = Math.sin(q.pulo * Math.PI) * 9 * U + danca, resp = Math.sin(t * 2 + q.i * 0.8) * 0.03;
    const estica = 1 + Math.sin(q.pulo * Math.PI) * 0.16 + resp;
    g.save(); g.translate(q.x + LT / 2, TOPO - 4 * U);
    g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(0, 0, r * (1 - sobe / (40 * U)), r * 0.2, 0, 0, TAU); g.fill();
    g.translate(0, -sobe); g.rotate(Math.sin(t * 2 + q.i) * 0.05); g.scale(2 - estica, estica); g.translate(0, -r * 0.95);
    g.fillStyle = cor;
    const tipo = q.i % 4;
    if (tipo === 0) for (const l of [-1, 1]) { g.beginPath(); g.arc(l * r * 0.68, -r * 0.7, r * 0.36, 0, TAU); g.fill(); } // urso
    if (tipo === 1) for (const l of [-1, 1]) { g.beginPath(); g.moveTo(l * r * 0.95, -r * 0.35); g.lineTo(l * r * 0.85, -r * 1.35); g.lineTo(l * r * 0.2, -r * 0.85); g.fill(); } // gato
    if (tipo === 2) for (const l of [-1, 1]) { g.beginPath(); g.ellipse(l * r * 0.38, -r * 1.3, r * 0.23, r * 0.62, l * (0.15 + q.pulo * 0.3), 0, TAU); g.fill(); } // coelho
    if (tipo === 3) for (const x of [-0.3, 0, 0.3]) { g.beginPath(); g.ellipse(x * r, -r * 1.1, r * 0.13, r * 0.36, x * 1.4, 0, TAU); g.fill(); } // passarinho
    g.beginPath(); g.ellipse(0, 0, r, r * 0.95, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(0, r * 0.5, r * 0.62, r * 0.4, 0, 0, TAU); g.fill();
    for (const l of [-1, 1]) {
      olho(g, l * r * 0.38, -r * 0.2, r * 0.2, 0, 0.2, q.pisca < 0 || q.canta > 0.2);
      g.fillStyle = 'rgba(255,80,120,.35)'; g.beginPath(); g.arc(l * r * 0.62, r * 0.14, r * 0.14, 0, TAU); g.fill();
    }
    if (tipo === 3) { g.fillStyle = '#ff9320'; g.beginPath(); g.moveTo(-r * 0.2, r * 0.05); g.lineTo(r * 0.2, r * 0.05); g.lineTo(0, r * (0.3 + q.canta * 0.5)); g.fill(); }
    else if (q.canta > 0) { g.fillStyle = '#5d1f33'; g.beginPath(); g.ellipse(0, r * 0.24, r * 0.2, r * 0.27, 0, 0, TAU); g.fill(); g.fillStyle = '#ff7d8f'; g.beginPath(); g.ellipse(0, r * 0.38, r * 0.13, r * 0.1, 0, 0, TAU); g.fill(); }
    else { g.strokeStyle = '#33263f'; g.lineWidth = r * 0.08; g.lineCap = 'round'; g.beginPath(); g.arc(0, r * 0.08, r * 0.2, 0.3, Math.PI - 0.3); g.stroke(); }
    g.restore();
  }

  jogo.desenha = (t, dt) => {
    p.cola(fundo);
    if (fim && (fim -= dt) <= 0) { fim = 0; passo = 0; cancao = (cancao + 1) % CANCOES.length; proximaCancao = cancao; }
    if (performance.now() - ultimo > 5000) { ultimo = performance.now(); pick(teclas).pulo = 1; } // convite, em silêncio
    for (const q of teclas) bichinho(q, t, dt);
    const dica = cancao >= 0 && !fim ? CANCOES[cancao][passo] : -1;
    for (const q of teclas) {
      q.aperta = Math.max(0, q.aperta - dt * 4);
      const b = Math.sin(Math.min(1, q.aperta * 1.6) * Math.PI / 2) * 1.6 * U;
      const x = q.x + 0.4 * U, l = LT - 0.8 * U;
      g.fillStyle = '#c9bfe0'; g.beginPath(); g.roundRect(x, TOPO, l, ALT, [0, 0, 3 * U, 3 * U]); g.fill();
      g.fillStyle = q.aperta > 0.05 ? CORES_NOTAS[q.i] : '#fffdf8';
      g.beginPath(); g.roundRect(x, TOPO, l, ALT - 2 * U + b, [0, 0, 3 * U, 3 * U]); g.fill();
      const cy = TOPO + ALT * 0.79 + b, br = Math.min(l * 0.27, 6 * U) * (dica === q.i ? 1.1 + Math.sin(t * 7) * 0.12 : 1);
      g.fillStyle = q.aperta > 0.05 ? '#fff' : CORES_NOTAS[q.i];
      if (dica === q.i) { estrela(g, q.x + LT / 2, cy, br * 1.45); g.fill(); }
      else { g.beginPath(); g.arc(q.x + LT / 2, cy, br, 0, TAU); g.fill(); }
    }
    for (const q of pretas) {
      q.aperta = Math.max(0, q.aperta - dt * 4);
      const b = q.aperta > 0.05 ? U : 0;
      g.fillStyle = '#1f1633'; g.beginPath(); g.roundRect(q.x, TOPO, LP, ALT_PRETA, [0, 0, 1.8 * U, 1.8 * U]); g.fill();
      g.fillStyle = q.aperta > 0.05 ? CORES_NOTAS[q.i] : '#43345f';
      g.beginPath(); g.roundRect(q.x + 0.7 * U, TOPO, LP - 1.4 * U, ALT_PRETA - 2.6 * U + b, [0, 0, 1.4 * U, 1.4 * U]); g.fill();
    }
  };

  const barra = el('div', 'barra');
  const troca = nome => b => {
    instrumento = nome;
    barra.querySelectorAll('.inst').forEach(o => o.classList.toggle('on', o === b));
    soa(60); setTimeout(() => soa(64), 110); setTimeout(() => soa(67), 220);
  };
  barra.append(
    botao('redondo inst on', '🎹', troca('piano')), botao('redondo inst', '🔔', troca('sino')), botao('redondo inst', '🎸', troca('violao')),
    botao('redondo cancao', '⭐', b => {
      cancao = cancao < 0 ? proximaCancao : -1;
      if (cancao < 0) proximaCancao = (proximaCancao + 1) % CANCOES.length;
      passo = 0; fim = 0;
      b.classList.toggle('on', cancao >= 0);
      sfx.plim(cancao < 0 ? 0 : 4);
    }));
  s.appendChild(barra);
  p.comeca();
  return () => { p.parar(); clearTimeout(preparo); };
}
