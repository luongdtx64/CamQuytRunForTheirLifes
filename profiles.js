// ===== Mỗi người chơi một hồ sơ riêng (điểm, xu, đồ). Nạp cuối cùng =====
const PKEY = 'camquyt-profiles';
let profiles = {}, active_ = null;
try { profiles = JSON.parse(localStorage.getItem(PKEY)) || {}; } catch (e) {}
const idOf = name => '@' + name.toLowerCase();

function saveProfile() {
  if (!active_) return;
  profiles[idOf(active_)] = { name: active_, best, coins: wallet, owned, worn };
  try { localStorage.setItem(PKEY, JSON.stringify(profiles)); } catch (e) {}
}
function activate(name) {
  name = name.trim() || 'Khách';
  saveProfile();
  // Người đầu tiên được giữ lại điểm, xu, đồ đã có từ trước
  const first = !Object.keys(profiles).length;
  const p = profiles[idOf(name)] || (first ? { best, coins: wallet, owned, worn } : { best: { cam: 0, quyt: 0 }, coins: 0, owned: [], worn: { cam: {}, quyt: {} } });
  best = p.best; wallet = p.coins; owned = p.owned; worn = p.worn;
  active_ = player = p.name || name;
  try { localStorage.setItem('camquyt-name', player); } catch (e) {}
  saveProfile();
  $('#name').value = player;
  $('#wallet').textContent = 'Xu của ' + player + ': ' + wallet;
  drawPreviews(); renderPlayers();
}
function renderPlayers() {
  const box_ = $('#players');
  box_.textContent = '';
  Object.values(profiles).forEach(p => {
    const b = document.createElement('button');
    b.className = 'chip' + (p.name === active_ ? ' on' : '');
    b.textContent = p.name;
    b.onclick = () => activate(p.name);
    box_.append(b);
  });
}
document.head.insertAdjacentHTML('beforeend', `<style>
#players{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
.chip{font:inherit;font-size:15px;padding:2px 12px;border:2px solid #2b1b17;border-radius:99px;background:#fff;cursor:pointer}
.chip.on{background:#ffd43b;font-weight:800}
</style>`);
$('#name').insertAdjacentHTML('afterend', '<div id="players"></div>');
$('#name').placeholder = 'Nhập tên mới hoặc chọn bên dưới';
$('#name').addEventListener('change', () => activate($('#name').value));
$('#go').addEventListener('click', () => activate($('#name').value));

const overSaved = gameOver;
gameOver = function (why) {
  overSaved(why);
  saveProfile();
  $('#wallet').textContent = 'Xu của ' + player + ': ' + wallet;
};
const shopSaved = renderShop;
renderShop = function () {
  saveProfile();
  shopSaved();
  $('#money').textContent = player + ' có ' + wallet + ' xu';
  $('#wallet').textContent = 'Xu của ' + player + ': ' + wallet;
};
if (player) activate(player);
