// ===== Đồ hoạ nâng cấp, mặt khóc, đổi mặt người đuổi =====
heads['cam-khoc'] = load('cam-khoc.png');
heads['quyt-khoc'] = load('quyt-khoc.png');
try { const p = localStorage.getItem('camquyt-chu'); if (p) heads.chu = load(p); } catch (e) {}
let crying = false;

const baseHead = drawHead;
drawHead = function (c, name, x, y, size) {
  if (!crying || name === 'chu') return baseHead(c, name, x, y, size);
  const sad = heads[name + '-khoc'];
  if (ready(sad)) {
    const k = size / Math.max(sad.naturalWidth, sad.naturalHeight);
    c.drawImage(sad, x - sad.naturalWidth * k / 2, y - sad.naturalHeight * k / 2, sad.naturalWidth * k, sad.naturalHeight * k);
    return;
  }
  baseHead(c, name, x, y, size); // chưa có ảnh khóc: vẽ thêm nước mắt và miệng mếu
  c.save();
  c.fillStyle = '#339af0';
  for (const d of [-1, 1]) {
    c.beginPath(); c.ellipse(x + d * size * 0.17, y + size * 0.12 + Math.sin(performance.now() / 90) * 3, size * 0.06, size * 0.14, 0, 0, 7); c.fill();
  }
  c.strokeStyle = '#3b2416'; c.lineWidth = 3;
  c.beginPath(); c.arc(x, y + size * 0.3, size * 0.11, Math.PI, 0); c.stroke();
  c.restore();
};

// Thân người có áo, quần, giày
drawRunner = function (c, name, x, y, t, air, sliding) {
  const s = air ? 0.7 : Math.sin(t * 14), shirt = name === 'chu' ? '#495057' : '#e03131';
  c.lineCap = c.lineJoin = 'round';
  const line = (color, w, p) => {
    c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(x + p[0], y + p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(x + p[i], y + p[i + 1]);
    c.stroke();
  };
  const shoe = (dx, dy) => line('#f8f9fa', 9, [dx - 3, dy, dx + 6, dy]);
  if (sliding) {
    line('#1c3d5a', 13, [2, -12, 30, -6]); shoe(32, -5);
    line(shirt, 22, [-22, -16, 2, -12]);
    drawHead(c, name, x - 16, y - 34, 46);
    return;
  }
  for (const d of [1, -1]) {
    const fx2 = d * s * 22 - 6, fy = air ? -10 : -3;
    line(d > 0 ? '#1864ab' : '#1c3d5a', 12, [0, -34, d * s * 15, -18, fx2, fy]); shoe(fx2, fy);
  }
  line('#f1c27d', 8, [2, -54, -s * 14, -42, -s * 22 + 5, -48]);
  line(shirt, 24, [3, -56, 0, -36]);
  line('#f1c27d', 8, [2, -54, s * 14, -42, s * 22 + 5, -48]);
  drawHead(c, name, x + 4, y - 86 + (air ? 0 : Math.abs(s) * 3), 62);
};

// Vật cản vẽ khối, có bóng đổ. Ảnh trong img/ vẫn được ưu tiên
const grad = (x1, x2, a, b) => {
  const g = ctx.createLinearGradient(x1, 0, x2, 0);
  g.addColorStop(0, a); g.addColorStop(1, b); return g;
};
function oval(x, y, rx, ry, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); }
function box(x, y, w, h2, fill, r = 6) { ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h2, r); ctx.fill(); }
const SHAPES = {
  broom() {
    box(-5, -140, 10, 100, grad(-5, 5, '#d9a066', '#8a5a2b'), 4);
    box(-30, -46, 60, 12, '#c92a2a');
    for (let i = -30; i <= 30; i += 5) { ctx.strokeStyle = i % 2 ? '#e8b339' : '#b7791f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(i * 0.8, -36); ctx.lineTo(i * 1.2, 0); ctx.stroke(); }
  },
  toilet() {
    const w = grad(-34, 34, '#ffffff', '#adb5bd');
    box(-26, -78, 52, 38, w, 8); box(6, -72, 12, 5, '#868e96', 2);
    box(-18, -22, 36, 22, w, 6); oval(0, -32, 34, 17, w); oval(0, -36, 34, 11, '#dee2e6'); oval(0, -36, 22, 6, '#74c0fc');
  },
  robot() {
    oval(0, -10, 40, 15, '#212529'); box(-40, -26, 80, 16, '#343a40', 0);
    oval(0, -26, 40, 15, grad(-40, 40, '#868e96', '#343a40')); oval(0, -29, 13, 6, '#ced4da'); oval(0, -29, 4, 2, '#51cf66');
  },
  slipper() {
    ctx.translate(0, -85); ctx.rotate(Math.sin(time * 9) * 0.5);
    oval(0, 0, 42, 18, '#1864ab'); oval(0, -5, 42, 18, grad(-42, 42, '#74c0fc', '#1c7ed6'));
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-6, 6); ctx.lineTo(14, -12); ctx.lineTo(30, 4); ctx.stroke();
  }
};
const baseThing = drawThing;
drawThing = function (t) {
  const p = F / (F + t.z), x = sx(t.lane, p), y = sy(p);
  oval(x, y, 34 * p, 8 * p, '#0004');
  const im = icons[t.type], photo = im && ready(im) && String(im.src).includes('/img/');
  if (!SHAPES[t.type] || photo) {
    if (t.type !== 'coin') oval(x, y - 40 * p, 34 * p, 34 * p, '#fff9');
    return baseThing(t);
  }
  ctx.save(); ctx.translate(x, y); ctx.scale(p, p); SHAPES[t.type](); ctx.restore();
};

draw = function () {
  const sky = ctx.createLinearGradient(0, -100, 0, HORIZON);
  sky.addColorStop(0, '#2b6cb0'); sky.addColorStop(1, '#ffd8a8');
  ctx.fillStyle = sky; ctx.fillRect(0, -H, W, H * 3);
  oval(W * 0.78, 100, 30, 30, '#fff3bf');
  for (let i = 0; i < W / 50; i++) { // dãy nhà phía xa
    const bh = 30 + (i * 37) % 70;
    ctx.fillStyle = i % 2 ? '#495a80' : '#5c6e96'; ctx.fillRect(i * 50, HORIZON - bh, 46, bh);
    ctx.fillStyle = '#ffe066';
    for (let k = 10; k < bh - 8; k += 16) ctx.fillRect(i * 50 + 10, HORIZON - bh + k, 6, 7);
  }
  const grass = ctx.createLinearGradient(0, HORIZON, 0, H);
  grass.addColorStop(0, '#8fbc6b'); grass.addColorStop(1, '#2b8a3e');
  ctx.fillStyle = grass; ctx.fillRect(0, HORIZON, W, H * 2);
  quad(-1.75, 1.75, -220, 20000, '#ced4da');
  quad(-1.55, 1.55, -220, 20000, '#495057');
  for (const l of [-0.5, 0.5])
    for (let z = FAR - (time * 500) % 200; z > -200; z -= 200) quad(l - 0.025, l + 0.025, z, z + 90, '#f8f9fa');
  for (let z = FAR - (time * 500) % 400; z > -100; z -= 400) for (const side of [-2.1, 2.1]) { // cây ven đường
    const p = F / (F + z), x = sx(side, p), y = sy(p);
    ctx.fillStyle = '#6b4226'; ctx.fillRect(x - 6 * p, y - 80 * p, 12 * p, 80 * p);
    oval(x, y - 110 * p, 42 * p, 50 * p, '#2f9e44'); oval(x - 12 * p, y - 125 * p, 22 * p, 24 * p, '#51cf66');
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

  for (let i = 0; i < 3; i++) { ctx.globalAlpha = i < hp ? 1 : 0.2; icon('heart', 30 + i * 34, 40, 30); }
  ctx.globalAlpha = 1;
  box(W - 112, 22, 100, 66, '#0007', 14);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 24px system-ui'; ctx.textBaseline = 'middle';
  ctx.textAlign = 'right'; ctx.fillText(Math.floor(score), W - 22, 40);
  ctx.fillStyle = '#ffd43b'; ctx.fillText('Xu ' + coins, W - 22, 70);
  ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = 'bold 18px system-ui';
  Object.keys(fx).filter(k => fx[k] > 0).forEach((k, i) => ctx.fillText(LABEL[k] + ' ' + Math.ceil(fx[k]) + 's', 18, 74 + i * 24));
};

// Ảnh Cam Quýt đầu menu
function drawHero() {
  const c = $('#hero').getContext('2d');
  c.clearRect(0, 0, 260, 120);
  drawHead(c, 'cam', 70, 66, 108); drawHead(c, 'quyt', 190, 66, 108);
}
setInterval(() => { if (!playing) drawHero(); }, 500);

const baseOver = gameOver;
gameOver = function (why) {
  baseOver(why);
  const el = $('#sad'), c = el.getContext('2d');
  el.hidden = false; c.clearRect(0, 0, 120, 120);
  crying = true; drawHead(c, cat, 60, 66, 100); crying = false;
};
$('#go').addEventListener('click', () => $('#sad').hidden = true);
$('#about').onclick = () => show('#credit');

// Đổi mặt người đuổi bằng ảnh chọn từ máy
$('#photo').onchange = e => {
  const file = e.target.files[0];
  if (!file) return;
  const img = new Image();
  img.onload = () => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 200;
    const c = cv.getContext('2d'), side = Math.min(img.width, img.height);
    c.beginPath(); c.arc(100, 100, 100, 0, 7); c.clip();
    c.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 200, 200);
    const url = cv.toDataURL('image/png');
    heads.chu = load(url);
    try { localStorage.setItem('camquyt-chu', url); } catch (err) {}
    $('#photoNote').textContent = 'Đã đổi mặt người đuổi.';
    URL.revokeObjectURL(img.src);
  };
  img.src = URL.createObjectURL(file);
};
