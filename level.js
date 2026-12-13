// ===== Khó dần theo điểm, xu 2 làn, trang trí hai bên đường. Nạp cuối cùng =====
const STEP = 500;        // cứ 500 điểm tăng 1 cấp
const MAX_LEVEL = 6;
const COIN_DOUBLE = 0.4; // tỉ lệ xu ra ở 2 làn cùng lúc
const level = () => Math.min(MAX_LEVEL, Math.floor(score / STEP));
let rowNo = 0, lastLevel = 0;

const lReset = reset;
reset = function () { lReset(); rowNo = lastLevel = 0; };
const lUpdate = update;
update = function (dt) {
  speed = Math.max(speed, 500 + level() * 85); // lên cấp là chạy nhanh hơn
  lUpdate(dt);
  if (playing && level() > lastLevel) { lastLevel = level(); toast('Cấp ' + (lastLevel + 1) + ': nhanh hơn!'); }
};

spawn = function () {
  const lv = level(), every = Math.max(3, 5 - Math.floor(lv / 2)); // rào dày dần
  if (++rowNo % every === 0) {
    things.push({ type: Math.random() < 0.5 ? 'fence' : 'rope', z: FAR, get lane() { return px; } });
    gap = speed * Math.max(0.95, 1.25 - lv * 0.05);
    return;
  }
  gap = speed * (1.1 - lv * 0.065 + Math.random() * 0.3); // hàng sát nhau dần
  const lanes = [-1, 0, 1].sort(() => Math.random() - 0.5);
  const count = Math.random() < 0.2 + lv * 0.12 ? 2 : 1; // hay chặn 2 làn hơn
  for (let i = 0; i < count; i++) things.push({ type: pick(Object.keys(TYPES)), lane: lanes[i], z: FAR });
  const mid = FAR + gap * 0.3, roll = Math.random();
  if (roll < ITEM_RATE) {
    let type = pick(['fish', 'pate', 'soup', 'med', 'magnet', 'clock']);
    if (type === 'pate' && hp >= maxHp()) type = 'fish';
    things.push({ type, lane: lanes[2], z: mid });
  } else if (roll >= 0.25) {
    const coinLanes = Math.random() < COIN_DOUBLE ? [lanes[2], lanes[1]] : [lanes[2]];
    for (const l of coinLanes) for (let i = 0; i < 5; i++) things.push({ type: 'coin', lane: l, z: mid + i * 70 });
  }
};

// --- Đồ trang trí, gốc toạ độ ở chân vật ---
const plant = () => { box(-22, -40, 44, 40, '#e8590c'); oval(-18, -62, 19, 28, '#37b24d'); oval(18, -64, 19, 30, '#2f9e44'); oval(0, -86, 19, 36, '#51cf66'); };
const PROPS = [
  [ // phòng khách
    plant,
    () => { box(-4, -130, 8, 130, '#495057', 2); oval(0, -4, 24, 7, '#343a40'); box(-28, -164, 56, 40, '#ffe066', 16); },
    () => { box(-40, -150, 80, 150, '#a0622d'); for (const y of [-110, -68, -26]) { rect(-34, y, 68, 5, INK); for (let i = 0; i < 6; i++) rect(-30 + i * 10, y - 26 - (i % 2) * 6, 8, 26 + (i % 2) * 6, ['#e03131', '#1c7ed6', '#f59f00'][i % 3]); } },
    () => { box(-38, -84, 76, 60, '#9c36b5', 18); box(-46, -52, 22, 52, '#862e9c', 9); box(24, -52, 22, 52, '#862e9c', 9); box(-28, -38, 56, 24, '#be4bdb', 8); },
    () => { box(-8, -120, 16, 120, '#d9a066', 4); box(-40, -10, 80, 10, '#8a5a2b'); box(-34, -76, 52, 12, '#ff8787'); box(-22, -128, 56, 12, '#ff8787'); oval(8, -140, 17, 12, '#ffa94d'); }
  ],
  [ // nhà bếp
    () => { box(-36, -160, 72, 160, '#e9ecef', 12); rect(-36, -104, 72, 4, INK); box(20, -140, 6, 24, '#868e96', 2); box(20, -90, 6, 34, '#868e96', 2); oval(-12, -134, 8, 8, '#ff6b6b'); },
    () => { box(-44, -68, 88, 68, '#ffa94d'); box(-50, -80, 100, 14, '#868e96'); box(-30, -112, 40, 32, '#e03131', 8); box(18, -102, 18, 22, '#74c0fc'); },
    () => { box(-40, -66, 80, 10, '#a0622d'); for (const x of [-32, 24]) box(x, -56, 8, 56, '#8a5a2b', 2); oval(0, -74, 30, 9, '#ced4da'); for (const [x, c] of [[-12, '#e03131'], [4, '#ffd43b'], [16, '#40c057']]) oval(x, -84, 10, 10, c); },
    () => { box(-24, -70, 48, 70, '#40c057', 8); box(-30, -82, 60, 14, '#2f9e44', 6); oval(0, -36, 11, 11, '#ffffff'); }
  ],
  [ // siêu thị
    () => { box(-46, -150, 92, 150, '#f8f9fa'); for (const y of [-106, -60, -14]) { rect(-46, y, 92, 6, '#495057'); for (const x of [-27, 0, 27]) icon('pate', x, y - 14, 28); } },
    () => { box(-40, -72, 74, 44, '#adb5bd', 8); for (let x = -28; x < 30; x += 14) rect(x, -68, 3, 36, INK); rect(30, -86, 16, 6, INK); box(-30, -92, 24, 22, '#ff6b6b'); box(-2, -98, 26, 28, '#ffd43b'); for (const x of [-26, 20]) oval(x, -10, 10, 10, '#343a40'); },
    () => { for (const [x, y, w] of [[-42, -44, 44], [2, -44, 40], [-20, -86, 44]]) { box(x, y, w, 42, '#d9a066', 4); rect(x + w / 2 - 4, y, 8, 42, '#f8d7a8'); } },
    () => { box(-4, -100, 8, 100, '#495057', 2); box(-40, -156, 80, 58, '#f03e3e', 12); label('SALE', 0, -138, '#fff', 22); label('-50%', 0, -114, '#ffd43b', 20); }
  ]
];
SCENES.forEach(s => s.side = () => {}); // bỏ đồ trang trí cũ, vẽ lại bên dưới

function decorate() {
  const n = Math.floor((playing ? score : 0) / SCENE_EVERY) % SCENES.length, set = PROPS[n];
  const GAP = 300, dist = time * 500;
  for (let k = 8; k >= 0; k--) { // xa vẽ trước, gần vẽ sau
    const z = k * GAP - dist % GAP, p = F / (F + z), id = Math.floor(dist / GAP) + k;
    for (const side of [-3.1, 3.1, -2.1, 2.1]) {
      const variant = id + (side > 0 ? 2 : 0) + (Math.abs(side) > 2.5 ? 1 : 0);
      ctx.save(); ctx.translate(sx(side, p), sy(p)); ctx.scale(p, p); set[variant % set.length](); ctx.restore();
    }
  }
}
const lQuad = quad;
quad = function (l1, l2, z1, z2, color) {
  lQuad(l1, l2, z1, z2, color);
  if (l1 === -1.52) decorate(); // ngay sau khi vẽ mặt đường
};
