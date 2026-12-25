'use strict';

/* ---------- Telas ---------- */
const HOLD_MS = 1500;
let cleanup = null;
function show(build) {
  if (cleanup) cleanup();
  cleanup = null;
  $app.innerHTML = '';
  const s = el('div', 'screen');
  $app.appendChild(s);
  cleanup = build(s) || null;
}

// O bebê só toca; o que é do adulto precisa ser SEGURADO.
function holdButton(screen, cls, icone, ms, aoSegurar) {
  const b = el('button', 'segurar ' + cls,
    `<svg viewBox="0 0 100 100"><circle class="trk" cx="50" cy="50" r="44"/><circle class="ring" cx="50" cy="50" r="44"/></svg><span>${icone}</span>`);
  b.style.setProperty('--hold', ms + 'ms');
  let timer = 0;
  const stop = () => { b.classList.remove('holding'); clearTimeout(timer); };
  b.addEventListener('pointerdown', e => {
    e.stopPropagation();
    stop();
    b.classList.add('holding');
    timer = setTimeout(() => { stop(); aoSegurar(); }, ms);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, stop));
  screen.appendChild(b);
}
const homeButton = screen => holdButton(screen, 'home', '🏠', HOLD_MS, () => show(menu));

// Saída do app no tablet: segurar o cadeado e responder uma continha.
function perguntaAdulto(s) {
  s.querySelector('.adulto')?.remove();
  const a = Math.floor(rand(3, 10)), b = Math.floor(rand(3, 10)), certa = a + b;
  const erradas = [-3, -2, -1, 1, 2, 3].sort(() => Math.random() - 0.5).slice(0, 3).map(d => certa + d);
  const box = el('div', 'adulto', `<div class="caixa"><p>Só para adultos</p><h2>${a} + ${b} = ?</h2><div class="opcoes"></div></div>`);
  const fechar = () => { clearTimeout(timer); box.remove(); };
  const timer = setTimeout(fechar, 10000);
  [certa, ...erradas].sort((x, y) => x - y).forEach(n => {
    const o = el('button', '', String(n));
    o.addEventListener('click', () => { fechar(); if (n === certa) tablet.sair(); });
    box.querySelector('.opcoes').appendChild(o);
  });
  box.addEventListener('click', e => { if (e.target === box) fechar(); });
  s.appendChild(box);
}

function enterAppMode() {
  audio();
  if (tablet) return; // o app Android já cuida de tela cheia, orientação e botão voltar
  const de = document.documentElement;
  if (!document.fullscreenElement && de.requestFullscreen) {
    de.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
  }
  if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {});
  keepAwake();
  history.pushState(null, '', location.href);
}

let wakeLock = null;
async function keepAwake() {
  try {
    if ('wakeLock' in navigator && !wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    }
  } catch (_) { /* sem suporte: tudo bem */ }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') keepAwake();
});

function start(s) {
  s.classList.add('start');
  s.innerHTML = '<div class="start-btn">▶</div><p>Toque para brincar</p>';
  s.addEventListener('pointerdown', () => {
    enterAppMode();
    sfx.tada();
    show(menu);
  }, { once: true });
}

const JOGOS = [
  { e: '🐠', nome: 'Bolhas', cor: '#29b6f6', tela: bolhas },
  { e: '🎨', nome: 'Pintar', cor: '#ab47bc', tela: pintar },
  { e: '🎹', nome: 'Música', cor: '#66bb6a', tela: musica },
  { e: '💥', nome: 'Derruba', cor: '#ef5350', tela: derruba },
];

function menu(s) {
  s.classList.add('menu');
  s.innerHTML = `
    <div class="sol emoji">☀️</div>
    <div class="nuvem emoji" style="top:6vmin;animation-duration:70s;animation-delay:-20s">☁️</div>
    <div class="nuvem emoji" style="top:24vmin;animation-duration:95s;animation-delay:-60s">☁️</div>
    <h1>Vamos brincar!</h1>
    <div class="jogos"></div>
    <p class="dica">Para voltar ao menu durante o jogo, segure a 🏠 por 2 segundos.${tablet ? ' Para sair do app, segure o 🔒.' : ''}</p>`;
  if (tablet) holdButton(s, 'sair', '🔒', 3000, () => perguntaAdulto(s));
  const box = s.querySelector('.jogos');
  let indo = false;
  JOGOS.forEach((j, i) => {
    const b = el('button', 'jogo', `<span class="emoji">${j.e}</span><b>${j.nome}</b>`);
    b.style.setProperty('--c', j.cor);
    b.style.animationDelay = i * 80 + 'ms';
    b.addEventListener('pointerdown', () => {
      if (indo) return;
      indo = true;
      enterAppMode();
      b.classList.add('hit');
      sfx.boing();
      setTimeout(() => show(j.tela), 450);
    });
    box.appendChild(b);
  });
}

/* ---------- Proteções para mãozinhas curiosas ---------- */
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault());
if (!tablet) {
  // Segura o botão "voltar" do Android quando roda no navegador.
  history.pushState(null, '', location.href);
  window.addEventListener('popstate', () => history.pushState(null, '', location.href));

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
}

// No app o som é liberado sem toque, então abre direto no menu.
show(tablet ? menu : start);
