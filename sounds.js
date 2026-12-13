// ===== Tiếng meo của Cam, Quýt và tiếng "ting" ăn xu. Nạp sau tweaks.js =====
// Thu âm rồi bỏ vào thư mục sounds/: cam-nhay, cam-va, cam-chieu, quyt-nhay, quyt-va, quyt-chieu
const clips = {};
let loaded = false;
function ac() {
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC || muted) return null;
  audio = audio || new AC();
  audio.resume();
  return audio;
}
async function loadSounds() {
  const a = ac();
  if (!a || loaded) return;
  loaded = true;
  for (const pet of ['cam', 'quyt']) for (const act of ['nhay', 'va', 'chieu']) {
    for (const ext of ['mp3', 'm4a', 'wav']) {
      try {
        const res = await fetch(`sounds/${pet}-${act}.${ext}`);
        if (!res.ok) continue;
        clips[`${pet}-${act}`] = await a.decodeAudioData(await res.arrayBuffer());
        break;
      } catch (e) {} // không có file thì dùng tiếng giả lập
    }
  }
}
function beep(type, freqs, len, vol, delay = 0) {
  const a = ac();
  if (!a) return;
  const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freqs[0], t);
  freqs.slice(1).forEach((f, i) => o.frequency.linearRampToValueAtTime(f, t + len * (i + 1) / (freqs.length - 1)));
  g.gain.setValueAtTime(0.001, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + len);
}
function meow(act) {
  const a = ac(), clip = clips[`${cat}-${act}`];
  if (!a) return;
  if (clip) {
    const s = a.createBufferSource();
    s.buffer = clip; s.connect(a.destination); s.start();
    return;
  }
  const base = cat === 'cam' ? 520 : 680; // Quýt giọng cao hơn
  const shape = { nhay: [[1, 1.6, 1.3], 0.2], va: [[1.8, 1.2, 0.6], 0.45], chieu: [[0.9, 1.5, 1.4, 0.9], 0.7] }[act];
  beep('sawtooth', shape[0].map(k => k * base), shape[1], 0.12);
}
function ting() {
  beep('sine', [1319, 1319], 0.09, 0.2);
  beep('sine', [1976, 1976], 0.22, 0.2, 0.07);
}

const aJump = jump;
jump = () => {
  const could = active() && h === 0 && !(cat === 'cam' && casting > 0);
  aJump();
  if (could) meow('nhay');
};
const aHit = hit;
hit = function () { const before = hp; aHit(); if (hp < before) meow('va'); };
const aSkill = useSkill;
useSkill = function () { const was = casting; aSkill(); if (was === 0 && casting > 0) meow('chieu'); };
const aCollect = collect;
collect = type => { aCollect(type); if (type === 'coin') ting(); };
$('#go').addEventListener('click', loadSounds);
