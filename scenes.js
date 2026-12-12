// ===== Đổi cảnh theo điểm, vật to hơn, nhạc EDM. Nạp sau ui.js =====
const SCENE_EVERY = 400; // cứ bao nhiêu điểm thì đổi cảnh
const BIG = 1.2;         // độ phóng to vật phẩm, chướng ngại vật

const rect = (x, y, w, h2, color) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h2); };
const label = (text, x, y, color = '#fff', size = 18) => {
  ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `800 ${size}px "Baloo 2", system-ui`; ctx.fillText(text, x, y);
};
const each = f => { for (let x = W / 2 - 480 * 3; x < W + 480; x += 480) f(x); }; // lặp đồ đạc theo bề ngang
const stall = (x, name, color, items) => { // quầy hàng có mái che
  rect(x - 76, 70, 5, 100, INK); rect(x + 71, 70, 5, 100, INK);
  for (let i = 0; i < 8; i++) box(x - 80 + i * 20, 52, 20, 24, i % 2 ? '#ffffff' : color, 6);
  items(x);
  box(x - 80, 132, 160, 38, color, 6); label(name, x, 151);
};

const SCENES = [
  { name: 'Phòng khách', wall: '#ffd8a8', floor: '#c68642', stripe: '#b5752f', road: '#e8590c',
    back() {
      each(x => {
        box(x - 228, 34, 62, 46, '#a5d8ff'); rect(x - 199, 34, 4, 46, INK);
        // sofa
        box(x - 224, 102, 130, 50, '#4263eb', 16); box(x - 216, 132, 56, 24, '#748ffc', 8); box(x - 158, 132, 56, 24, '#748ffc', 8);
        box(x - 238, 122, 24, 46, '#364fc7', 10); box(x - 104, 122, 24, 46, '#364fc7', 10);
        // tivi trên kệ
        box(x - 62, 56, 124, 76, '#212529', 8); box(x - 54, 64, 108, 60, '#74c0fc', 4);
        oval(x - 20, 108, 34, 12, '#51cf66'); oval(x + 28, 84, 11, 11, '#ffd43b');
        rect(x - 6, 132, 12, 10, INK); box(x - 70, 142, 140, 28, '#a0622d');
        // bàn có lọ hoa
        box(x + 96, 126, 112, 12, '#a0622d'); box(x + 106, 138, 10, 32, '#8a5a2b', 2); box(x + 188, 138, 10, 32, '#8a5a2b', 2);
        box(x + 142, 102, 20, 24, '#e64980'); oval(x + 144, 92, 9, 9, '#ffd43b'); oval(x + 161, 90, 9, 9, '#ff6b6b');
      });
    },
    side() { box(-24, -46, 48, 46, '#e8590c'); oval(-18, -68, 20, 30, '#37b24d'); oval(18, -70, 20, 32, '#2f9e44'); oval(0, -90, 20, 36, '#51cf66'); } },
  { name: 'Nhà bếp', wall: '#c5f6fa', floor: '#f1f3f5', stripe: '#ced4da', road: '#20c997',
    back() {
      for (let x = 0; x < W; x += 32) rect(x, 0, 2, HORIZON, '#99e9f2');
      each(x => {
        // lò nướng
        box(x - 218, 92, 116, 78, '#ced4da', 8); box(x - 206, 116, 92, 42, '#495057');
        oval(x - 160, 143, 28, 10, '#f59f00'); rect(x - 196, 122, 72, 4, '#ffffff');
        for (const d of [-190, -160, -130]) oval(x + d, 104, 6, 6, '#e03131');
        // bếp ga và nồi
        box(x - 68, 130, 136, 40, '#adb5bd'); box(x - 60, 122, 120, 10, '#212529', 3);
        for (const d of [-32, 32]) for (const f of [-10, 0, 10]) oval(x + d + f, 117, 4, 8, '#339af0');
        box(x - 56, 82, 48, 32, '#e03131', 8); box(x - 60, 76, 56, 9, '#c92a2a', 4);
        box(x + 10, 102, 46, 12, '#343a40'); rect(x + 54, 105, 22, 6, INK);
        // kệ bát đĩa
        rect(x + 96, 92, 130, 7, '#8a5a2b'); rect(x + 96, 148, 130, 7, '#8a5a2b');
        for (let i = 0; i < 4; i++) { oval(x + 112 + i * 30, 72, 14, 19, '#ffffff'); oval(x + 112 + i * 30, 72, 7, 10, '#a5d8ff'); }
        for (let i = 0; i < 3; i++) box(x + 108 + i * 40, 126, 30, 22, ['#ffd43b', '#ff8787', '#69db7c'][i], 10);
      });
    },
    side() { box(-42, -74, 84, 74, '#ffa94d'); box(-48, -86, 96, 14, '#868e96'); oval(-14, -98, 20, 13, '#e03131'); box(12, -112, 18, 26, '#74c0fc'); } },
  { name: 'Siêu thị', wall: '#e5dbff', floor: '#dee2e6', stripe: '#c9ced3', road: '#7048e8',
    back() {
      each(x => {
        stall(x - 130, 'PATE', '#f03e3e', c => { for (const [dx, y] of [[-48, 116], [-16, 116], [16, 116], [48, 116], [-32, 92], [0, 92], [32, 92]]) icon('pate', c + dx, y, 32); });
        stall(x + 130, 'SÚP THƯỞNG', '#f76707', c => {
          for (let i = 0; i < 7; i++) {
            const tx = c - 62 + i * 19;
            box(tx, 84, 13, 46, ['#ffd43b', '#ff8787', '#69db7c', '#74c0fc'][i % 4], 4); oval(tx + 6, 106, 4, 4, '#ffffff');
          }
        });
      });
      box(W / 2 - 46, 8, 92, 30, '#5f3dc4', 8); label('SIÊU THỊ', W / 2, 24);
    },
    side() { box(-46, -150, 92, 150, '#f8f9fa'); for (const y of [-108, -62, -14]) { rect(-46, y, 92, 6, '#495057'); for (const x of [-26, 2, 30]) icon('pate', x, y - 14, 30); } } }
];

draw = function () {
  const n = Math.floor((playing ? score : 0) / SCENE_EVERY), S = SCENES[n % SCENES.length];
  rect(0, -H, W, H + HORIZON, S.wall);
  S.back();
  rect(0, HORIZON, W, H * 2, S.floor);
  for (let z = FAR - (time * 500) % 300; z > -250; z -= 300) quad(-9, 9, z, z + 150, S.stripe);
  quad(-1.66, 1.66, -220, 20000, INK);
  quad(-1.62, 1.62, -220, 20000, '#ffffff');
  quad(-1.52, 1.52, -220, 20000, S.road);
  for (const l of [-0.5, 0.5])
    for (let z = FAR - (time * 500) % 200; z > -200; z -= 200) quad(l - 0.025, l + 0.025, z, z + 90, '#ffffff');
  for (let z = -100 + 500 * 5 - (time * 500) % 500; z > -100; z -= 500) for (const side of [-2.15, 2.15]) {
    const p = F / (F + z);
    ctx.save(); ctx.translate(sx(side, p), sy(p)); ctx.scale(p, p); S.side(); ctx.restore();
  }

  const list = [...things].sort((a, b) => b.z - a.z);
  list.filter(t => t.z >= 0).forEach(drawThing);
  if (fx.med > 0) oval(sx(px, 1), 445 - h, 68, 68, '#ffe06699');
  oval(sx(px, 1), 502, 30, 8, '#0004');
  crying = hurt > 0;
  runner(cat, px, 500 - h, 1, h > 0, slide > 0 && h === 0);
  crying = false;
  list.filter(t => t.z < 0).forEach(drawThing);
  if (ownerY < 800) runner('chu', px * 0.8, ownerY, 1.15, false, false);
  if (hurt > 1) rect(0, -H, W, H * 3, '#e0313144');

  box(10, 18, 118, 44, '#fff4e6', 22);
  for (let i = 0; i < 3; i++) { ctx.globalAlpha = i < hp ? 1 : 0.2; icon('heart', 36 + i * 33, 40, 28); }
  ctx.globalAlpha = 1;
  box(W - 128, 18, 118, 70, '#fff4e6', 18);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'right'; ctx.font = '800 24px "Baloo 2", system-ui';
  ctx.fillStyle = INK; ctx.fillText(Math.floor(score), W - 24, 40);
  ctx.fillStyle = '#e67700'; ctx.fillText('Xu ' + coins, W - 24, 70);
  ctx.textAlign = 'left'; ctx.fillStyle = INK; ctx.font = '800 18px "Baloo 2", system-ui';
  Object.keys(fx).filter(k => fx[k] > 0).forEach((k, i) => ctx.fillText(LABEL[k] + ' ' + Math.ceil(fx[k]) + 's', 18, 80 + i * 24));
  if (playing && n > 0 && score % SCENE_EVERY < 25) { // báo tên cảnh mới
    box(W / 2 - 100, 196, 200, 44, '#fff4e6', 22);
    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.font = '800 22px "Baloo 2", system-ui';
    ctx.fillText(S.name, W / 2, 219);
  }
};

// Phóng to 20%, không còn vòng nền phía sau
drawThing = function (t) {
  const p = F / (F + t.z), x = sx(t.lane, p), y = sy(p);
  const im = icons[t.type], photo = im && ready(im) && String(im.src).includes('/img/');
  ctx.save(); ctx.translate(x, y); ctx.scale(BIG, BIG);
  if (SHAPES[t.type] && !photo) { ctx.scale(p, p); SHAPES[t.type](); }
  else { ctx.translate(-x, -y); baseThing(t); }
  ctx.restore();
};

// ===== Nhạc EDM tự tạo, 128 BPM =====
let bus, noise;
function tone(t, from, to, len, type, vol) {
  const o = audio.createOscillator(), g = audio.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(g).connect(bus); o.start(t); o.stop(t + len);
}
function hat(t, len, vol) {
  const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
  s.buffer = noise; f.type = 'highpass'; f.frequency.value = 6000;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
  s.connect(f).connect(g).connect(bus); s.start(t); s.stop(t + len);
}
music = function (mode) {
  clearInterval(timer);
  if (bus) { bus.disconnect(); bus = null; }
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC || muted || !mode) return;
  audio = audio || new AC();
  audio.resume();
  if (!noise) {
    noise = audio.createBuffer(1, audio.sampleRate / 4, audio.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  bus = audio.createGain(); bus.gain.value = mode === 'play' ? 0.5 : 0.25; bus.connect(audio.destination);
  const step = 60 / 128 / 4, roots = [55, 43.65, 65.41, 49]; // La, Fa, Đô, Son
  const lead = [4, 0, 4, 6, 0, 4, 8, 6];
  let i = 0, next = audio.currentTime + 0.05;
  timer = setInterval(() => {
    while (next < audio.currentTime + 0.15) {
      const beat = i % 4, root = roots[Math.floor(i / 16) % 4];
      if (mode === 'play') {
        if (beat === 0) tone(next, 150, 40, 0.18, 'sine', 0.9);           // trống kick
        if (beat === 2) { hat(next, 0.09, 0.25); tone(next, root * 2, root * 2, 0.18, 'sawtooth', 0.18); } // hi-hat + bass
        if (i % 8 === 4) hat(next, 0.16, 0.4);                            // clap
        if (i % 2 === 0 && lead[(i / 2) % 8]) tone(next, root * lead[(i / 2) % 8] * 2, root * lead[(i / 2) % 8] * 2, 0.16, 'square', 0.07);
      } else if (i % 8 === 0) tone(next, root * 4, root * 4, step * 7, 'triangle', 0.3);
      next += step; i++;
    }
  }, 25);
};