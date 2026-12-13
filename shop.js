// ===== Tủ đồ: mua, mặc trang phục có buff. Nạp sau scenes.js =====
// hp: thêm mạng tối đa, pts: thêm % điểm, gold: thêm % xu. Sửa giá và buff ở đây
const SLOTS = { hat: 'Mũ', glass: 'Kính', bow: 'Nơ', shirt: 'Áo' };
const OUTFITS = {
  cap:    { slot: 'hat', name: 'Mũ lưỡi trai', price: 150, pts: 10, color: '#228be6' },
  wizard: { slot: 'hat', name: 'Mũ phù thuỷ', price: 400, pts: 25, color: '#7048e8' },
  crown:  { slot: 'hat', name: 'Vương miện', price: 900, pts: 20, hp: 1, color: '#ffd43b' },
  round:  { slot: 'glass', name: 'Kính tròn', price: 200, gold: 15, color: '#ffffff55' },
  cool:   { slot: 'glass', name: 'Kính râm', price: 500, gold: 30, color: '#212529' },
  bowR:   { slot: 'bow', name: 'Nơ đỏ', price: 300, hp: 1, color: '#f03e3e' },
  bowG:   { slot: 'bow', name: 'Nơ vàng', price: 600, hp: 1, gold: 10, color: '#fcc419' },
  green:  { slot: 'shirt', name: 'Áo xanh lá', price: 100, pts: 5, color: '#40c057' },
  purple: { slot: 'shirt', name: 'Áo tím', price: 250, gold: 10, color: '#9c36b5' },
  armor:  { slot: 'shirt', name: 'Áo giáp vàng', price: 800, hp: 1, color: '#f59f00' }
};
let owned = [], worn = { cam: {}, quyt: {} }, dressing = 'cam';
try {
  const d = JSON.parse(localStorage.getItem('camquyt-shop'));
  if (d) { owned = d.owned; worn = d.worn; }
} catch (e) {}

const buff = (name, key) => Object.values(worn[name] || {}).reduce((sum, id) => sum + (OUTFITS[id]?.[key] || 0), 0);
const maxHp = () => 3 + buff(cat, 'hp');

// --- Buff trong game ---
const oldReset = reset;
reset = function () { oldReset(); hp = maxHp(); };
const oldUpdate = update;
update = function (dt) {
  const before = score;
  oldUpdate(dt);
  score += (score - before) * buff(cat, 'pts') / 100;
};
collect = (function (old) {
  return type => { if (type === 'pate') hp = Math.min(maxHp(), hp + 1); else old(type); };
})(collect);
const ITEM_RATE = 0.175; // tỉ lệ ra vật phẩm mỗi hàng
spawn = function () {
  gap = speed * (0.95 + Math.random() * 0.4);
  const lanes = [-1, 0, 1].sort(() => Math.random() - 0.5);
  const count = Math.random() < Math.min(0.7, score / 600) ? 2 : 1;
  for (let i = 0; i < count; i++) things.push({ type: pick(Object.keys(TYPES)), lane: lanes[i], z: FAR });
  const mid = FAR + gap * 0.3, roll = Math.random();
  if (roll < ITEM_RATE) {
    let type = pick(['fish', 'pate', 'soup', 'med', 'magnet', 'clock']);
    if (type === 'pate' && hp >= maxHp()) type = 'fish';
    things.push({ type, lane: lanes[2], z: mid });
  } else if (roll >= 0.25) for (let i = 0; i < 5; i++) things.push({ type: 'coin', lane: lanes[2], z: mid + i * 70 });
};
const endGame = gameOver;
gameOver = function (why) {
  coins += Math.floor(coins * buff(cat, 'gold') / 100);
  endGame(why);
};
const oldDraw = draw;
draw = function () {
  oldDraw();
  const n = maxHp();
  if (n <= 3) return;
  box(10, 18, 19 + n * 33, 44, '#fff4e6', 22);
  for (let i = 0; i < n; i++) { ctx.globalAlpha = i < hp ? 1 : 0.2; icon('heart', 36 + i * 33, 40, 28); }
  ctx.globalAlpha = 1;
};

// --- Vẽ trang phục ---
function shape(c, color, points) {
  c.beginPath(); points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath();
  c.fillStyle = color; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
}
const oldHead = drawHead;
drawHead = function (c, name, x, y, size) {
  oldHead(c, name, x, y, size);
  const w = worn[name];
  if (!w) return;
  c.save(); c.translate(x, y); c.scale(size / 100, size / 100);
  if (w.glass) {
    const col = OUTFITS[w.glass].color;
    for (const d of [-16, 16]) shape(c, col, [[d - 12, -12], [d + 12, -12], [d + 9, 5], [d - 9, 5]]);
    shape(c, INK, [[-4, -9], [4, -9]]);
  }
  if (w.hat) {
    const col = OUTFITS[w.hat].color;
    if (w.hat === 'cap') shape(c, col, [[-30, -28], [-22, -50], [14, -52], [26, -34], [48, -30], [46, -24]]);
    else if (w.hat === 'wizard') shape(c, col, [[-40, -28], [-20, -36], [6, -86], [20, -36], [40, -28]]);
    else shape(c, col, [[-28, -26], [-32, -58], [-15, -44], [0, -66], [15, -44], [32, -58], [28, -26]]);
  }
  if (w.bow) {
    const col = OUTFITS[w.bow].color;
    for (const d of [-1, 1]) shape(c, col, [[0, 40], [d * 24, 28], [d * 24, 52]]);
    shape(c, col, [[-6, 34], [6, 34], [6, 46], [-6, 46]]);
  }
  c.restore();
};
drawRunner = function (c, name, x, y, t, air, sliding) {
  const s = air ? 0.7 : Math.sin(t * 14), w = worn[name];
  const shirt = name === 'chu' ? '#4263eb' : w?.shirt ? OUTFITS[w.shirt].color : '#ff6b6b';
  c.lineCap = c.lineJoin = 'round';
  const line = (color, width, p) => {
    c.beginPath(); c.moveTo(x + p[0], y + p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(x + p[i], y + p[i + 1]);
    c.strokeStyle = INK; c.lineWidth = width + 6; c.stroke();
    c.strokeStyle = color; c.lineWidth = width; c.stroke();
  };
  const shoe = (dx, dy) => line('#ffd43b', 10, [dx - 3, dy, dx + 7, dy]);
  if (sliding) {
    line('#1971c2', 13, [2, -13, 30, -8]); shoe(32, -7); line(shirt, 22, [-22, -18, 2, -14]);
    drawHead(c, name, x - 16, y - 36, 50);
    return;
  }
  for (const d of [1, -1]) {
    const fx2 = d * s * 22 - 6, fy = air ? -12 : -6;
    line(d > 0 ? '#228be6' : '#1864ab', 11, [0, -34, d * s * 15, -19, fx2, fy]); shoe(fx2, fy);
  }
  line('#ffd8a8', 8, [2, -54, -s * 14, -42, -s * 22 + 5, -48]);
  line(shirt, 24, [3, -56, 0, -36]);
  line('#ffd8a8', 8, [2, -54, s * 14, -42, s * 22 + 5, -48]);
  drawHead(c, name, x + 4, y - 88 + (air ? 0 : Math.abs(s) * 4), 68);
};

// --- Màn hình tủ đồ ---
document.head.insertAdjacentHTML('beforeend', `<style>
.row{display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;text-align:left;border-bottom:2px dashed #ffd8a8;padding-bottom:8px;line-height:1.2}
.panel .row .btn,.panel .tabs .btn{width:auto;min-width:96px;font-size:15px}
.tabs{display:flex;gap:12px}.panel .tabs .on{background:#ffd43b}
</style>`);
document.body.insertAdjacentHTML('beforeend', `<div id="shop" class="screen" hidden><div class="panel">
  <h1>Tủ đồ</h1><p id="money"></p>
  <div class="tabs"><button class="btn" data-pet="cam">Cam</button><button class="btn" data-pet="quyt">Quýt</button></div>
  <canvas id="model" width="160" height="170"></canvas><p id="bonus"></p>
  <div id="rows" style="width:100%;display:grid;gap:10px"></div>
  <button class="btn" id="shopBack">Về menu</button>
</div></div>`);

function renderShop() {
  $('#money').textContent = 'Bạn có ' + wallet + ' xu';
  document.querySelectorAll('[data-pet]').forEach(b => b.classList.toggle('on', b.dataset.pet === dressing));
  const c = $('#model').getContext('2d');
  c.clearRect(0, 0, 160, 170); drawRunner(c, dressing, 76, 162, 0.1, false, false);
  $('#bonus').textContent = `Mạng: ${3 + buff(dressing, 'hp')}. Điểm: +${buff(dressing, 'pts')}%. Xu: +${buff(dressing, 'gold')}%.`;
  const rows = $('#rows');
  rows.textContent = '';
  for (const [id, o] of Object.entries(OUTFITS)) {
    const has = owned.includes(id), on = worn[dressing][o.slot] === id;
    const effect = [o.hp && '+1 mạng', o.pts && `+${o.pts}% điểm`, o.gold && `+${o.gold}% xu`].filter(Boolean).join(', ');
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = `<span><b>${o.name}</b><br><small>${effect}</small></span>`;
    const b = document.createElement('button');
    b.className = 'btn';
    b.textContent = on ? 'Cởi ra' : has ? 'Mặc' : o.price + ' xu';
    b.disabled = !has && wallet < o.price;
    b.style.opacity = b.disabled ? 0.5 : 1;
    b.onclick = () => {
      if (!has) { wallet -= o.price; owned.push(id); }
      if (on) delete worn[dressing][o.slot]; else worn[dressing][o.slot] = id;
      try {
        localStorage.setItem('camquyt-coins', wallet);
        localStorage.setItem('camquyt-shop', JSON.stringify({ owned, worn }));
      } catch (e) {}
      $('#wallet').textContent = 'Xu đã gom: ' + wallet;
      renderShop(); drawPreviews();
    };
    row.append(b); rows.append(row);
  }
}
const openShop = document.createElement('button');
openShop.className = 'btn';
openShop.textContent = 'Tủ đồ';
openShop.onclick = () => { renderShop(); show('#shop'); };
document.querySelector('.grid').prepend(openShop);
document.querySelectorAll('[data-pet]').forEach(b => b.onclick = () => { dressing = b.dataset.pet; renderShop(); });
$('#shopBack').onclick = () => show('#home');
drawPreviews();
