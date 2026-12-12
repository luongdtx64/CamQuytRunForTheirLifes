const $ = s => document.querySelector(s);
const canvas = $('#game'), ctx = canvas.getContext('2d'), menu = $('#menu');
const H = 640, GROUND = 480, PX = 165;
let W = 400;

// ===== Ảnh =====
// Vật phẩm: Twemoji (CC-BY 4.0). Muốn đổi ảnh thì thay link ở đây.
const CDN = 'https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/72x72/';
const ICONS = { // tên: [mã ảnh, emoji dự phòng khi không tải được]
  broom: ['1f9f9', '🧹'], toilet: ['1f6bd', '🚽'], robot: ['1f916', '🤖'], slipper: ['1fa74', '🩴'],
  heart: ['2764', '❤️'], pate: ['1f96b', '🥫'], soup: ['1f372', '🍲'], med: ['1f48a', '💊'],
  magnet: ['1f9f2', '🧲'], clock: ['23f0', '⏰'], fish: ['1f41f', '🐟'], owner: ['1f620', '😠']
};
function load(src, cors) {
  const i = new Image();
  if (cors) i.crossOrigin = 'anonymous';
  i.onload = () => drawPreviews();
  i.src = src;
  return i;
}
const ready = i => i.complete && i.naturalWidth > 0;
const FUR = { cam: '#ff922b', quyt: '#fcc419' };
const heads = {}, icons = {};

function icon(name, x, y, size, rot = 0, c = ctx) {
  c.save(); c.translate(x, y); c.rotate(rot);
  const im = icons[name];
  if (ready(im)) {
    const k = size / Math.max(im.naturalWidth, im.naturalHeight);
    c.drawImage(im, -im.naturalWidth * k / 2, -im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k);
  }
  else {
    c.font = size * 0.85 + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#000'; c.fillText(ICONS[name][1], 0, 0);
  }
  c.restore();
}

// Đầu mèo: cam.png / quyt.png. Đầu người đuổi: chu.png (nếu có)
function drawHead(c, name, x, y, size) {
  const img = heads[name];
  if (ready(img)) {
    const k = size / Math.max(img.naturalWidth, img.naturalHeight);
    c.drawImage(img, x - img.naturalWidth * k / 2, y - img.naturalHeight * k / 2, img.naturalWidth * k, img.naturalHeight * k);
  } else if (name === 'chu') icon('owner', x, y, size * 0.8, 0, c);
  else {
    const r = size * 0.38;
    c.fillStyle = FUR[name];
    c.beginPath();
    c.moveTo(x - r, y); c.lineTo(x - r * 0.9, y - r * 1.3); c.lineTo(x, y - r * 0.6);
    c.lineTo(x + r * 0.9, y - r * 1.3); c.lineTo(x + r, y);
    c.arc(x, y, r, 0, Math.PI); c.fill();
    c.fillStyle = '#3b2416';
    for (const d of [-0.4, 0.4]) { c.beginPath(); c.arc(x + d * r, y - r * 0.1, r * 0.12, 0, 7); c.fill(); }
  }
}

function drawRunner(c, name, x, y, t, air, sliding) {
  const s = air ? 0.7 : Math.sin(t * 14);
  c.strokeStyle = '#3b2416'; c.lineWidth = 6; c.lineCap = c.lineJoin = 'round';
  const line = (...p) => {
    c.beginPath(); c.moveTo(x + p[0], y + p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(x + p[i], y + p[i + 1]);
    c.stroke();
  };
  if (sliding) {
    line(-30, -12, 2, -10, 30, -4); line(2, -10, 20, -24, 34, -10); line(-20, -12, 4, -26);
    drawHead(c, name, x - 16, y - 28, 42);
    return;
  }
  line(4, -60, 0, -32);
  line(0, -32, s * 16, -16, s * 22 - 8, air ? -10 : 0);
  line(0, -32, -s * 16, -16, -s * 22 - 8, air ? -6 : 0);
  line(3, -52, -s * 14, -42, -s * 22 + 6, -48);
  line(3, -52, s * 14, -42, s * 22 + 6, -48);
  drawHead(c, name, x + 6, y - 82 + (air ? 0 : Math.abs(s) * 3), 60);
}

// ===== Lưu điểm =====
const KEY = 'camquyt-best';
let best = { cam: 0, quyt: 0 };
try { Object.assign(best, JSON.parse(localStorage.getItem(KEY))); } catch (e) {}

function drawPreviews() {
  document.querySelectorAll('.cat').forEach(b => {
    const c = b.querySelector('canvas').getContext('2d');
    c.clearRect(0, 0, 120, 120);
    drawRunner(c, b.dataset.cat, 58, 114, 0.1, false, false);
    b.querySelector('small').textContent = 'Kỷ lục: ' + best[b.dataset.cat];
  });
}

// ===== Cân chỉnh độ khó ở đây =====
const TYPES = { broom: 'tall', toilet: 'low', robot: 'low', slipper: 'fly' }; // tall: đổi làn, low: nhảy, fly: trượt
const POWER = { soup: 8, med: 6, magnet: 8, clock: 6 };
const LABEL = { soup: 'x2 điểm', med: 'Bất tử', magnet: 'Hút xu', clock: 'Chậm lại' };
const HORIZON = 170, FAR = 2400, F = 300;

let cat = 'cam', playing = false, lane, px, h, vy, things, speed, score, coins, gap, hp, fx, slide, hurt, danger, ownerY;
let time = 0, last = 0, diedAt = 0, wallet = 0;
try { wallet = +localStorage.getItem('camquyt-coins') || 0; } catch (e) {}

function reset() {
  lane = px = h = vy = score = coins = slide = hurt = 0; // làn: -1 trái, 0 giữa, 1 phải
  things = []; speed = 500; gap = 0; hp = 3; danger = 3; ownerY = 625;
  fx = { soup: 0, med: 0, magnet: 0, clock: 0 };
}
function start(name) {
  if (performance.now() - diedAt < 700) return;
  cat = name; reset(); playing = true; paused = false; show(null); music('play');
  document.activeElement.blur();
}
const active = () => playing && !paused;
function move(d) { if (active()) lane = Math.max(-1, Math.min(1, lane + d)); }
function jump() { if (active() && h === 0) { vy = 650; slide = 0; } }
function duck() {
  if (!active()) return;
  slide = 0.65;
  if (h > 0) vy = -900;
}
function gameOver(why) {
  playing = false; diedAt = performance.now();
  const s = Math.floor(score), record = s > best[cat];
  wallet += coins;
  if (record) best[cat] = s;
  try {
    localStorage.setItem(KEY, JSON.stringify(best));
    localStorage.setItem('camquyt-coins', wallet);
  } catch (e) {}
  $('#result').textContent = why + ' ' + (record ? 'Kỷ lục mới: ' : 'Được ') + s + ' điểm, ' + coins + ' xu.';
  $('#wallet').textContent = 'Xu đã gom: ' + wallet;
  addScore(s); drawPreviews(); show('#menu'); music('calm');
}
function hit() {
  if (fx.med > 0 || hurt > 0) return;
  hp--; hurt = 1.3;
  navigator.vibrate?.(150);
  if (hp <= 0) gameOver('Hết mạng rồi!');
  else if (danger > 0) gameOver('Bị chủ tóm!');
  else danger = 7;
}
function collect(type) {
  if (type === 'coin') { coins++; score += fx.soup > 0 ? 10 : 5; }
  else if (type === 'pate') hp = Math.min(3, hp + 1);
  else if (type === 'fish') score += fx.soup > 0 ? 100 : 50;
  else fx[type] = POWER[type];
}
const pick = a => a[Math.floor(Math.random() * a.length)];

function spawn() {
  gap = speed * (0.95 + Math.random() * 0.4);
  const lanes = [-1, 0, 1].sort(() => Math.random() - 0.5); // luôn chừa ít nhất 1 làn trống
  const count = Math.random() < Math.min(0.7, score / 600) ? 2 : 1;
  for (let i = 0; i < count; i++) things.push({ type: pick(Object.keys(TYPES)), lane: lanes[i], z: FAR });
  const free = lanes[2], mid = FAR + gap * 0.3;
  if (Math.random() < 0.25) {
    let type = pick(['fish', 'pate', 'soup', 'med', 'magnet', 'clock']);
    if (type === 'pate' && hp === 3) type = 'fish';
    things.push({ type, lane: free, z: mid });
  } else for (let i = 0; i < 5; i++) things.push({ type: 'coin', lane: free, z: mid + i * 70 });
}

function update(dt) {
  for (const k in fx) fx[k] = Math.max(0, fx[k] - dt);
  slide = Math.max(0, slide - dt); hurt = Math.max(0, hurt - dt); danger = Math.max(0, danger - dt);
  speed = Math.min(speed + 9 * dt, 1100);
  const v = speed * (fx.clock > 0 ? 0.7 : 1);
  time += dt * v / 500;
  score += dt * 10 * (fx.soup > 0 ? 2 : 1);
  px += (lane - px) * Math.min(1, dt * 14);
  vy -= 2000 * dt;
  h = Math.max(0, h + vy * dt);
  if (h === 0) vy = 0;
  ownerY += ((danger > 0 ? 625 : 850) - ownerY) * Math.min(1, dt * 3);

  gap -= v * dt;
  if (gap <= 0) spawn();

  for (const t of things) {
    const before = t.z;
    t.z -= v * dt;
    const kind = TYPES[t.type];
    if (!kind && fx.magnet > 0 && t.z < 500) {
      t.lane += (px - t.lane) * Math.min(1, dt * 10); t.z -= 600 * dt;
    }
    if (t.gone || before < -40 || t.z > 40 || Math.abs(t.lane - px) > 0.5) continue;
    if (!kind) { collect(t.type); t.gone = true; }
    else if (playing && (kind === 'tall' || (kind === 'low' && h < 35) || (kind === 'fly' && !(slide > 0 && h === 0)))) {
      t.gone = hurt === 0; hit();
    }
  }
  things = things.filter(t => !t.gone && t.z > -150);
}

const laneW = () => Math.min(130, W / 3.4);
const sx = (l, p) => W / 2 + l * laneW() * p;
const sy = p => HORIZON + (500 - HORIZON) * p;
function quad(l1, l2, z1, z2, color) {
  const a = F / (F + z1), b = F / (F + z2);
  ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(sx(l1, a), sy(a)); ctx.lineTo(sx(l2, a), sy(a));
  ctx.lineTo(sx(l2, b), sy(b)); ctx.lineTo(sx(l1, b), sy(b)); ctx.fill();
}
function runner(name, l, y, size, air, sliding) {
  ctx.save(); ctx.translate(sx(l, 1), y); ctx.scale(size, size);
  drawRunner(ctx, name, 0, 0, time, air, sliding);
  ctx.restore();
}
function drawThing(t) {
  const p = F / (F + t.z), x = sx(t.lane, p), y = sy(p);
  if (t.type === 'coin') {
    ctx.fillStyle = '#fcc419'; ctx.strokeStyle = '#e67700'; ctx.lineWidth = 4 * p;
    ctx.beginPath(); ctx.ellipse(x, y - 35 * p, 17 * p * (0.35 + 0.65 * Math.abs(Math.cos(time * 5))), 17 * p, 0, 0, 7);
    ctx.fill(); ctx.stroke();
  } else if (t.type === 'broom') icon(t.type, x, y - 70 * p, 140 * p);
  else if (t.type === 'slipper') icon(t.type, x, y - 85 * p, 80 * p, time * 9);
  else icon(t.type, x, y - (TYPES[t.type] ? 32 : 40) * p, (TYPES[t.type] ? 72 : 50) * p);
}

function draw() {
  ctx.fillStyle = '#8fd3f4'; ctx.fillRect(0, -H, W, H * 3);
  ctx.fillStyle = '#8ce99a'; ctx.fillRect(0, HORIZON, W, H * 2);
  quad(-1.55, 1.55, -220, 20000, '#b08968');
  for (const l of [-0.5, 0.5])
    for (let z = FAR - (time * 500) % 200; z > -200; z -= 200) quad(l - 0.025, l + 0.025, z, z + 90, '#fff6e6');

  const list = [...things].sort((a, b) => b.z - a.z);
  list.filter(t => t.z >= 0).forEach(drawThing);
  if (fx.med > 0) {
    ctx.fillStyle = '#ffe06699'; ctx.beginPath(); ctx.arc(sx(px, 1), 445 - h, 68, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#0003'; ctx.beginPath(); ctx.ellipse(sx(px, 1), 502, 30, 8, 0, 0, 7); ctx.fill();
  if (hurt === 0 || Math.floor(hurt * 10) % 2) runner(cat, px, 500 - h, 1, h > 0, slide > 0 && h === 0);
  list.filter(t => t.z < 0).forEach(drawThing);
  if (ownerY < 800) runner('chu', px * 0.8, ownerY, 1.15, false, false);

  for (let i = 0; i < 3; i++) {
    ctx.globalAlpha = i < hp ? 1 : 0.2;
    icon('heart', 30 + i * 34, 40, 30);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#3b2416'; ctx.font = 'bold 24px system-ui'; ctx.textBaseline = 'middle';
  ctx.textAlign = 'right'; ctx.fillText(Math.floor(score), W - 18, 40); ctx.fillText('Xu ' + coins, W - 18, 72);
  ctx.textAlign = 'left'; ctx.font = 'bold 18px system-ui';
  Object.keys(fx).filter(k => fx[k] > 0).forEach((k, i) => ctx.fillText(LABEL[k] + ' ' + Math.ceil(fx[k]) + 's', 18, 74 + i * 24));
}

function resize() {
  const r = canvas.getBoundingClientRect(), dpr = devicePixelRatio || 1;
  const k = Math.min(r.height / H, r.width / 480);
  W = r.width / k;
  canvas.width = r.width * dpr; canvas.height = r.height * dpr;
  ctx.setTransform(k * dpr, 0, 0, k * dpr, 0, (r.height - H * k) / 2 * dpr);
}
function loop(now) {
  const dt = Math.max(0, Math.min((now - last) / 1000, 0.033));
  last = now;
  if (playing && !paused) update(dt);
  draw();
  requestAnimationFrame(loop);
}

// ===== Màn hình, tên, bảng xếp hạng =====
let paused = false, board = [], player = '';
try {
  board = JSON.parse(localStorage.getItem('camquyt-board')) || [];
  player = localStorage.getItem('camquyt-name') || '';
} catch (e) {}
function show(id) {
  document.querySelectorAll('.screen').forEach(el => el.hidden = true);
  if (id) $(id).hidden = false;
  $('#pause').hidden = id !== null;
}
function addScore(s) {
  const old = board.find(r => r.name === player && r.cat === cat);
  if (!old) board.push({ name: player, cat, score: s });
  else old.score = Math.max(old.score, s);
  board.sort((a, b) => b.score - a.score);
  board = board.slice(0, 10);
  try { localStorage.setItem('camquyt-board', JSON.stringify(board)); } catch (e) {}
}
function showBoard() {
  const list = $('#list');
  list.textContent = board.length ? '' : 'Chưa có điểm. Chơi một ván đi!';
  board.forEach(r => {
    const li = document.createElement('li');
    li.textContent = r.name + ' (' + (r.cat === 'cam' ? 'Cam' : 'Quýt') + '): ' + r.score;
    list.append(li);
  });
  show('#rank');
}
function setPause(p) {
  if (!playing) return;
  paused = p;
  show(p ? '#paused' : null);
  music(p ? 'calm' : 'play');
}

// ===== Nhạc nền tự tạo (không cần file) =====
let audio, timer, muted = false, note = 0;
const TUNES = {
  play: [[523, 659, 784, 659, 587, 698, 880, 698], 170],
  calm: [[392, 0, 330, 0, 349, 0, 294, 0], 380]
};
function music(mode) {
  clearInterval(timer);
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC || muted || !mode) return;
  audio = audio || new AC();
  audio.resume();
  const [notes, ms] = TUNES[mode];
  timer = setInterval(() => {
    const f = notes[note++ % notes.length];
    if (!f) return;
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + ms / 1000);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + ms / 1000);
  }, ms);
}

$('#name').value = player;
$('#wallet').textContent = 'Xu đã gom: ' + wallet;
$('#go').onclick = () => {
  player = $('#name').value.trim() || 'Khách';
  try { localStorage.setItem('camquyt-name', player); } catch (e) {}
  show('#menu'); music('calm');
};
$('#top').onclick = showBoard;
document.querySelectorAll('.back').forEach(b => b.onclick = () => { playing = paused = false; show('#home'); });
$('#pause').onclick = () => setPause(true);
$('#resume').onclick = () => setPause(false);
$('#sound').onclick = () => {
  muted = !muted;
  $('#sound').textContent = muted ? 'Bật nhạc' : 'Tắt nhạc';
  music(muted ? null : 'calm');
};
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  if (playing) setPause(true);
  music(null);
});
addEventListener('keydown', e => {
  if (playing && (e.code === 'KeyP' || e.code === 'Escape')) setPause(!paused);
});

// ===== Điều khiển: chạm = nhảy, vuốt xuống = trượt =====
document.querySelectorAll('.cat').forEach(b => b.onclick = () => start(b.dataset.cat));
let touch = null;
canvas.addEventListener('pointerdown', e => touch = [e.clientX, e.clientY]);
canvas.addEventListener('pointermove', e => {
  if (!touch) return;
  const dx = e.clientX - touch[0], dy = e.clientY - touch[1];
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;
  touch = null;
  if (Math.abs(dx) > Math.abs(dy)) move(Math.sign(dx));
  else if (dy < 0) jump();
  else duck();
});
addEventListener('pointerup', () => { if (touch) jump(); touch = null; });
addEventListener('keydown', e => {
  if (!playing) return;
  const act = { Space: jump, ArrowUp: jump, KeyW: jump, ArrowDown: duck, KeyS: duck,
    ArrowLeft: () => move(-1), KeyA: () => move(-1), ArrowRight: () => move(1), KeyD: () => move(1) }[e.code];
  if (act) { e.preventDefault(); act(); }
});
addEventListener('resize', resize);

// ===== Cài ra màn hình chính =====
let installEvent = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; });
addEventListener('appinstalled', () => $('#install').hidden = true);
if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) $('#install').hidden = true;
$('#install').onclick = () => {
  if (installEvent) { installEvent.prompt(); installEvent = null; return; }
  $('#ios').hidden = false;
  $('#ios').textContent = /iphone|ipad|ipod/i.test(navigator.userAgent)
    ? 'Trên Safari: bấm nút Chia sẻ, rồi chọn "Thêm vào MH chính".'
    : 'Mở menu trình duyệt, chọn "Cài đặt ứng dụng" hoặc "Thêm vào màn hình chính".';
};
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

for (const k in ICONS) {
  icons[k] = load('img/' + k + '.png'); // ảnh thật của bạn
  icons[k].onerror = () => { icons[k] = load(CDN + ICONS[k][0] + '.png', true); };
}
for (const k of ['cam', 'quyt', 'chu']) heads[k] = load(k + '.png');
reset(); resize(); drawPreviews();
requestAnimationFrame(loop);
