/* ================== UI HELPERS ================== */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LV = ['', 'Mới chơi', 'Yếu', 'Trung bình', 'Khá', 'Giỏi'];
function hue(s) { let h = 0; for (const ch of s) h = (h * 31 + ch.codePointAt(0)) % 360; return h; }
function initials(name) { const w = name.trim().split(/\s+/); return (w[w.length - 1] || '?').charAt(0); }
function avatar(p, cls = '') { return `<div class="av ${cls}" style="background:hsl(${hue(p.name)} 50% 36%)" aria-hidden="true">${esc(initials(p.name))}</div>`; }
const medalHtml = i => `<span class="medal m${i + 1}">${i + 1}</span>`;
const dots = n => `<span class="dots">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'f' : ''}"></i>`).join('')}</span>`;
const lvBadge = p => { const l = lvOf(p); return `<span class="lv lv${l}">${dots(l)} ${l}</span>`; };

const ICON = {
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  court: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/><path d="M3 9h18M3 15h18"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><rect x="7" y="12" width="3" height="6" rx="1"/><rect x="12" y="8" width="3" height="10" rx="1"/><rect x="17" y="5" width="3" height="13" rx="1"/></svg>',
  share: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="M16 6l-4-4-4 4"/><path d="M12 2v13"/></svg>',
  gear: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  shuffle: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h5v5"/><path d="M4 20L21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/></svg>',
  next: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>',
  chev: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
  edit: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>'
};

/* ================== MÔN CHƠI ================== */
const SPORTS = {
  badminton: { key: 'badminton', name: 'Cầu lông', emoji: '🏸', quick: [21, 15, 11], desc: 'Đánh tới 21', // taste-skill-ignore: emoji only in text shared to Zalo/Messenger, not in the UI
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(38 12 12)"><path d="M7.2 2.6 L16.8 2.6 L14.2 14 L9.8 14 Z" fill="currentColor" fill-opacity=".18"/><path d="M12 2.6 V14 M9.4 7.6 H14.6"/><path d="M9.8 14 H14.2 V15.6 A2.2 2.2 0 0 1 9.8 15.6 Z" fill="currentColor"/></g></svg>' },
  pickleball: { key: 'pickleball', name: 'Pickleball', emoji: '🏓', quick: [11, 15, 21], desc: 'Đánh tới 11', // taste-skill-ignore: emoji only in text shared to Zalo/Messenger, not in the UI
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(-32 9.5 11)"><rect x="3.8" y="1.6" width="11.4" height="12.6" rx="3.6" fill="currentColor" fill-opacity=".18"/><rect x="7.9" y="14.2" width="3.2" height="6.6" rx="1.2" fill="currentColor"/></g><circle cx="18.6" cy="18.2" r="3.3" fill="currentColor" fill-opacity=".18"/><circle cx="17.6" cy="17.3" r=".5" fill="currentColor" stroke="none"/><circle cx="19.7" cy="17.6" r=".5" fill="currentColor" stroke="none"/><circle cx="18.5" cy="19.4" r=".5" fill="currentColor" stroke="none"/></svg>' }
};
const sportOf = k => SPORTS[k] || SPORTS.badminton;
const SP = () => sportOf(S.settings.sport);
const spIco = k => `<span class="sp-ico sp-${sportOf(k).key}">${sportOf(k).icon}</span>`;
const spTag = k => `<span class="sp-tag ${sportOf(k).key}">${spIco(k)}${sportOf(k).name}</span>`;
function sportPicker(cur, fn) {
  return `<div class="sport">${Object.values(SPORTS).map(sp => `<button class="${sp.key} ${cur === sp.key ? 'on' : ''}" onclick="${fn}('${sp.key}')">
    ${spIco(sp.key)}<div><b>${sp.name}</b><span class="d">${sp.desc}</span></div></button>`).join('')}</div>`;
}
function setSport(k) {
  if (!SPORTS[k] || S.settings.sport === k) return;
  S.settings.sport = k; save(); render();
  if (room && room.admin && FB) FB.update(dbRef('rooms/' + room.id), { sport: k }).catch(() => {}); // để danh sách phòng hiện đúng môn
  if (document.getElementById('sheet').classList.contains('show')) openSettings();
  toast(`Đã chuyển sang ${sportOf(k).name}`);
}

let toastT;
// thông báo nhanh: chữ thuần; toast(msg, 'warn') cho cảnh báo (màu riêng). Emoji lọt vào (từ dữ liệu) bị lọc bỏ.
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{23F1}\u{23F3}]\u{FE0F}?/gu;
function toast(msg, kind) {
  const t = document.getElementById('toast'), raw = String(msg);
  t.textContent = raw.replace(EMOJI_RE, '').replace(/\s{2,}/g, ' ').trim();
  t.classList.toggle('warn', kind === 'warn');
  t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ---------- bottom sheet ---------- */
let sheetReturn = null, sheetHideT = null;
function openSheet(html) {
  const sh = document.getElementById('sheet'), wasOpen = sh.classList.contains('show');
  if (!wasOpen) sheetReturn = document.activeElement;
  clearTimeout(sheetHideT);
  sh.hidden = false;
  sh.innerHTML = `<div class="grab" aria-hidden="true"></div>${html}`;
  const h = sh.querySelector('h3'); if (h) h.id = 'sheetTitle';
  a11yPass(sh);
  void sh.offsetHeight; // để hiệu ứng trượt chạy sau khi bỏ hidden
  sh.classList.add('show');
  document.getElementById('backdrop').classList.add('show');
  // đưa focus vào hộp thoại (ô nhập đầu tiên, hoặc chính hộp thoại) nếu không có gì đang được focus bên trong
  if (!sh.contains(document.activeElement)) {
    const first = sh.querySelector('input:not([type=checkbox]):not([hidden]), textarea, select');
    sh.tabIndex = -1; (first && !matchMedia('(pointer: coarse)').matches ? first : sh).focus({ preventScroll: true });
  }
}
function closeSheet() {
  const sh = document.getElementById('sheet'); if (!sh.classList.contains('show')) return;
  sh.classList.remove('show');
  document.getElementById('backdrop').classList.remove('show');
  sheetHideT = setTimeout(() => { if (!sh.classList.contains('show')) sh.hidden = true; }, 320);
  if (sheetReturn && document.body.contains(sheetReturn)) sheetReturn.focus({ preventScroll: true });
  sheetReturn = null;
}
// Esc đóng hộp thoại; Tab không thoát ra ngoài hộp thoại khi đang mở
document.addEventListener('keydown', e => {
  const sh = document.getElementById('sheet'); if (!sh || !sh.classList.contains('show')) return;
  if (e.key === 'Escape') { e.preventDefault(); closeSheet(); return; }
  if (e.key !== 'Tab') return;
  const f = [...sh.querySelectorAll('button:not([disabled]), input:not([disabled]), select, textarea, a[href], summary')].filter(x => x.offsetParent !== null);
  if (!f.length) return;
  if (e.shiftKey && (document.activeElement === f[0] || document.activeElement === sh)) { e.preventDefault(); f[f.length - 1].focus(); }
  else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
});
// Trạng thái cho trình đọc màn hình: nút chọn (seg / mode / sport / chip) báo đang chọn, công tắc báo bật/tắt, tab đang mở
function a11yPass(root) {
  root.querySelectorAll('.seg button, .mode button, .sport button, .chipbtn, .lvpick button').forEach(b => b.setAttribute('aria-pressed', b.classList.contains('on') ? 'true' : 'false'));
  root.querySelectorAll('.toggle').forEach(b => { b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', b.classList.contains('on') ? 'true' : 'false'); });
  root.querySelectorAll('nav button').forEach(b => { if (b.classList.contains('on')) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
}
let pendingConfirm = null;
function confirmSheet(title, msg, okLabel, fn) {
  pendingConfirm = fn;
  openSheet(`<h3>${title}</h3><p>${msg}</p>
    <div class="row2"><button class="btn" onclick="closeSheet()">Huỷ</button>
    <button class="btn danger" onclick="closeSheet();pendingConfirm&&pendingConfirm()">${okLabel}</button></div>`);
}
function editPlayer(id) {
  const p = P(id); haptic();
  openSheet(`
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">${avatar(p)}<div><h3 style="margin:0">${esc(p.name)}</h3>
      <div class="small muted">${p.active ? 'Đang có mặt' : 'Vắng'}</div></div></div>
    <div class="field"><label>Tên</label><input type="text" id="editName" value="${esc(p.name)}" maxlength="30"></div>
    <div class="field"><label>Trình độ</label><div class="lvpick">${[1, 2, 3, 4, 5].map(l =>
      `<button class="${p.level === l ? 'on' : ''}" onclick="setLevel('${id}',${l});editPlayer('${id}')"><b>${l}</b><span>${LV[l]}</span></button>`).join('')}</div></div>
    <div class="row2"><button class="btn danger" onclick="removePlayer('${id}')">Xoá</button>
      <button class="btn primary" onclick="renamePlayer('${id}')">Xong</button></div>`);
}
function renamePlayer(id) {
  const v = (document.getElementById('editName').value || '').trim();
  if (v && v !== P(id).name) {
    if (S.players.some(p => p.id !== id && p.name.toLowerCase() === v.toLowerCase())) { toast('Tên này đã có'); return; }
    P(id).name = v; save(); render();
  }
  closeSheet();
}
function openSettings() {
  openSheet(`<h3>Cài đặt</h3><p>Áp dụng từ lần xếp tiếp theo.</p>${settingsHtml()}
    <div class="row2"><button class="btn" onclick="closeSheet()">Đóng</button>
    <button class="btn primary" onclick="closeSheet();generateRound();toast('Đã xếp lại theo cài đặt mới')">Xếp lại ngay</button></div>`);
}
function setCourts(c) { S.settings.courts = Math.max(1, Math.min(MAX_COURTS, c)); save(); render(); if (document.getElementById('sheet').classList.contains('show')) openSettings(); }
function setFormat(f) {
  if (S.settings.format === f) return;
  S.settings.format = f; save();
  if (curRound()) { generateRound(); toast(f === 'singles' ? 'Đã chuyển sang đánh đơn và xếp lại' : 'Đã chuyển sang đánh đôi và xếp lại'); } else render();
  if (document.getElementById('sheet').classList.contains('show')) openSettings();
}
function setFlow(f) { S.settings.flow = f; save(); render(); if (document.getElementById('sheet').classList.contains('show')) openSettings(); }
const fmtElapsed = t => { const s = Math.max(0, Math.floor((nowSrv() - t) / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function setTourOn(on) {
  S.settings.tour = !!on; save(); render(); if (document.getElementById('sheet').classList.contains('show')) openSettings();
  toast(on ? 'Nút tổ chức giải đấu hiện ở cuối trang Xếp sân' : 'Đã ẩn nút tổ chức giải đấu');
}
function setMode(m) { S.settings.mode = m; save(); render(); if (document.getElementById('sheet').classList.contains('show')) openSettings(); }
function settingsHtml() {
  const act = activePlayers().length, K = perCourt(), maxC = Math.max(1, Math.floor(act / K));
  const used = Math.min(S.settings.courts, maxC), playing = used * K, rest = Math.max(0, act - playing);
  return `
    <div class="field"><label>Môn chơi</label>${sportPicker(SP().key, 'setSport')}</div>
    <div class="field"><label>Hình thức</label><div class="seg">
      <button class="${S.settings.format !== 'singles' ? 'on' : ''}" onclick="setFormat('doubles')"><i class="i i-users"></i> Đánh đôi</button>
      <button class="${S.settings.format === 'singles' ? 'on' : ''}" onclick="setFormat('singles')"><i class="i i-user"></i> Đánh đơn</button></div></div>
    <div class="field"><label>Số sân thuê được hôm nay</label><div class="stepper">
      <button onclick="setCourts(${S.settings.courts - 1})" ${S.settings.courts <= 1 ? 'disabled' : ''} aria-label="Bớt sân">−</button>
      <div><b>${S.settings.courts}</b><span>sân</span></div>
      <button onclick="setCourts(${S.settings.courts + 1})" ${S.settings.courts >= MAX_COURTS ? 'disabled' : ''} aria-label="Thêm sân">+</button></div></div>
    <div class="field"><label>Cách luân phiên</label><div class="mode">
      <button class="${S.settings.flow !== 'queue' ? 'on' : ''}" onclick="setFlow('rounds')"><b><i class="i i-refresh"></i> Theo vòng</b><span>Các sân đổi người cùng lúc</span></button>
      <button class="${S.settings.flow === 'queue' ? 'on' : ''}" onclick="setFlow('queue')"><b><i class="i i-forward"></i> Xếp hàng</b><span>Sân nào xong, người chờ vào ngay</span></button>
    </div></div>
    ${act >= K ? `<div class="info"><i class="i i-info"></i> <div>Mỗi vòng <b>${playing}</b> người vào ${used} sân${rest ? `, <b>${rest}</b> người nghỉ luân phiên` : ', không ai phải nghỉ'}.
      ${S.settings.courts > maxC ? `<br>Có ${S.settings.courts} sân nhưng chỉ đủ người cho ${maxC} sân.` : ''}</div></div>` : ''}
    <details class="adv" ${advOpen ? 'open' : ''} ontoggle="advOpen=this.open"><summary><span><b>Nâng cao</b><span class="small muted">${advSummary()}</span></span><span class="chev">${ICON.chev}</span></summary>
    <div class="adv-body">
    <div class="field"><label>Tên sân <span class="hint-i">— vd: Sân 3, Sân 7 theo nhà thi đấu</span></label><div class="cnames">
      ${Array.from({ length: S.settings.courts }, (_, i) => `<input type="text" maxlength="20" placeholder="Sân ${i + 1}"
        value="${esc(((S.settings.courtNames || [])[i] || '').trim())}" onchange="setCourtName(${i},this.value)" aria-label="Tên sân ${i + 1}">`).join('')}</div></div>
    <div class="field"><label>Cách xếp</label><div class="mode">
      <button class="${S.settings.mode === 'balanced' ? 'on' : ''}" onclick="setMode('balanced')"><b><i class="i i-scale"></i> Cân trình</b><span>2 đội ngang sức</span></button>
      <button class="${S.settings.mode === 'random' ? 'on' : ''}" onclick="setMode('random')"><b><i class="i i-dice"></i> Ngẫu nhiên</b><span>Bỏ qua trình độ</span></button>
    </div></div>
    <label class="check" style="margin:-4px 2px 14px"><input type="checkbox" ${S.settings.autoLevel ? 'checked' : ''} onchange="setAutoLevel(this.checked)">
      <i class="i i-trend"></i> Trình độ tự cập nhật theo kết quả thắng/thua</label>
    <label class="check" style="margin:-4px 2px 14px"><input type="checkbox" ${S.settings.tour ? 'checked' : ''} onchange="setTourOn(this.checked)">
      <i class="i i-trophy"></i> Có giải đấu nhỏ (vòng tròn / loại trực tiếp)</label>
    <div class="field" ${S.settings.flow === 'queue' ? 'hidden' : ''}><label>Xem trước lịch</label><div class="seg">${[0, 2, 3, 5, 8].map(n =>
      `<button class="${S.settings.preview === n ? 'on' : ''}" onclick="setPreview(${n})">${n ? n + ' vòng' : 'Tắt'}</button>`).join('')}</div></div>
    </div></details>`;
}
// Phần "Nâng cao" của cài đặt: đóng sẵn, dòng phụ cho biết đang chọn gì
let advOpen = false;
function advSummary() {
  const st = S.settings, named = (st.courtNames || []).some(x => x && x.trim());
  return [st.mode === 'random' ? 'Ngẫu nhiên' : 'Cân trình', st.autoLevel ? 'trình tự cập nhật' : '', st.tour ? 'có giải đấu' : '',
    st.flow === 'queue' ? '' : st.preview ? `xem trước ${st.preview} vòng` : 'không xem trước', named ? 'đã đặt tên sân' : ''].filter(Boolean).join(' · ');
}

/* Gợi ý: hiện đến khi người dùng bấm × (nhớ trên máy này, không đồng bộ lên phòng) */
let SEEN_TIPS = {}; try { SEEN_TIPS = JSON.parse(localStorage.getItem('xepsan-tips') || '{}') || {}; } catch (e) {}
function tipHtml(key, body, icon = 'i-info', style = '') {
  if (SEEN_TIPS[key]) return '';
  return `<div class="tip"${style ? ` style="${style}"` : ''}><i class="i ${icon}"></i> <span>${body}</span>
    <button class="tip-x" onclick="dismissTip('${key}')" aria-label="Ẩn gợi ý này"><i class="i i-x"></i></button></div>`;
}
function dismissTip(key) {
  haptic(); SEEN_TIPS[key] = 1;
  try { localStorage.setItem('xepsan-tips', JSON.stringify(SEEN_TIPS)); } catch (e) {}
  render();
}
