// ===== Giao diện hoạt hình, menu mới, màn hình thua. Nạp sau gfx.js =====
document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="ui.css">');
const INK = '#2b1b17';

// --- Màn hình thua ---
document.body.insertAdjacentHTML('beforeend', `<div id="over" class="screen" hidden>
  <canvas id="overCat" width="160" height="150"></canvas>
  <h1 id="overTitle"></h1>
  <p id="overInfo"></p>
  <button class="btn primary" id="again">Chơi lại</button>
  <button class="btn" id="toHome">Ra menu</button>
</div>`);
const oldOver = gameOver;
gameOver = function (why) {
  const s = Math.floor(score), record = s > best[cat];
  oldOver(why);
  $('#overTitle').textContent = (cat === 'cam' ? 'Cam' : 'Quýt') + ' đã bị ' + (player || 'Khách') + ' tóm!';
  $('#overInfo').textContent = (record ? 'Kỷ lục mới: ' : 'Điểm: ') + s + '. Xu nhặt được: ' + coins + '.';
  const c = $('#overCat').getContext('2d');
  c.clearRect(0, 0, 160, 150);
  crying = true; drawHead(c, cat, 80, 84, 130); crying = false;
  show('#over');
};
$('#again').onclick = () => { diedAt = 0; start(cat); };
$('#toHome').onclick = () => show('#home');

// --- Gom nội dung mỗi màn hình vào một khung ---
document.querySelectorAll('.screen').forEach(screen => {
  const panel = document.createElement('div');
  panel.className = 'panel';
  panel.append(...screen.children);
  screen.append(panel);
});
const grid = document.createElement('div');
grid.className = 'grid';
grid.append($('#top'), $('label[for=photo]'), $('#about'), $('#install'));
$('#go').after(grid);
$('#go').classList.add('primary');

// --- Nét viền kiểu hoạt hình ---
const solid = f => typeof f !== 'string' || f.length === 7;
function ink(fill) {
  ctx.fillStyle = fill; ctx.fill();
  if (solid(fill)) { ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); }
}
oval = (x, y, rx, ry, fill) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ink(fill); };
box = (x, y, w, h2, fill, r = 6) => { ctx.beginPath(); ctx.roundRect(x, y, w, h2, r); ink(fill); };

drawRunner = function (c, name, x, y, t, air, sliding) {
  const s = air ? 0.7 : Math.sin(t * 14), shirt = name === 'chu' ? '#4263eb' : '#ff6b6b';
  c.lineCap = c.lineJoin = 'round';
  const line = (color, w, p) => {
    c.beginPath(); c.moveTo(x + p[0], y + p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(x + p[i], y + p[i + 1]);
    c.strokeStyle = INK; c.lineWidth = w + 6; c.stroke();
    c.strokeStyle = color; c.lineWidth = w; c.stroke();
  };
  const shoe = (dx, dy) => line('#ffd43b', 10, [dx - 3, dy, dx + 7, dy]);
  if (sliding) {
    line('#1971c2', 13, [2, -13, 30, -8]); shoe(32, -7);
    line(shirt, 22, [-22, -18, 2, -14]);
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

// --- Cảnh nền hoạt hình ---
draw = function () {
  ctx.fillStyle = '#74d0fc'; ctx.fillRect(0, -H, W, H * 3);
  oval(W * 0.8, 92, 34, 34, '#ffd43b');
  for (let i = 0; i < 4; i++) { // mây
    const x = W + 80 - ((time * 20 + i * 210) % (W + 160)), y = 50 + (i % 2) * 45;
    ctx.fillStyle = '#ffffff';
    for (const [dx, r] of [[-28, 18], [0, 27], [29, 19]]) { ctx.beginPath(); ctx.arc(x + dx, y - r / 3, r, 0, 7); ctx.fill(); }
  }
  for (let i = 0; i < W / 90; i++) oval(i * 90 + 30, HORIZON + 6, 80, 40 + (i % 3) * 14, '#8ce99a'); // đồi
  for (let i = 0; i < W / 74; i++) { // nhà
    const x = i * 74 + 8, t = HORIZON - 34 - (i * 17) % 24;
    box(x, t, 46, HORIZON - t, ['#ffc9c9', '#ffec99', '#d0bfff'][i % 3], 4);
    ctx.beginPath(); ctx.moveTo(x - 7, t); ctx.lineTo(x + 23, t - 26); ctx.lineTo(x + 53, t); ctx.closePath(); ink('#f76707');
    box(x + 16, t + 10, 14, 14, '#a5d8ff', 3);
  }
  ctx.fillStyle = '#69db7c'; ctx.fillRect(0, HORIZON, W, H * 2);
  for (let z = FAR - (time * 500) % 500; z > -250; z -= 500) quad(-9, 9, z, z + 250, '#5ccc70');
  quad(-1.75, 1.75, -220, 20000, INK);
  quad(-1.71, 1.71, -220, 20000, '#ffe8cc');
  quad(-1.55, 1.55, -220, 20000, '#868e96');
  for (const l of [-0.5, 0.5])
    for (let z = FAR - (time * 500) % 200; z > -200; z -= 200) quad(l - 0.03, l + 0.03, z, z + 90, '#ffffff');
  for (let z = FAR - (time * 500) % 400; z > -100; z -= 400) for (const side of [-2.15, 2.15]) {
    const p = F / (F + z), x = sx(side, p), y = sy(p);
    ctx.save(); ctx.translate(x, y); ctx.scale(p, p);
    box(-8, -70, 16, 70, '#a0622d', 4);
    oval(0, -112, 46, 50, '#37b24d'); oval(-14, -128, 14, 16, '#8ce99a80');
    ctx.restore();
  }

  const list = [...things].sort((a, b) => b.z - a.z);
  list.filter(t => t.z >= 0).forEach(drawThing);
  if (fx.med > 0) oval(sx(px, 1), 445 - h, 68, 68, '#ffe06699');
  oval(sx(px, 1), 502, 30, 8, '#0005');
  crying = hurt > 0;
  runner(cat, px, 500 - h, 1, h > 0, slide > 0 && h === 0);
  crying = false;
  list.filter(t => t.z < 0).forEach(drawThing);
  if (ownerY < 800) runner('chu', px * 0.8, ownerY, 1.15, false, false);
  if (hurt > 1) { ctx.fillStyle = '#e0313144'; ctx.fillRect(0, -H, W, H * 3); }

  box(10, 18, 118, 44, '#fff4e6', 22);
  for (let i = 0; i < 3; i++) { ctx.globalAlpha = i < hp ? 1 : 0.2; icon('heart', 36 + i * 33, 40, 28); }
  ctx.globalAlpha = 1;
  box(W - 128, 18, 118, 70, '#fff4e6', 18);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'right'; ctx.font = '800 24px "Baloo 2", system-ui';
  ctx.fillStyle = INK; ctx.fillText(Math.floor(score), W - 24, 40);
  ctx.fillStyle = '#e67700'; ctx.fillText('Xu ' + coins, W - 24, 70);
  ctx.textAlign = 'left'; ctx.fillStyle = INK; ctx.font = '800 18px "Baloo 2", system-ui';
  Object.keys(fx).filter(k => fx[k] > 0).forEach((k, i) => ctx.fillText(LABEL[k] + ' ' + Math.ceil(fx[k]) + 's', 18, 80 + i * 24));
};
