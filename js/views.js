/* ================== RENDER ================== */
function render() {
  R_CACHE = null;
  document.body.classList.toggle('lobby', lobby);
  document.body.classList.toggle('pb', !lobby && SP().key === 'pickleball');
  const tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.content = !lobby && SP().key === 'pickleball' ? '#1d4fa3' : '#0e7a57';
  document.getElementById('nav').hidden = lobby;
  if (lobby) {
    renderHero();
    document.getElementById('app').innerHTML = viewLobby();
    document.getElementById('bar').innerHTML = '';
    document.body.classList.remove('has-bar', 'ro');
    renderRoomList(); watchRooms();
    return;
  }
  const act = activePlayers().length;
  const rounds = S.session.rounds, r = curRound();
  renderHero();
  const tabs = [['players', 'Người chơi', ICON.users], ['play', 'Xếp sân', ICON.court], ['stats', 'Thống kê', ICON.chart]];
  document.getElementById('nav').innerHTML = tabs.map(([k, l, ic]) =>
    `<button class="${S.tab === k ? 'on' : ''}" onclick="goTab('${k}')">${ic}${l}${k === 'play' && r && S.tab !== 'play' ? `<span class="badge">${r.no}</span>` : ''}${k === 'players' && room && room.admin && pendingReqs().length ? `<span class="badge" aria-label="${pendingReqs().length} người xin vào">${pendingReqs().length}</span>` : ''}</button>`).join('');
  ensurePlan(); syncQueue();
  if (focusId && !S.players.some(p => p.id === focusId)) focusId = null;
  const app = document.getElementById('app');
  app.innerHTML = S.tab === 'players' ? viewPlayers() : S.tab === 'play' ? viewPlay() : viewStats();
  const bar = document.getElementById('bar');
  bar.innerHTML = canEdit() ? barHtml() : '';
  document.body.classList.toggle('has-bar', !!bar.innerHTML.trim());
  document.body.classList.toggle('ro', !canEdit());
  animNext = false;
  checkMyTurn();
  a11yPass(document.body);
  const inp = document.getElementById('nameInput');
  if (inp) {
    inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); quickAdd(); } };
    // dán danh sách nhiều dòng (Zalo…): ô 1 dòng sẽ nuốt mất xuống dòng, nên đổi thành dấu phẩy
    inp.onpaste = e => {
      const t = (e.clipboardData || window.clipboardData).getData('text');
      if (!/[\r\n]/.test(t)) return;
      e.preventDefault();
      const list = t.split(/\r?\n/).map(s => s.trim()).filter(Boolean).join(', ');
      const a = inp.selectionStart, b = inp.selectionEnd, cur = inp.value;
      inp.value = cur.slice(0, a) + (a && !/,\s*$/.test(cur.slice(0, a)) ? ', ' : '') + list + cur.slice(b);
    };
  }
}
function renderHero() {
  const act = activePlayers().length, rounds = S.session.rounds;
  if (lobby) {
    document.getElementById('hero').innerHTML = `
      <div class="hero-top"><div class="logo img"><img src="icons/favicon.svg" alt=""></div>
        <div class="ht"><h1>Xếp Sân</h1><div class="rsub">Cầu lông & Pickleball · chọn phòng hoặc tạo phòng mới</div></div></div>
      <div class="pills" id="lobbyStats"></div>`;
    renderLobbyStats();
    return;
  }
  document.getElementById('hero').innerHTML = `
    <div class="hero-top"><div class="logo img"><img src="icons/favicon.svg" alt=""></div>
      <div class="ht"><h1>${room ? esc(room.name) : 'Xếp Sân'}</h1>
        <div class="rsub">${room ? `<i class="dot ${roomStatus}"></i>${isMain() ? '<i class="i i-crown"></i> Quản lý' : room.admin ? '<i class="i i-pencil"></i> Quản lý phụ' : '<i class="i i-eye"></i> Chỉ xem'} · ` : ''}${spIco(SP().key)} ${SP().name}${room ? ` · #${esc(room.id)}` : ' · dùng trên máy này'}</div></div>
      <button class="room-btn" onclick="openRoomSheet()">${room ? '<i class="i i-users"></i> Phòng' : CLOUD_ON ? '<i class="i i-cloud"></i> Các phòng' : '<i class="i i-cloud"></i> Phòng'}</button></div>
    <div class="pills">
      <div class="pill"><b>${act}</b><span>có mặt</span></div>
      <div class="pill"><b>${Math.min(S.settings.courts, Math.max(1, Math.floor(act / perCourt())))}</b><span>sân</span></div>
      ${isQueue() ? `<div class="pill"><b>${rounds.filter(x => x.done).length}</b><span>trận xong</span></div>` : `<div class="pill"><b>${rounds.filter(x => !x.q).length}</b><span>vòng</span></div>`}
    </div>`;
}
function goTab(t) { haptic(); S.tab = t; selSlot = null; save(); render(); window.scrollTo(0, 0); }

function barHtml() {
  const act = activePlayers().length, r = curRound();
  if (S.tab === 'players' && act >= perCourt())
    return `<div class="bar-in"><button class="btn primary" onclick="goTab('play')">Sang xếp sân ${ICON.next}</button></div>`;
  if (S.tab === 'play' && act >= perCourt()) {
    if (tour() && playView === 'tour') return '';
    if (!r) return `<div class="bar-in"><button class="btn primary" onclick="haptic();generateRound()">${isQueue() ? '<i class="i i-forward"></i> Bắt đầu xếp hàng' : `<i class="i i-dice"></i> Xếp vòng ${S.session.rounds.filter(x => !x.q).length + 1}`}</button></div>`;
    if (isQueue() || (tour() && playView === 'tour')) return '';
    return `<div class="bar-in"><button class="btn ghost" onclick="haptic();generateRound();toast('Đã xếp lại')" aria-label="Xếp lại">${ICON.shuffle}</button>
      <button class="btn primary" onclick="haptic();finishRound()">Xong · Vòng ${r.no + 1} ${ICON.next}</button></div>`;
  }
  return '';
}

function quickAdd() {
  const el = document.getElementById('nameInput');
  const v = el.value; if (!v.trim()) { el.focus(); return; }
  haptic(); addPlayers(v); render();
  const inp = document.getElementById('nameInput'); if (inp) inp.focus();
}

function viewPlayers() {
  const on = S.players.filter(p => p.active), off = S.players.filter(p => !p.active);
  const row = p => `
    <div class="prow ${p.active ? '' : 'off'}">
      <button class="tap" onclick="${ed ? `editPlayer('${p.id}')` : `focusP('${p.id}');goTab('play')`}">${avatar(p)}
        <div style="min-width:0"><div class="nm">${esc(p.name)}</div><div class="meta">${LV[lvOf(p)]}${autoLv() ? ` · <i class="i i-star"></i> ${fmtRating(ratingsNow()[p.id] || r0Of(p))}` : ''}</div></div></button>
      <button class="lvbtn" onclick="${ed ? `editPlayer('${p.id}')` : ''}" aria-label="Trình độ ${lvOf(p)}: ${LV[lvOf(p)]}${ed ? ', chạm để sửa' : ''}">${lvBadge(p)}</button>
      ${ed ? `<button class="toggle ${p.active ? 'on' : ''}" onclick="haptic();togglePlayer('${p.id}')" aria-label="${esc(p.name)} có mặt"></button>` : ''}
    </div>`;
  const ed = canEdit();
  const add = !ed ? `<div class="ro-note"><i class="i i-eye"></i> Bạn đang xem danh sách của phòng. Chỉ người quản lý được thêm / sửa.</div>` : `
    <div class="add-row"><input id="nameInput" type="text" aria-label="Tên người chơi mới, nhiều tên cách nhau dấu phẩy" aria-describedby="nameHint" placeholder="Nhập tên, hoặc dán danh sách…" enterkeyhint="done" autocomplete="off" maxlength="2000">
      <button class="btn primary" onclick="quickAdd()" aria-label="Thêm">+</button></div>
    <div class="small muted" id="nameHint" style="margin:6px 4px 0">Nhiều tên: cách nhau dấu phẩy, hoặc dán cả danh sách từ Zalo.</div>`;
  const me = meCard('players');
  if (!S.players.length) return `${me}${joinReqCard()}${add}<div class="empty" style="margin-top:20px"><div class="big"><i class="i i-users"></i></div><h3>Chưa có người chơi</h3>
      <p>Thêm tên các thành viên trong nhóm.<br>Danh sách được lưu lại cho các buổi sau.</p></div>`;
  return `${me}${joinReqCard()}${add}
    <div class="sec-title"><h2>Có mặt · ${on.length}</h2>
      ${!ed ? '' : off.length ? `<button class="link" onclick="haptic();setAllActive(true)">Chọn tất cả</button>`
                   : `<button class="link" onclick="haptic();setAllActive(false)">Bỏ chọn hết</button>`}</div>
    ${on.length ? `<div class="plist">${on.map(row).join('')}</div>` : `<div class="card small muted" style="text-align:center">Bật công tắc để đánh dấu ai có mặt hôm nay</div>`}
    ${off.length ? `<div class="sec-title"><h2>Vắng · ${off.length}</h2></div><div class="plist">${off.map(row).join('')}</div>` : ''}
    ${ed ? tipHtml('players', 'Chạm vào tên để sửa tên / trình độ. Trình độ 1 (mới chơi) → 5 (giỏi) giúp chia đội cân sức.') : ''}`;
}

function chip(id, ref, team) {
  const p = P(id), sel = selSlot && JSON.stringify(selSlot) === JSON.stringify(ref);
  return `<button class="chip ${sel ? 'sel' : ''} ${focusId === id ? 'hl' : ''} ${id === myPid() ? 'me' : ''}" style="${team ? `--tc:var(--team-${team})` : ''}" onclick='${canEdit() ? `tapSlot(${JSON.stringify(ref)})` : `focusP("${id}")`}'>
    ${avatar(p, 'sm')}<span class="nm">${esc(p.name)}</span>${S.settings.mode === 'balanced' ? `<span class="lvn">${lvOf(p)}</span>` : ''}</button>`;
}

function viewPlay() {
  const t = tour(); if (!t) playView = null; else if (!playView) playView = 'tour'; // có giải mới thì mặc định xem giải
  const seg = t ? `<div class="seg sm" style="margin-bottom:12px"><button class="${playView !== 'tour' ? 'on' : ''}" onclick="playView='rounds';render()">${spIco(SP().key)} Xếp sân</button>
    <button class="${playView === 'tour' ? 'on' : ''}" onclick="playView='tour';render()"><i class="i i-trophy"></i> Giải đấu</button></div>` : '';
  if (t && playView === 'tour') return seg + viewTour();
  const act = activePlayers().length, canTour = canEdit() && !t && S.settings.tour && act >= 3 * teamSize();
  return meCard('play') + seg + viewPlayInner() + (canTour ? `<button class="btn ghost block" style="margin-top:16px" onclick="openTourCreate()"><i class="i i-trophy"></i> Tổ chức giải đấu nhỏ (vòng tròn / loại trực tiếp)</button>` : '');
}
function viewPlayInner() {
  const act = activePlayers().length, r = curRound();
  if (act < perCourt()) return `<div class="card empty"><div class="big">${spIco(SP().key)}</div><h3>Cần ít nhất ${perCourt()} người</h3>
      <p>Hiện có ${act} người có mặt. Thêm người chơi hoặc bật "có mặt".</p>
      <button class="btn primary" onclick="goTab('players')">Đến danh sách người chơi</button></div>`;
  if (!r && !canEdit()) return `<div class="card empty"><div class="big"><i class="i i-hourglass"></i></div><h3>Chờ người quản lý xếp sân</h3>
      <p>Trang sẽ tự cập nhật ngay khi có vòng mới. Không cần tải lại.</p></div>`;
  if (!r) return `<div class="sec-title"><h2>Cài đặt</h2></div><div class="card">${settingsHtml()}</div>
    <div class="card empty" style="margin-top:12px"><div class="big"><i class="i i-dice"></i></div>
      <h3>${S.session.rounds.length ? `Đã chơi ${S.session.rounds.length} vòng` : 'Sẵn sàng xếp sân'}</h3>
      <p>Bấm nút bên dưới để chia cặp. Ai chơi ít sẽ được ưu tiên vào sân, hạn chế trùng đồng đội.</p></div>`;
  const bal = S.settings.mode === 'balanced', q = isQueue();
  const courts = r.courts.map((c, ci) => {
    const sum = t => c[t].reduce((s, id) => s + lvOf(P(id)), 0);
    const half = t => `<div class="half ${t} ${c.winner === t ? 'won' : c.winner ? 'lost' : ''}">
        <div class="team-tag">Đội ${t === 'a' ? 'A' : 'B'}</div>
        ${c[t].map((id, i) => chip(id, { c: ci, t, i }, t)).join('')}
        ${canEdit() ? `<button class="win" onclick="haptic();setWinner(${ci},'${t}')"><i class="i i-trophy"></i> ${c.winner === t ? 'Thắng!' : 'Thắng'}</button>`
          : c.winner === t ? `<div class="win"><i class="i i-trophy"></i> Thắng!</div>` : ''}
      </div>`;
    return `<div class="court-card ${animNext ? 'anim' : ''}" style="--d:${ci * 70}ms">
      <div class="court-head"><${canEdit() ? `button onclick="openCourt(${ci})" aria-label="Sửa sân"` : 'div'} class="court-no"><i>${ci + 1}</i><div>${esc(cName(c, ci))}${canEdit() ? ` <span class="pen">${ICON.edit}</span>` : ''}${bal ? `<span class="court-sum">Trình ${sum('a')} – ${sum('b')}</span>` : ''}</div></${canEdit() ? 'button' : 'div'}>
        ${c.start ? `<span class="timer"><i class="i i-timer"></i> <span data-start="${c.start}">${fmtElapsed(c.start)}</span></span>` : ''}
        ${canEdit() || c.score ? `<button class="score-btn ${c.score ? 'has' : ''}" onclick="editMatch(${S.session.rounds.length - 1},${ci})">${c.score ? c.score.join(' – ') : `${ICON.edit} Tỉ số`}</button>` : ''}</div>
      <div class="court ${SP().key === 'pickleball' ? 'pb' : ''}">${half('a')}<div class="vs">VS</div>${half('b')}</div>
      ${q && canEdit() ? `<button class="btn primary block finish-court" onclick="finishCourt(${ci})"><i class="i i-check-circle"></i> Xong ${esc(cName(c, ci))} · người kế tiếp vào sân</button>` : ''}
    </div>`;
  }).join('');
  const rest = !r.resting.length ? '' : q ? `<div class="rest-card">
      <div class="hd"><i class="i i-hourglass"></i> Hàng chờ <span class="tag">${r.resting.length}</span><span class="small muted" style="font-weight:500;margin-left:auto">sân nào xong, ${perCourt()} người đầu vào</span></div>
      <div class="queue">${r.resting.map((id, i) => `<div class="qitem ${i < perCourt() ? 'next' : ''}"><span class="qn">${i + 1}</span>${chip(id, { rest: i })}</div>`).join('')}</div></div>`
    : `<div class="rest-card ${animNext ? 'anim' : ''}" style="--d:${r.courts.length * 70}ms">
      <div class="hd"><i class="i i-coffee"></i> Nghỉ vòng này <span class="tag">${r.resting.length}</span></div>
      <div class="rest-wrap">${r.resting.map((id, i) => chip(id, { rest: i })).join('')}</div></div>`;
  return `
    <div class="round-h"><div class="t"><h2>${q ? 'Đang đánh' : `Vòng ${r.no}`}</h2><span>${selSlot && selSlot.p == null ? '<i class="i i-info"></i> Chọn người thứ 2 để đổi chỗ' : `${r.courts.length} sân · ${S.settings.format === 'singles' ? 'đánh đơn · ' : ''}${q ? `${r.resting.length} người chờ${r.resting.length ? ', kế tiếp: ' + r.resting.slice(0, perCourt()).map(id => esc(P(id).name)).join(', ') : ''}` : r.resting.length ? `nghỉ: ${r.resting.map(id => esc(P(id).name)).join(', ')}` : 'không ai nghỉ'}`}</span></div>
      ${canEdit() ? `<button class="icon-btn" onclick="openSettings()" aria-label="Cài đặt">${ICON.gear}</button>` : ''}
      <button class="icon-btn" onclick="openShare()" aria-label="Gửi nhóm">${ICON.share}</button></div>
    ${courts}
    ${canEdit() && r.resting.length >= perCourt() && r.courts.length < MAX_COURTS ? `<button class="add-court" onclick="addCourt()"><i class="i i-plus"></i> Có thêm sân trống? Mở thêm 1 sân<span>Lấy ${perCourt()} người ${q ? 'đầu hàng chờ' : 'đang nghỉ'} vào đánh ngay</span></button>` : ''}
    ${rest}
    ${canEdit() ? (q ? tipHtml('play-q', 'Sân nào đánh xong thì bấm "Xong" ở sân đó. Chạm 2 người để đổi chỗ (kể cả trong hàng chờ).')
        : tipHtml('play', 'Chạm 2 người bất kỳ để đổi chỗ (kể cả người đang nghỉ). Bấm <i class="i i-trophy"></i> để ghi đội thắng. Tuỳ chọn.'))
      : tipHtml('play-view', 'Chạm vào tên để tô sáng người đó và xem lịch đánh / nghỉ. Trang tự cập nhật khi người quản lý thay đổi.')}
    ${upcomingHtml(r)}`;
}

let planAll = false; // lịch dự kiến: mặc định chỉ hiện 1 vòng
function upcomingHtml(r) {
  const plan = S.session.plan || [];
  if (!plan.length) return '';
  const nmBtn = id => `<button class="nb ${focusId === id ? 'hl' : ''}" onclick="focusP('${id}')">${esc(P(id).name)}</button>`;
  let focus = tipHtml('plan-focus', 'Chạm vào tên bất kỳ để xem lịch đánh / nghỉ của người đó.', 'i-info', 'margin-top:0');
  if (focusId) {
    const all = [r, ...plan];
    const plays = all.filter(rd => rd.courts.some(c => [...c.a, ...c.b].includes(focusId))).map(rd => rd.no);
    const rests = all.filter(rd => rd.resting.includes(focusId)).map(rd => rd.no);
    focus = `<div class="focus">${avatar(P(focusId), 'sm')}<div style="flex:1;min-width:0"><b>${esc(P(focusId).name)}</b>
      <div class="small">${spIco(SP().key)} Đánh: ${plays.length ? "vòng " + plays.join(", ") : "—"}${rests.length ? ` · <i class="i i-coffee"></i> Nghỉ: vòng ${rests.join(", ")}` : ""}</div></div>
      <button class="x" onclick="focusP('${focusId}')" aria-label="Bỏ chọn"><i class="i i-x"></i></button></div>`;
  }
  const shown = planAll ? plan : plan.slice(0, 1), more = plan.length - shown.length;
  if (planEdit != null && !plan.some(rd => rd.no === planEdit)) planEdit = null;
  const ed = canEdit();
  const card = rd => {
    const editing = ed && planEdit === rd.no;
    // đang chỉnh: chạm 2 người để đổi chỗ (kể cả người nghỉ); bình thường: chạm để xem lịch người đó
    const nb = (id, ref) => editing
      ? `<button class="nb edit ${selSlot && JSON.stringify(selSlot) === JSON.stringify({ ...ref, p: rd.no }) ? 'sel' : ''}" onclick='tapPlan(${rd.no},${JSON.stringify(ref)})'>${esc(P(id).name)}</button>`
      : nmBtn(id);
    return `
    <div class="next-card ${editing ? 'editing' : ''}">
      <div class="nh"><b>Vòng ${rd.no}</b>${rd.edited ? '<span class="tag ed-tag"><i class="i i-pencil"></i> Đã chỉnh</span>' : '<span class="tag">Dự kiến</span>'}
        ${ed ? `<button class="plan-ed" onclick="editPlanRound(${rd.no})" aria-pressed="${editing}">${editing ? '<i class="i i-check"></i> Xong' : `${ICON.edit} Sửa`}</button>` : ''}</div>
      ${editing ? `<div class="small plan-hint"><i class="i i-info"></i> ${selSlot && selSlot.p === rd.no ? 'Chọn người thứ 2 để đổi chỗ' : 'Chạm 2 người để đổi chỗ, kể cả người nghỉ'}</div>` : ''}
      ${rd.courts.map((c, i) => `<div class="nrow"><span class="sn">${esc(cShort(c, i))}</span>
        <div class="pair">${c.a.map((id, j) => nb(id, { c: i, t: 'a', i: j })).join('')}</div><span class="vsm">vs</span><div class="pair r">${c.b.map((id, j) => nb(id, { c: i, t: 'b', i: j })).join('')}</div></div>`).join('')}
      ${rd.resting.length ? `<div class="nrest"><i class="i i-coffee"></i> <div class="pair-wrap">${rd.resting.map((id, j) => nb(id, { rest: j })).join('')}</div></div>` : ''}
    </div>`;
  };
  const cards = shown.map(card).join('');
  const toggle = plan.length > 1 ? `<button class="btn ghost block plan-more" onclick="planAll=!planAll;render()" aria-expanded="${planAll}">
      ${planAll ? 'Thu gọn' : `Xem thêm ${more} vòng dự kiến`} <span class="chev ${planAll ? 'up' : ''}">${ICON.chev}</span></button>` : '';
  return `<div class="sec-title" style="margin-top:22px"><h2>${plan.length > 1 ? 'Các vòng tiếp theo' : 'Vòng tiếp theo'}</h2>${canEdit() ? `<button class="link" onclick="replan()"><i class="i i-refresh"></i> Xếp lại lịch</button>` : ''}</div>
    ${focus}${cards}${toggle}
    ${canEdit() ? tipHtml('plan2', 'Bấm "Sửa" để chỉnh trước một vòng. Vòng đã chỉnh được giữ khi có người đến/về hay đổi chỗ; các vòng sau tự xếp lại cho công bằng. "Xếp lại lịch" sẽ bỏ hết phần đã chỉnh.') : ''}`;
}

let statsRange = 'session';
function statsSeg() {
  return `<div class="seg sm" style="margin-bottom:12px">${[['session', 'Buổi này'], ['all', 'Tất cả']].map(([k, l]) =>
    `<button class="${statsRange === k ? 'on' : ''}" onclick="statsRange='${k}';render()">${l}</button>`).join('')}</div>`;
}
function pairsHtml(list, title) {
  if (!list.length) return '';
  return `<div class="sec-title"><h2>${title}</h2></div><div class="plist">${list.map((x, i) => `<div class="lb">
    <div class="rank">${medalHtml(i)}</div><div class="mid"><div class="nm">${esc(P(x.ids[0]).name)} & ${esc(P(x.ids[1]).name)}</div>
    <div class="bar-track"><div class="bar-fill" style="width:${Math.round(x.rate * 100)}%"></div></div></div>
    <div class="nums"><div><b>${x.w}/${x.g}</b>thắng</div><div><b>${Math.round(x.rate * 100)}%</b>tỉ lệ</div></div></div>`).join('')}</div>`;
}
function viewStatsLong() {
  const ag = aggregate(), R = ratingsNow();
  const ids = Object.keys(ag.players).filter(id => S.players.some(p => p.id === id));
  if (!ids.length) return `${statsSeg()}<div class="card empty"><div class="big"><i class="i i-calendar"></i></div><h3>Chưa có buổi nào</h3>
    <p>Mỗi lần bấm "Bắt đầu buổi mới", tổng kết buổi cũ sẽ được lưu vào đây.</p></div>`;
  const rows = ids.map(id => ({ p: P(id), ...ag.players[id] })).sort((a, b) => (b.w - a.w) || (b.w / b.pl - a.w / a.pl) || (b.df - a.df) || (b.pl - a.pl));
  const anyW = rows.some(r => r.w);
  return `${statsSeg()}
    <div class="tiles"><div class="tile"><b>${ag.sessions}</b><span>buổi</span></div><div class="tile"><b>${ag.games}</b><span>trận đấu</span></div><div class="tile"><b>${ids.length}</b><span>người chơi</span></div></div>
    <div class="sec-title"><h2>${anyW ? 'Bảng xếp hạng' : 'Số trận mỗi người'}</h2></div>
    <div class="plist">${rows.map((r, i) => { const rate = r.pl ? Math.round(r.w / r.pl * 100) : 0; return `<div class="lb">
      <div class="rank ${anyW && i < 3 && r.w ? 'top' : ''}">${anyW && i < 3 && r.w ? medalHtml(i) : i + 1}</div>${avatar(r.p, 'sm')}
      <div class="mid"><div class="nm">${esc(r.p.name)}</div><div class="meta">${r.s} buổi${autoLv() && R[r.p.id] != null ? ` · <i class="i i-star"></i> ${fmtRating(R[r.p.id])}` : ''}</div>
        ${anyW ? `<div class="bar-track"><div class="bar-fill" style="width:${rate}%"></div></div>` : ''}</div>
      <div class="nums"><div><b>${r.pl}</b>trận</div>${anyW ? `<div><b>${r.w}</b>thắng</div><div><b>${rate}%</b>tỉ lệ</div>` : ''}</div></div>`; }).join('')}</div>
    ${pairsHtml(bestPairs(ag.pairs, 3), '<i class="i i-users"></i> Cặp đồng đội ăn ý nhất')}
    ${tipHtml('stats-long', 'Tính cả buổi đang chơi. Cặp ăn ý: đánh cùng nhau từ 3 trận có kết quả trở lên.')}`;
}
function viewStats() {
  if (statsRange !== 'session') return viewStatsLong();
  const rounds = S.session.rounds, doneR = rounds.filter(r => r.done), tc = tourCourts();
  const R = autoLv() ? ratingsNow() : null;
  const st = computeStats(tc.length ? doneR.concat([{ courts: tc, resting: [], done: true }]) : doneR);
  const list = S.players.filter(p => p.active || st.played[p.id] || st.sat[p.id])
    .sort((a, b) => (st.wins[b.id] - st.wins[a.id]) || (st.diff[b.id] - st.diff[a.id]) || (st.played[b.id] - st.played[a.id]) || a.name.localeCompare(b.name));
  const anyScore = doneR.some(r => r.courts.some(c => c.score)) || tc.some(c => c.score);
  const matches = doneR.reduce((s, r) => s + r.courts.length, 0) + tc.length;
  const anyWin = doneR.some(r => r.courts.some(c => c.winner)) || tc.length > 0;
  const rows = list.map((p, i) => {
    const pl = st.played[p.id] || 0, w = st.wins[p.id] || 0, rate = pl ? Math.round(w / pl * 100) : 0;
    return `<div class="lb"><div class="rank ${anyWin && i < 3 && w ? 'top' : ''}">${anyWin && i < 3 && w ? medalHtml(i) : i + 1}</div>${avatar(p, 'sm')}
      <div class="mid"><div class="nm">${esc(p.name)}${p.active ? '' : ' <span class="small muted">· đã về</span>'}</div>
        ${R && R[p.id] != null ? `<div class="meta"><i class="i i-star"></i> ${fmtRating(R[p.id])} <span class="${R[p.id] >= r0Of(p) ? 'up' : 'down'}">${R[p.id] >= r0Of(p) ? '▲' : '▼'}${Math.abs(Math.round(R[p.id] - r0Of(p)))}</span></div>` : ''}
        ${anyWin ? `<div class="bar-track"><div class="bar-fill" style="width:${rate}%"></div></div>` : ''}</div>
      <div class="nums"><div><b>${pl}</b>trận</div>${anyWin ? `<div><b>${w}</b>thắng</div>` : ''}${anyScore ? `<div><b>${st.diff[p.id] > 0 ? '+' : ''}${st.diff[p.id]}</b>HS</div>` : ''}<div><b>${st.sat[p.id] || 0}</b>nghỉ</div></div></div>`;
  }).join('');
  const nm = nmJoin;
  const hist = rounds.map((r, ri) => ({ r, ri })).reverse().map(({ r, ri }, k) => {
    const isOpen = openHist.has(r.no) || (!openHist.size && k === 0);
    const res = r.courts.filter(c => c.winner).length;
    return `
    <details class="hist" ${isOpen ? 'open' : ''} ontoggle="histToggle(${r.no}, this.open)"><summary>${r.q ? `Trận ${r.no} · ${esc(cName(r.courts[0], 0))}` : !r.done && isQueue() ? 'Đang đánh' : `Vòng ${r.no}`} ${r.done ? '' : '<span class="tag">Đang chơi</span>'}
      <span class="small muted" style="font-weight:500">${res}/${r.courts.length} có kết quả</span><span class="chev">${ICON.chev}</span></summary>
      <div class="body">${r.courts.map((c, i) => `<button class="match" onclick="editMatch(${ri},${i})"><div class="side ${c.winner === 'a' ? 'w' : ''}">${nm(c.a)}</div>
        <div class="mid-s"><span class="sn">${esc(cShort(c, i))}</span>${c.score ? `<b class="sc">${c.score.join('–')}</b>` : c.winner || !canEdit() ? '' : `<span class="ed">${ICON.edit}</span>`}</div>
        <div class="side r ${c.winner === 'b' ? 'w' : ''}">${nm(c.b)}</div></button>`).join('')}
        ${r.resting.length ? `<div class="small muted" style="padding-top:6px"><i class="i i-coffee"></i> Nghỉ: ${r.resting.map(id => esc(P(id).name)).join(', ')}</div>` : ''}</div></details>`;
  }).join('');
  if (!rounds.length && !tc.length) return `${statsSeg()}<div class="card empty"><div class="big"><i class="i i-chart"></i></div><h3>Chưa có dữ liệu</h3><p>Thống kê sẽ hiện sau khi chơi xong vòng đầu tiên.</p>
    ${canEdit() ? `<button class="btn primary" onclick="goTab('play')">Bắt đầu xếp sân</button>` : ''}</div>`;
  return `${statsSeg()}
    <div class="tiles"><div class="tile"><b>${doneR.length}</b><span>${isQueue() ? 'trận xong' : 'vòng xong'}</span></div>
      <div class="tile"><b>${matches}</b><span>trận đấu</span></div><div class="tile"><b>${list.length}</b><span>người chơi</span></div></div>
    <div class="sec-title"><h2>${anyWin ? 'Bảng xếp hạng' : 'Số trận mỗi người'}</h2></div>
    ${rows && (doneR.length || tc.length) ? `<div class="plist">${rows}</div>` : `<div class="card small muted" style="text-align:center">Bấm "Xong" sau mỗi vòng để tính thống kê</div>`}
    <div class="sec-title"><h2>Lịch sử</h2></div>
    ${canEdit() ? tipHtml('history', 'Chạm vào một trận để ghi hoặc sửa kết quả, kể cả các vòng đã xong.', 'i-pencil', 'margin:0 4px 10px') : ''}${hist}
    ${canEdit() ? `<button class="btn danger block" style="margin-top:8px" onclick="newSession()"><i class="i i-refresh"></i> Bắt đầu buổi mới</button>` : ''}`;
}
