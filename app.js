'use strict';
const $ = i => document.getElementById(i);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');

let G = GAMES[0]; // the game being scored
let S = null;     // its state: players, rounds, the unsaved round (draft), dealer

/* ---------- Saving. Each game keeps its own scores on this device. ---------- */
const key = g => 'keep-score:' + g.id;
const mem = {}; // fallback when the browser blocks storage
function read(k) { try { return JSON.parse(localStorage.getItem(k)) ?? mem[k] ?? null } catch { return mem[k] ?? null } }
function write(k, v) { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)) } catch {} }
const load = g => { const d = read(key(g)); return d?.players?.length ? d : null };
const keep = () => write(key(G), S);
// a game opened for the first time starts with the players from the last one
function fresh() {
  const last = GAMES.find(g => g.id === read('keep-score:last'));
  const crew = last && load(last)?.players.map(p => p.name) || [1, 2, 3, 4].map(i => 'Player ' + i);
  return { players: crew.map((name, i) => ({ id: i + 1, name })), rounds: [], draft: {}, stash: {}, edit: null, cur: 1 };
}

/* ---------- Scoring. Rounds and draft map a player id to {pts, buys, done}. ---------- */
const entry = id => S.draft[id] ??= { pts: null, buys: 0, done: false };
// d = steps finished before this round. In some games the last step also needs 0 points left.
const made = (x, d, g = G) => !!x.done && (!g.lastOut || d < g.steps.length - 1 || x.pts === 0);
function stats(id, n, s = S, g = G) {
  n ??= s.rounds.length;
  let t = 0, d = 0;
  for (const r of s.rounds.slice(0, n)) { const x = r[id]; if (x) { t += x.pts; if (d < g.steps.length && made(x, d, g)) d++ } }
  return { t, d };
}
const ranked = (s = S, g = G) => s.players.map(p => ({ p, ...stats(p.id, undefined, s, g) })).sort((a, b) => b.d - a.d || a.t - b.t);
const name = p => p.name.trim() || 'Player';
const waiting = () => S.players.filter(p => entry(p.id).pts === null);
// the dealer is stored by player id and moves on one seat after each saved round
function seat() { const n = S.players.length; let i = S.players.findIndex(p => p.id === S.dealer); if (i < 0) { i = S.rounds.length % n; S.dealer = S.players[i].id } return i }
function moveDeal(k) { const n = S.players.length; S.dealer = S.players[(seat() + k + n) % n].id }

/* ---------- Pick a game. The link's #id decides which screen shows. ---------- */
function route() {
  for (const d of document.querySelectorAll('dialog[open]')) d.close();
  const g = GAMES.find(g => g.id === location.hash.slice(1));
  $('home').hidden = !!g; $('game').hidden = !g;
  document.title = g ? g.name + ' · Keep Score' : 'Keep Score';
  if (!g) return drawHome();
  G = g; S = load(g) || fresh(); write('keep-score:last', g.id);
  $('mark').src = g.icon;
  $('cards').innerHTML = g.cards.map(([a, b]) => `<button data-add="${b}"><b>+${b}</b>${a}</button>`).join('');
  draw();
}
function status(g) {
  const s = load(g); if (!s?.rounds.length) return '';
  const r = ranked(s, g), top = r[0];
  if (top.d >= g.steps.length) return `Last game: ${name(top.p)} finished with ${top.t}`;
  const tied = r[1] && r[1].d === top.d && r[1].t === top.t;
  return `Round ${s.rounds.length + 1} is up` + (tied ? '' : `, ${name(top.p)} leads`);
}
function drawHome() {
  $('games').innerHTML = GAMES.map(g => { const now = status(g); return `<div class="gamecard"><img src="${g.icon}" alt=""><h2><a href="#${g.id}">${g.name}</a></h2><p>${g.about}</p>${g.rules ? `<a class="rules" href="${g.rules}">Rules sheet</a>` : ''}${now ? `<p class="now">${esc(now)}</p>` : ''}</div>` }).join('');
}

/* ---------- Score a game ---------- */
function draw() {
  if (!S.players.some(p => p.id === S.cur)) S.cur = S.players[0].id;
  const L = G.steps.length, at = S.edit ?? S.rounds.length, deals = seat(), rank = ranked(), over = S.edit === null && rank[0].d >= L;
  $('title').textContent = over ? 'Game over' : S.edit !== null ? 'Edit round ' + (at + 1) : 'Round ' + (at + 1);
  $('list').innerHTML = S.players.map((p, i) => {
    const { t, d } = stats(p.id, at), x = entry(p.id), n = Math.min(L, d + 1), on = !over && p.id === S.cur;
    const ok = made(x, d), out = G.lastOut && n === L, who = esc(name(p));
    const buys = G.buys && S.edit === null ? `<button class="made buy" data-buy="${p.id}" aria-pressed="${x.buys >= G.buys}" aria-label="${who} has used ${x.buys || 0} of ${G.buys} buys"><b>${x.buys || 0}/${G.buys}</b>buys</button>` : '';
    return `<div class="p${on ? ' on' : ''}"><button class="pick" data-pick="${p.id}"${on ? ' aria-current="true"' : ''}><span class="num">${n}</span><span class="who"><b>${who}</b><span>${d >= L ? 'All ' + L + ' done' : G.steps[n - 1]}</span>${!over && S.edit === null && i === deals ? '<span class="deals">Deals</span>' : ''}</span><span class="tot"><b>${t}</b><span>${over ? '' : x.pts === null ? '–' : x.pts === 0 && x.done ? 'Out' : '+' + x.pts}</span></span></button>`
      + (over ? '' : `${buys}<button class="made" data-made="${p.id}" aria-pressed="${ok}" aria-label="${who} ${out ? 'went out on' : 'made'} ${G.step} ${n}">${out ? (ok ? 'Went out ✓' : 'Went out?') : ok ? 'Made it ✓' : 'Made it?'}</button>`) + '</div>';
  }).join('');
  $('pad').hidden = over; $('win').hidden = !over;
  if (over) {
    const w = rank.filter(r => r.d >= L && r.t === rank[0].t);
    $('winner').textContent = w.length > 1 ? w.map(r => name(r.p)).join(' and ') + ' tie with ' + w[0].t : name(w[0].p) + ' wins with ' + w[0].t;
    $('standing').textContent = w.length > 1 && G.tie ? G.tie : rank.slice(w.length).map((r, i) => `${i + w.length + 1}. ${name(r.p)}, ${r.t} pts, ${r.d} of ${L} done`).join('; ');
  } else {
    const x = entry(S.cur), n = waiting().length;
    $('turn').textContent = name(S.players.find(p => p.id === S.cur));
    if (document.activeElement !== $('pts')) $('pts').value = x.pts ?? '';
    $('save').disabled = n > 0;
    $('save').textContent = n ? `${n} score${n > 1 ? 's' : ''} to go` : S.edit !== null ? 'Save changes' : 'Save round ' + (at + 1);
    $('cancel').hidden = S.edit === null;
    $('next').disabled = !waiting().some(q => q.id !== S.cur);
  }
  keep();
}
function next() {
  const i = S.players.findIndex(p => p.id === S.cur), n = S.players.length;
  for (let k = 1; k < n; k++) { const p = S.players[(i + k) % n]; if (entry(p.id).pts === null) { S.cur = p.id; break } }
}
$('cards').onclick = v => { const b = v.target.closest('[data-add]'); if (!b) return; $('pts').blur(); const x = entry(S.cur); x.pts = (x.pts || 0) + +b.dataset.add; draw() };
$('pts').oninput = () => { const v = $('pts').value = $('pts').value.replace(/\D/g, ''); entry(S.cur).pts = v === '' ? null : +v; draw() };
$('pts').onkeydown = v => { if (v.key === 'Enter') { $('pts').blur(); next(); draw() } };
$('pts').onblur = () => draw();
$('clear').onclick = () => { const x = entry(S.cur); x.pts = null; x.done = false; draw() };
$('out').onclick = () => { const x = entry(S.cur); x.pts = 0; x.done = true; next(); draw() }; // more than one player can go out
$('next').onclick = () => { next(); draw() };
$('list').onclick = v => {
  const m = v.target.closest('[data-made]'), u = v.target.closest('[data-buy]'), k = v.target.closest('[data-pick]');
  if (m) {
    const id = +m.dataset.made, x = entry(id), d = stats(id, S.edit ?? S.rounds.length).d;
    if (G.lastOut && d >= G.steps.length - 1) { x.done = !made(x, d); x.pts = x.done ? 0 : null } else x.done = !x.done;
    S.cur = id;
  } else if (u) { const x = entry(+u.dataset.buy); x.buys = ((x.buys || 0) + 1) % (G.buys + 1) }
  else if (k) S.cur = +k.dataset.pick;
  else return;
  draw();
};
function leaveEdit() { S.edit = null; S.draft = S.stash; S.stash = {}; S.cur = S.players[0].id }
$('cancel').onclick = () => { leaveEdit(); draw() };
$('save').onclick = () => {
  if (waiting().length) return;
  if (S.edit !== null) { S.rounds[S.edit] = { ...S.rounds[S.edit], ...S.draft }; leaveEdit() }
  else { S.rounds.push(S.draft); moveDeal(1); S.draft = {}; S.cur = S.players[0].id }
  draw();
};
function newGame() { S = { ...S, rounds: [], draft: {}, stash: {}, edit: null, cur: S.players[0].id }; draw() }
$('again').onclick = newGame;

/* ---------- Players ---------- */
// a second tap within 3 seconds confirms
function sure(b, label, fn) {
  if (b.dataset.sure) { delete b.dataset.sure; fn(); return }
  const old = b.textContent; b.dataset.sure = 1; b.textContent = label;
  setTimeout(() => { if (b.dataset.sure) { delete b.dataset.sure; b.textContent = old } }, 3000);
}
function drawNames() {
  $('names').innerHTML = S.players.map(p => { const who = esc(name(p)); return `<div class="pl"><button class="grip" data-grip="${p.id}" aria-label="Move ${who}, drag or use up and down arrows"><svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true"><path d="M1 2h16M1 7h16M1 12h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button><input id="name${p.id}" data-name="${p.id}" maxlength="16" autocomplete="off" aria-label="Player name" value="${esc(p.name)}"><button data-deal="${p.id}" aria-pressed="${p.id === S.dealer}" aria-label="${who} deals">${p.id === S.dealer ? 'Dealer' : 'Deal'}</button><button class="x" data-del="${p.id}" aria-label="Remove ${who}"${S.players.length < 3 ? ' disabled' : ''}>✕</button></div>` }).join('');
  $('add').disabled = S.players.length > 7;
}
$('openPlayers').onclick = () => { drawNames(); $('players').showModal() };
$('names').addEventListener('focusin', v => { if (v.target.dataset.name) v.target.select() });
$('names').oninput = v => { S.players.find(p => p.id === +v.target.dataset.name).name = v.target.value; draw() };
$('names').onclick = v => {
  const k = v.target.closest('[data-deal]'), b = v.target.closest('[data-del]');
  if (k) { S.dealer = +k.dataset.deal; drawNames(); draw() }
  else if (b) sure(b, 'Sure?', () => { if (S.dealer === +b.dataset.del) moveDeal(1); S.players = S.players.filter(p => p.id !== +b.dataset.del); drawNames(); draw() });
};
// drag a handle to reorder: rows slide out of the way and the order is saved on release
function move(from, to) { if (from !== to) S.players.splice(to, 0, S.players.splice(from, 1)[0]); drawNames(); draw() }
let drag = null;
$('names').addEventListener('pointerdown', v => {
  const h = v.target.closest('[data-grip]'); if (!h || drag || v.button) return;
  v.preventDefault(); document.activeElement?.blur(); h.setPointerCapture(v.pointerId);
  const rows = [...$('names').children], row = h.parentElement, from = rows.indexOf(row);
  drag = { id: v.pointerId, rows, row, from, to: from, y: v.clientY, pitch: rows[1].offsetTop - rows[0].offsetTop }; row.classList.add('drag');
});
$('names').addEventListener('pointermove', v => {
  if (v.pointerId !== drag?.id) return;
  const { rows, row, from, pitch } = drag, dy = Math.max(-from * pitch, Math.min((rows.length - 1 - from) * pitch, v.clientY - drag.y)), to = drag.to = from + Math.round(dy / pitch);
  rows.forEach((x, i) => { x.style.transform = `translateY(${x === row ? dy : i > from && i <= to ? -pitch : i < from && i >= to ? pitch : 0}px)` });
});
const drop = v => { if (v.pointerId !== drag?.id) return; const { from, to } = drag; drag = null; move(from, v.type === 'pointerup' ? to : from) };
$('names').addEventListener('pointerup', drop);
$('names').addEventListener('pointercancel', drop);
$('names').addEventListener('keydown', v => {
  const id = v.target.dataset.grip, k = { ArrowUp: -1, ArrowDown: 1 }[v.key]; if (!id || !k) return; v.preventDefault();
  const i = S.players.findIndex(p => p.id === +id), j = i + k; if (j < 0 || j >= S.players.length) return;
  move(i, j); document.querySelector(`[data-grip="${id}"]`).focus();
});
$('add').onclick = () => {
  // never reuse an id that already has scores
  let id = 1; while (S.players.some(p => p.id === id) || S.rounds.some(r => r[id]) || S.draft[id] || S.stash[id]) id++;
  S.players.push({ id, name: 'Player ' + (S.players.length + 1) }); drawNames(); draw(); $('name' + id).focus();
};
$('reset').onclick = v => sure(v.target, 'Tap again to clear all scores', () => { $('reset').textContent = 'Start a new game'; newGame(); $('players').close() });

/* ---------- Rounds ---------- */
function drawLog() {
  $('log').innerHTML = S.rounds.map((r, i) => `<div class="rd"><div><b>Round ${i + 1}</b>${S.players.filter(p => r[p.id]).map(p => esc(name(p)) + ' ' + r[p.id].pts + (stats(p.id, i + 1).d > stats(p.id, i).d ? ' ✓' : '')).join(', ')}</div><button data-edit="${i}">Edit</button><button data-drop="${i}">Delete</button></div>`).reverse().join('') || '<p class="note">Saved rounds show up here, ready to edit or delete.</p>';
}
$('openRounds').onclick = () => { drawLog(); $('rounds').showModal() };
$('log').onclick = v => {
  const b = v.target.closest('button'); if (!b) return;
  if (b.dataset.edit) {
    if (S.edit === null) S.stash = S.draft;
    S.edit = +b.dataset.edit; S.draft = structuredClone(S.rounds[S.edit]);
    for (const p of S.players) S.draft[p.id] ??= { pts: 0, buys: 0, done: false };
    S.cur = S.players[0].id; $('rounds').close(); draw();
  } else sure(b, 'Sure?', () => { if (S.edit !== null) leaveEdit(); S.rounds.splice(+b.dataset.drop, 1); moveDeal(-1); drawLog(); draw() });
};
for (const d of [$('players'), $('rounds')]) d.onclick = v => { if (v.target === d || v.target.closest('[data-close]')) d.close() };

addEventListener('hashchange', route);
route();
