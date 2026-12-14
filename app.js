// Bottle Timer — bottle_timer.py（OpenCV + pygame 版）のブラウザ移植
'use strict';

// ---------------- Config ----------------
const W = 1200, H = 680;
const SETUP_SECONDS = 5 * 60;
const BEEP_FREQ = 880;      // Hz
const BEEP_SECONDS = 3.0;
const BEEP_VOLUME = 0.6;

// 円の中心座標（Python 版と同じ並び。文字と重ならないよう上下の列を画面の端へ寄せている）
const CIRCLES = [
  [40, 38], [400, 38], [750, 38], [1160, 38],
  [40, 330], [1160, 330],
  [40, 642], [1160, 642],
  [410, 642], [760, 642],
];

// ---------------- Score ----------------
// Score = (7 - GreenBottle) * 3 + RedBottle * 3 - (3 - RedBottle) * 3（下限 0）
function scoreFrom(gb, rb) {
  const s = (7 - gb) * 3 + rb * 3 - (3 - rb) * 3;
  return Math.max(0, Math.trunc(s));
}

// ---------------- Beep（Web Audio） ----------------
let audioCtx = null;
function ensureAudio() {
  // ブラウザは利用者の操作の中でしか音を出せないので、ボタン操作時に用意しておく
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}

function beep3Seconds() {
  ensureAudio();
  if (!audioCtx) return;
  const t0 = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.value = BEEP_FREQ;
  // 10 ms のフェードイン・アウト（クリックノイズ防止）
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(BEEP_VOLUME, t0 + 0.01);
  gain.gain.setValueAtTime(BEEP_VOLUME, t0 + BEEP_SECONDS - 0.01);
  gain.gain.linearRampToValueAtTime(0, t0 + BEEP_SECONDS);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start(t0);
  osc.stop(t0 + BEEP_SECONDS);
}

// ---------------- State ----------------
const state = {
  remaining: 0,          // 秒
  running: false,
  beeped: false,
  lastT: performance.now(),
  greenBottles: 0,
  redBottles: 0,
  circleGreen: new Array(10).fill(false),
};

// ---------------- DOM ----------------
const $ = (id) => document.getElementById(id);
const stage = $('stage');
const timerEl = $('timer');
const gbEl = $('gb');
const rbEl = $('rb');
const scoreEl = $('score');
const startBtn = document.querySelector('[data-action="start"]');
const pauseBtn = document.querySelector('[data-action="pause"]');

const circleEls = CIRCLES.map(([x, y]) => {
  const d = document.createElement('div');
  d.className = 'circle';
  d.style.left = x + 'px';
  d.style.top = y + 'px';
  $('circles').appendChild(d);
  return d;
});

// ---------------- Actions ----------------
function setupAction() {
  // (a) タイマーを 5:00 に
  state.remaining = SETUP_SECONDS;
  state.running = false;
  state.beeped = false;
  // (b) 10 個中 7 個を緑、3 個をピンクにランダム配置
  const idxs = [...Array(10).keys()];
  for (let i = idxs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [idxs[i], idxs[j]] = [idxs[j], idxs[i]];
  }
  const greens = new Set(idxs.slice(0, 7));
  state.circleGreen = idxs.map((_, i) => greens.has(i));
  // (c)(d) GreenBottle = 7, RedBottle = 3
  state.greenBottles = 7;
  state.redBottles = 3;
}

function startAction() {
  if (state.remaining <= 0) return;
  state.running = true;
  state.beeped = false;
  state.lastT = performance.now();
}

function pauseAction() {
  state.running = false;
}

const actions = {
  'setup': setupAction,
  'start': startAction,
  'pause': pauseAction,
  'gb-up': () => { state.greenBottles += 1; },
  'gb-down': () => { if (state.greenBottles > 0) state.greenBottles -= 1; },
  'rb-up': () => { state.redBottles += 1; },
  'rb-down': () => { if (state.redBottles > 0) state.redBottles -= 1; },
};

function doAction(name) {
  ensureAudio();
  const fn = actions[name];
  if (fn) fn();
  render();
}

stage.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (btn) doAction(btn.dataset.action);
});

// ---------------- Timer ----------------
function tick(now) {
  if (!state.running) {
    state.lastT = now;
    return;
  }
  const dt = (now - state.lastT) / 1000;
  state.lastT = now;
  if (state.remaining > 0) {
    const prev = state.remaining;
    state.remaining = Math.max(0, state.remaining - dt);
    if (prev > 0 && state.remaining <= 0 && !state.beeped) {
      state.running = false;
      state.beeped = true;
      beep3Seconds();
    }
  }
}

// ---------------- Render ----------------
let lastRendered = '';
function render() {
  const total = Math.round(state.remaining);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  const timerText = `${mins}:${String(secs).padStart(2, '0')}`;
  const score = scoreFrom(state.greenBottles, state.redBottles);

  const key = [timerText, state.greenBottles, state.redBottles, score,
               state.running, state.beeped, state.circleGreen.join()].join('|');
  if (key === lastRendered) return;
  lastRendered = key;

  timerEl.textContent = timerText;
  timerEl.classList.toggle('done', state.beeped && state.remaining <= 0);
  gbEl.textContent = state.greenBottles;
  rbEl.textContent = state.redBottles;
  scoreEl.textContent = score;
  circleEls.forEach((el, i) => el.classList.toggle('green', state.circleGreen[i]));
  startBtn.classList.toggle('active', state.running);
  pauseBtn.classList.toggle('active', !state.running && state.remaining > 0 && state.remaining < SETUP_SECONDS);
  document.title = state.running ? `${timerText} - Bottle Timer` : 'Bottle Timer（計測システム）';
}

function loop(now) {
  tick(now);
  render();
  requestAnimationFrame(loop);
}

// タブが裏に回っても時間がずれないよう、setInterval でも進める（rAF は裏で止まるため）
setInterval(() => { tick(performance.now()); render(); }, 250);

// ---------------- Layout（画面に合わせて拡大縮小） ----------------
function fit() {
  const s = Math.min(window.innerWidth / W, window.innerHeight / H);
  stage.style.transform = `scale(${s})`;
}
window.addEventListener('resize', fit);
fit();

// ---------------- 全画面・ヘルプ・キーボード ----------------
function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
}
$('fullscreen').addEventListener('click', toggleFullscreen);

const help = $('help');
$('help-toggle').addEventListener('click', () => help.showModal());

document.addEventListener('keydown', (e) => {
  if (help.open || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  if (k === ' ') {
    e.preventDefault();
    doAction(state.running ? 'pause' : 'start');
  } else if (k === 's' || k === 'S') {
    doAction('setup');
  } else if (k === 'g') {
    doAction('gb-up');
  } else if (k === 'G') {
    doAction('gb-down');
  } else if (k === 'r') {
    doAction('rb-up');
  } else if (k === 'R') {
    doAction('rb-down');
  } else if (k === 'f' || k === 'F') {
    toggleFullscreen();
  } else if (k === '?') {
    help.showModal();
  }
});

// テスト用に公開
window.BottleTimer = { state, scoreFrom, doAction };

render();
requestAnimationFrame(loop);
