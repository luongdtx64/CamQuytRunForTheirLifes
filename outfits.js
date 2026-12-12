// ===== Trang phục vẽ đẹp hơn. Nạp sau shop.js =====
function paint(c, d, fill, line = 3) { // tô + viền một đường path
  c.beginPath(); d(c); c.fillStyle = fill; c.fill();
  if (line) { c.strokeStyle = INK; c.lineWidth = line; c.lineJoin = 'round'; c.stroke(); }
}
const shade = (c, y1, y2, light, mid, dark) => {
  const g = c.createLinearGradient(-30, y1, 30, y2);
  g.addColorStop(0, light); g.addColorStop(0.45, mid); g.addColorStop(1, dark); return g;
};
const dot = (c, x, y, r, fill, line = 0) => paint(c, p => p.arc(x, y, r, 0, 7), fill, line);
const glare = (c, x, y, rx, ry) => paint(c, p => p.ellipse(x, y, rx, ry, -0.6, 0, 7), '#ffffffaa', 0);

const ART = {
  cap(c) {
    paint(c, p => { p.moveTo(10, -34); p.quadraticCurveTo(48, -40, 54, -26); p.quadraticCurveTo(34, -22, 12, -26); }, '#1864ab');
    paint(c, p => { p.moveTo(-32, -27); p.bezierCurveTo(-32, -62, 28, -64, 30, -29); p.quadraticCurveTo(0, -38, -32, -27); }, shade(c, -60, -28, '#74c0fc', '#228be6', '#1864ab'));
    dot(c, -1, -54, 4, '#ffd43b', 2); glare(c, -16, -44, 9, 4);
  },
  wizard(c) {
    paint(c, p => p.ellipse(0, -32, 46, 10, 0, 0, 7), '#5f3dc4');
    paint(c, p => { p.moveTo(-28, -33); p.quadraticCurveTo(-8, -58, -2, -84); p.quadraticCurveTo(12, -96, 30, -76); p.quadraticCurveTo(12, -82, 12, -72); p.quadraticCurveTo(18, -50, 28, -33); p.quadraticCurveTo(0, -25, -28, -33); }, shade(c, -90, -30, '#b197fc', '#7048e8', '#3b2a8c'));
    paint(c, p => { p.moveTo(-24, -38); p.quadraticCurveTo(0, -30, 24, -38); p.lineTo(27, -33); p.quadraticCurveTo(0, -24, -27, -33); }, '#ffd43b', 2);
    for (const [x, y, r] of [[-6, -52, 4], [9, -62, 3], [0, -72, 2.5]]) dot(c, x, y, r, '#fff3bf');
  },
  crown(c) {
    const gold = shade(c, -66, -24, '#fff3bf', '#fcc419', '#e67700');
    paint(c, p => { p.moveTo(-30, -26); p.lineTo(-35, -58); p.lineTo(-16, -44); p.lineTo(0, -68); p.lineTo(16, -44); p.lineTo(35, -58); p.lineTo(30, -26); p.quadraticCurveTo(0, -36, -30, -26); }, gold);
    for (const [x, y] of [[-35, -60], [0, -70], [35, -60]]) dot(c, x, y, 5, gold, 2);
    dot(c, 0, -40, 6, '#e03131', 2); dot(c, -18, -35, 4, '#1c7ed6', 2); dot(c, 18, -35, 4, '#2f9e44', 2);
    glare(c, -20, -44, 3, 8);
  },
  round(c) {
    for (const x of [-17, 17]) { dot(c, x, -4, 14, '#a5d8ff66', 6); c.strokeStyle = '#fcc419'; c.lineWidth = 3; c.stroke(); glare(c, x - 5, -10, 5, 2.5); }
    paint(c, p => { p.moveTo(-4, -7); p.quadraticCurveTo(0, -12, 4, -7); }, '#0000', 3);
  },
  cool(c) {
    for (const d of [-1, 1]) {
      paint(c, p => { p.moveTo(d * 3, -13); p.lineTo(d * 33, -14); p.bezierCurveTo(d * 33, 12, d * 8, 12, d * 3, -13); }, shade(c, -14, 8, '#868e96', '#212529', '#000000'));
      glare(c, d * 18 - 5, -7, 7, 2.5);
    }
    paint(c, p => p.rect(-5, -13, 10, 4), INK, 0);
  }
};
for (const [id, mid, light, dark] of [['bowR', '#f03e3e', '#ffa8a8', '#a51111'], ['bowG', '#fcc419', '#fff3bf', '#e67700']]) {
  ART[id] = c => {
    for (const d of [-1, 1]) {
      paint(c, p => { p.moveTo(d * 3, 40); p.quadraticCurveTo(d * 4, 58, d * 16, 60); p.lineTo(d * 11, 52); }, dark, 2);
      paint(c, p => { p.moveTo(0, 40); p.bezierCurveTo(d * 14, 20, d * 36, 24, d * 30, 40); p.bezierCurveTo(d * 36, 56, d * 14, 58, 0, 40); }, shade(c, 26, 56, light, mid, dark));
      paint(c, p => { p.moveTo(d * 7, 40); p.quadraticCurveTo(d * 16, 36, d * 23, 33); }, '#0000', 1.5);
    }
    paint(c, p => p.roundRect(-7, 33, 14, 15, 6), shade(c, 33, 48, light, mid, dark), 2.5);
  };
}

drawHead = function (c, name, x, y, size) {
  oldHead(c, name, x, y, size); // mặt mèo (kể cả mặt khóc)
  const w = worn[name];
  if (!w) return;
  c.save(); c.translate(x, y); c.scale(size / 100, size / 100);
  for (const slot of ['bow', 'glass', 'hat']) if (w[slot]) ART[w[slot]](c);
  c.restore();
};

// Hoạ tiết áo
const baseRunner = drawRunner;
drawRunner = function (c, name, x, y, t, air, sliding) {
  baseRunner(c, name, x, y, t, air, sliding);
  const id = worn[name]?.shirt;
  if (!id || sliding) return;
  c.save(); c.translate(x + 1, y - 44);
  if (id === 'armor') {
    paint(c, p => { p.moveTo(-11, -13); p.lineTo(13, -13); p.lineTo(10, 6); p.lineTo(0, 13); p.lineTo(-10, 6); }, shade(c, -13, 13, '#fff3bf', '#fcc419', '#e67700'), 2);
    dot(c, 0, -3, 4, '#e03131', 1.5);
  } else if (id === 'purple') {
    for (const dy of [-8, 0, 8]) paint(c, p => p.rect(-10, dy, 21, 3), '#eebefa', 0);
  } else {
    paint(c, p => { p.moveTo(-7, -14); p.lineTo(1, -6); p.lineTo(9, -14); }, '#ffffff', 2);
    for (const dy of [-1, 7]) dot(c, 1, dy, 2.5, '#ffffff', 1);
  }
  c.restore();
};

// Thu nhỏ hình xem trước để mũ không bị cắt
drawPreviews = function () {
  document.querySelectorAll('.cat').forEach(b => {
    const c = b.querySelector('canvas').getContext('2d');
    c.clearRect(0, 0, 120, 120);
    c.save(); c.translate(60, 118); c.scale(0.78, 0.78); drawRunner(c, b.dataset.cat, -2, 0, 0.1, false, false); c.restore();
    b.querySelector('small').textContent = 'Kỷ lục: ' + best[b.dataset.cat];
  });
};
drawHero = function () {
  const c = $('#hero').getContext('2d');
  c.clearRect(0, 0, 260, 120);
  drawHead(c, 'cam', 70, 76, 80); drawHead(c, 'quyt', 190, 76, 80);
};
const overBefore = gameOver;
gameOver = function (why) {
  overBefore(why);
  const c = $('#overCat').getContext('2d');
  c.clearRect(0, 0, 160, 150);
  crying = true; drawHead(c, cat, 80, 94, 96); crying = false;
};

// Hình từng món trong tủ đồ
const baseShop = renderShop;
renderShop = function () {
  baseShop();
  const ids = Object.keys(OUTFITS);
  document.querySelectorAll('#rows .row').forEach((row, i) => {
    const id = ids[i], o = OUTFITS[id];
    const icon2 = document.createElement('canvas');
    icon2.width = icon2.height = 112;
    icon2.style.cssText = 'width:56px;height:56px;flex:none;background:#fff;border:3px solid #2b1b17;border-radius:14px';
    const c = icon2.getContext('2d');
    c.translate(56, 56);
    if (o.slot === 'shirt') {
      paint(c, p => { [[-18, -34], [-42, -18], [-32, 2], [-22, -4], [-22, 34], [22, 34], [22, -4], [32, 2], [42, -18], [18, -34]].forEach(([x, y], n) => n ? p.lineTo(x, y) : p.moveTo(x, y)); p.quadraticCurveTo(0, -18, -18, -34); }, o.color, 4);
      glare(c, -10, -6, 5, 16);
    } else {
      c.translate(0, { hat: 58, glass: 4, bow: -50 }[o.slot] * 0.95);
      c.scale(0.95, 0.95); ART[id](c);
    }
    row.prepend(icon2);
    row.children[1].style.flex = '1';
  });
};
drawPreviews();
