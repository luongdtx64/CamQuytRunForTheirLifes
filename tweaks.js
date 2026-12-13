// ===== Mèo to hơn + rào chắn ngang đường. Nạp sau skills.js =====

// --- Cắt viền trong suốt quanh ảnh đầu để mặt hiện to và đều nhau ---
function trimHead(name) {
  const img = heads[name];
  if (!img.naturalWidth) return;
  try {
    const cv = document.createElement('canvas'), c = cv.getContext('2d');
    const W0 = cv.width = img.naturalWidth, H0 = cv.height = img.naturalHeight;
    c.drawImage(img, 0, 0);
    const d = c.getImageData(0, 0, W0, H0).data;
    let x1 = W0, y1 = H0, x2 = 0, y2 = 0;
    for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++)
      if (d[(y * W0 + x) * 4 + 3] > 100) { x1 = Math.min(x1, x); x2 = Math.max(x2, x); y1 = Math.min(y1, y); y2 = Math.max(y2, y); }
    if (x2 <= x1 || (x2 - x1 > W0 * 0.95 && y2 - y1 > H0 * 0.95)) return;
    const out = document.createElement('canvas');
    out.width = x2 - x1 + 1; out.height = y2 - y1 + 1;
    out.getContext('2d').drawImage(cv, x1, y1, out.width, out.height, 0, 0, out.width, out.height);
    const small = new Image();
    small.onload = () => { heads[name] = small; drawPreviews(); drawHero(); };
    small.src = out.toDataURL();
  } catch (e) {} // mở bằng file:// thì trình duyệt không cho đọc ảnh, giữ nguyên
}
for (const name of ['cam', 'quyt', 'cam-khoc', 'quyt-khoc']) {
  if (heads[name].complete) trimHead(name);
  else heads[name].addEventListener?.('load', () => trimHead(name), { once: true });
}

// --- Hai mèo ở đầu menu to hơn ---
$('#hero').width = 340;
$('#hero').height = 210;
document.head.insertAdjacentHTML('beforeend', '<style>#hero{width:min(100%,340px);height:auto}</style>');
drawHero = function () {
  const c = $('#hero').getContext('2d');
  c.clearRect(0, 0, 340, 210);
  drawHead(c, 'cam', 86, 128, 145); drawHead(c, 'quyt', 254, 128, 145);
};
drawHero();

// --- Vật cản chắn cả 3 làn: không né ngang được ---
const GATE_EVERY = 4; // cứ 4 hàng thì có 1 rào
// thêm kiểu không liệt kê, để rào không bị chọn ngẫu nhiên vào từng làn
Object.defineProperty(TYPES, 'fence', { value: 'low' }); // phải nhảy
Object.defineProperty(TYPES, 'rope', { value: 'fly' });  // phải trượt
let rows = 0;
const tReset = reset;
reset = function () { tReset(); rows = 0; };
const tSpawn = spawn;
spawn = function () {
  if (++rows % GATE_EVERY) return tSpawn();
  things.push({ type: Math.random() < 0.5 ? 'fence' : 'rope', z: FAR, get lane() { return px; } });
  gap = speed * 1.25;
};
const tThing = drawThing;
drawThing = function (t) {
  if (t.type !== 'fence' && t.type !== 'rope') return tThing(t);
  const p = F / (F + t.z), y = sy(p), half = laneW() * 1.6, low = t.type === 'fence';
  ctx.save(); ctx.translate(W / 2, y); ctx.scale(p, p);
  const top = low ? -58 : -150;
  for (const x of [-half, half - 14]) box(x, top, 14, -top, '#868e96', 4);
  if (low) {
    box(-half, -48, half * 2, 26, '#ffd43b', 6);
    for (let x = -half + 20; x < half - 30; x += 46) box(x, -46, 20, 22, '#e03131', 2);
  } else {
    box(-half, -126, half * 2, 8, '#8a5a2b', 3); // dây phơi, quần áo rủ xuống
    for (let x = -half + 22, i = 0; x < half - 50; x += 58, i++)
      box(x, -120, 46, 64, ['#4dabf7', '#ff8787', '#69db7c', '#da77f2'][i % 4], 8);
  }
  const by = low ? -100 : -182;
  box(-70, by, 140, 36, '#ffffff', 18);
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '800 22px "Baloo 2", system-ui';
  ctx.fillText(low ? '▲ NHẢY' : '▼ TRƯỢT', 0, by + 19);
  ctx.restore();
};
