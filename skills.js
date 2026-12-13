// ===== Tuyệt kỹ của Cam, Quýt và hiệu ứng 3D. Nạp cuối cùng =====
const SKILL = { cam: { name: 'Mút chăn', time: 2.2, wait: 20 }, quyt: { name: 'Khiên sofa', time: 5, wait: 22 } };
let casting = 0, cooldown = 0, healed = false, boom = 0;

document.body.insertAdjacentHTML('beforeend', '<button id="skill" hidden></button>');
document.head.insertAdjacentHTML('beforeend', `<style>
#skill{position:fixed;right:14px;bottom:calc(10px + env(safe-area-inset-bottom));width:76px;height:76px;border-radius:50%;border:4px solid #2b1b17;background:radial-gradient(circle at 35% 30%,#fff3bf,#fcc419 55%,#e8590c);box-shadow:0 7px 0 #2b1b17;font:800 15px/1.15 "Baloo 2",system-ui;color:#2b1b17;cursor:pointer;touch-action:manipulation}
#skill:disabled{filter:grayscale(1);opacity:.75}#skill[hidden]{display:none}
</style>`);

function useSkill() {
  if (!active() || cooldown > 0 || (cat === 'cam' && hp >= maxHp())) return;
  casting = SKILL[cat].time; cooldown = SKILL[cat].wait; healed = false;
  if (cat === 'cam') { slide = h = vy = 0; }
}
$('#skill').onclick = e => { useSkill(); e.currentTarget.blur(); };
addEventListener('keydown', e => { if (e.code === 'KeyE') useSkill(); });

const sReset = reset;
reset = function () { sReset(); casting = cooldown = boom = 0; };
const sUpdate = update;
update = function (dt) {
  cooldown = Math.max(0, cooldown - dt); boom = Math.max(0, boom - dt);
  sUpdate(dt);
  if (casting > 0) {
    casting = Math.max(0, casting - dt);
    if (cat === 'cam' && !healed && casting < 0.3) { hp = Math.min(maxHp(), hp + 1); healed = true; }
  }
};
const sHit = hit;
hit = function () {
  if (casting > 0) { boom = 0.35; return; } // đang dùng chiêu thì không mất máu
  sHit();
};
const sJump = jump, sDuck = duck;
const busy = () => cat === 'cam' && casting > 0;
jump = () => { if (!busy()) sJump(); };
duck = () => { if (!busy()) sDuck(); };

// --- Animation ---
const soft = (x, y, r, inner, outer) => {
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, inner); g.addColorStop(1, outer); return g;
};
function blanketPose(x, y) {
  const t = performance.now() / 1000, suck = Math.sin(t * 11) * 3;
  box(x - 46, y - 52, 92, 52, soft(x, y - 26, 62, '#d0ebff', '#4c6ef5'), 26);
  drawHead(ctx, 'cam', x, y - 72 + suck, 72);
  ctx.beginPath(); ctx.moveTo(x - 4, y - 56 + suck); // góc chăn ngậm trong miệng
  ctx.quadraticCurveTo(x + 36, y - 66, x + 46, y - 24); ctx.quadraticCurveTo(x, y + 6, x - 44, y - 20);
  ctx.quadraticCurveTo(x - 24, y - 42, x - 4, y - 56 + suck);
  ctx.fillStyle = soft(x, y - 30, 56, '#e7f5ff', '#5c7cfa'); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const k = (t * 0.9 + i / 3) % 1;
    ctx.globalAlpha = 1 - k; icon('heart', x - 36 + i * 36, y - 90 - k * 60, 20 + k * 10); ctx.globalAlpha = 1;
  }
}
function sofa(x, y) {
  const grow = Math.min(1, (SKILL.quyt.time - casting) * 5), bump = 1 + boom * 0.6;
  if (casting < 1.2 && Math.floor(casting * 8) % 2) return; // nhấp nháy sắp hết
  ctx.save(); ctx.translate(x, y); ctx.scale(grow * bump, grow * bump);
  box(-68, -66, 136, 52, soft(0, -40, 90, '#ffa8a8', '#c92a2a'), 18);
  box(-60, -30, 120, 26, soft(0, -20, 75, '#ff8787', '#a61e4d'), 8);
  for (const d of [-78, 56]) box(d, -46, 22, 46, soft(d + 11, -28, 34, '#ff8787', '#a51111'), 10);
  for (const d of [-60, 50]) box(d, -2, 10, 8, '#8a5a2b', 2);
  ctx.strokeStyle = '#74c0fccc'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, -34, 94, 58, 0, 0, 7); ctx.stroke();
  ctx.restore();
}
const sRunner = runner;
runner = function (name, l, y, size, air, sliding) {
  if (name === cat && casting > 0) {
    if (cat === 'cam') return blanketPose(sx(l, 1), 500);
    sofa(sx(l, 1), y - 92);
  }
  sRunner(name, l, y, size, air, sliding);
};

// Nhân vật có vệt sáng tạo khối
const flatRunner = drawRunner;
drawRunner = function (c, ...args) {
  const real = c.stroke;
  c.stroke = function (...p) {
    real.apply(c, p);
    if (c.lineWidth < 8 || c.strokeStyle === INK) return;
    c.save(); c.translate(-2, -1); c.lineWidth *= 0.3; c.strokeStyle = '#ffffff66'; real.apply(c, p); c.restore();
  };
  flatRunner(c, ...args);
  c.stroke = real;
};

// Đường chạy có thành nổi, đổ sáng, sương xa
const flatQuad = quad;
quad = function (l1, l2, z1, z2, color) {
  flatQuad(l1, l2, z1, z2, color);
  if (l1 !== -1.52) return;
  const g = ctx.createLinearGradient(sx(l1, 1), 0, sx(l2, 1), 0);
  g.addColorStop(0, '#00000055'); g.addColorStop(0.25, '#ffffff11'); g.addColorStop(0.5, '#ffffff33'); g.addColorStop(0.75, '#ffffff11'); g.addColorStop(1, '#00000055');
  flatQuad(l1, l2, z1, z2, g);
  const near = F / (F + z1), far = F / (F + z2);
  for (const side of [-1.66, 1.66]) { // mặt đứng của lề đường
    ctx.beginPath(); ctx.moveTo(sx(side, near), sy(near)); ctx.lineTo(sx(side, far), sy(far));
    ctx.lineTo(sx(side, far), sy(far) - 22 * far); ctx.lineTo(sx(side, near), sy(near) - 22 * near);
    ctx.fillStyle = '#e9ecef'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  }
  const fog = ctx.createLinearGradient(0, HORIZON, 0, HORIZON + 80);
  fog.addColorStop(0, '#ffffffaa'); fog.addColorStop(1, '#ffffff00');
  ctx.fillStyle = fog; ctx.fillRect(0, HORIZON, W, 80);
};

// Xu dày, bóng đổ sát chân vật cản
const flatThing = drawThing;
drawThing = function (t) {
  const p = F / (F + t.z), x = sx(t.lane, p), y = sy(p);
  if (t.type === 'coin') {
    const rx = 19 * p * (0.3 + 0.7 * Math.abs(Math.cos(time * 5))), cy = y - 36 * p;
    oval(x + 5 * p, cy, rx, 20 * p, '#c2620a');
    oval(x, cy, rx, 20 * p, soft(x, cy, 22 * p + 1, '#fff3bf', '#f59f00'));
    return;
  }
  if (TYPES[t.type] && TYPES[t.type] !== 'fly') {
    ctx.fillStyle = '#00000040'; ctx.beginPath(); ctx.ellipse(x, y, 38 * p, 8 * p, 0, 0, 7); ctx.fill();
  }
  flatThing(t);
};

const sDraw = draw;
draw = function () {
  sDraw();
  const b = $('#skill'), s = SKILL[cat];
  b.hidden = !playing || paused;
  b.disabled = cooldown > 0 || (cat === 'cam' && hp >= maxHp());
  const text = cooldown > 0 ? Math.ceil(cooldown) + 's' : s.name;
  if (b.textContent !== text) b.textContent = text;
};

// Ảnh tải lỗi do mạng yếu thì thử lại
setTimeout(() => {
  for (const [name, img] of Object.entries(heads))
    if (img.complete && !img.naturalWidth && !img.src.startsWith('data:')) img.src = name + '.png?r=1';
}, 4000);

// --- Thông báo nằm phía trên, chữ to, không che đường chạy ---
document.body.insertAdjacentHTML('beforeend', '<div id="notes"><div id="toast" hidden></div><div id="effects"></div></div>');
document.head.insertAdjacentHTML('beforeend', `<style>
#notes{position:fixed;top:calc(62px + env(safe-area-inset-top));left:8px;right:8px;display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none;font:800 17px "Baloo 2",system-ui;color:#2b1b17}
#effects{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}
#notes span,#toast{background:#fff;border:3px solid #2b1b17;border-radius:99px;padding:2px 14px;white-space:nowrap}
#toast{background:#ffd43b;font-size:19px}#toast[hidden]{display:none}
</style>`);
let toastEnd = 0, lastScene = 0;
function toast(text) {
  $('#toast').textContent = text;
  toastEnd = performance.now() + 2200;
}
const skillBefore = useSkill;
useSkill = function () {
  const was = casting;
  skillBefore();
  if (casting > 0 && was === 0) toast(cat === 'cam' ? 'Cam mút chăn: +1 mạng' : 'Quýt dựng khiên sofa!');
};
let shown = '';
const noteDraw = draw;
draw = function () {
  noteDraw();
  const scene = playing ? Math.floor(score / SCENE_EVERY) : 0;
  if (scene !== lastScene) { lastScene = scene; if (scene) toast('Sang ' + SCENES[scene % SCENES.length].name); }
  $('#toast').hidden = !playing || paused || performance.now() > toastEnd;
  const list = playing && !paused ? Object.keys(fx).filter(k => fx[k] > 0).map(k => LABEL[k] + ' ' + Math.ceil(fx[k]) + 's') : [];
  if (casting > 0 && cat === 'quyt' && !paused && playing) list.push('Khiên ' + Math.ceil(casting) + 's');
  const html = list.map(t => '<span>' + t + '</span>').join('');
  if (html !== shown) $('#effects').innerHTML = shown = html;
};
