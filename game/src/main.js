// Last Light — Keeper of the Drowned Coast.
// A roguelike deckbuilder: climb 8 branching floors of the lighthouse,
// draft weather-and-lamp cards, salvage relics, and silence the
// Drowned Bell before the fog takes the light for good.
import { CARDS, CARD_BY_ID, STARTER_DECK, makeCard, rewardPool } from './cards.js';
import { FOES, ENCOUNTERS, RELICS, EVENTS } from './foes.js';
import { generateMap, reachableNodes, NODE_META } from './mapgen.js';
import { keeperArt, foeArt, titleArt } from './art.js';

const $ = (s, el = document) => el.querySelector(s);
const stage = $('#stage');

// ---------- seeded rng (shot mode + reproducible runs) ----------
const params = new URLSearchParams(location.search);
let rngState = (parseInt(params.get('seed') || '0', 10) || (Math.random() * 2 ** 31)) >>> 0;
function rng() { // mulberry32
  rngState = (rngState + 0x6D2B79F5) >>> 0;
  let t = rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const ri = (a, b) => a + Math.floor(rng() * (b - a + 1));
const pick = arr => arr[Math.floor(rng() * arr.length)];
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const sample = (arr, n) => shuffle(arr).slice(0, n);

// ---------- tiny synth ----------
let audioCtx = null, soundOn = true;
function tone(freq, dur = 0.12, type = 'sine', gain = 0.06, slide = 0) {
  if (!soundOn) return;
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), audioCtx.currentTime + dur);
    g.gain.setValueAtTime(gain, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + dur);
  } catch { /* sound is decoration */ }
}
const sfx = {
  play: () => tone(520, .1, 'triangle', .05, 180),
  hit: () => tone(160, .16, 'sawtooth', .07, -90),
  block: () => tone(300, .1, 'square', .035),
  hurt: () => tone(110, .22, 'sawtooth', .08, -50),
  coin: () => { tone(880, .09, 'sine', .05); setTimeout(() => tone(1320, .14, 'sine', .05), 70); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, .24, 'triangle', .06), i * 130)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, .3, 'triangle', .06), i * 170)),
};

// ---------- run state ----------
let G = null;
function newRun() {
  G = {
    screen: 'title', hp: 72, maxHp: 72, gold: 99,
    deck: STARTER_DECK.map(id => makeCard(id)),
    relics: [], map: generateMap(rng), currentId: null,
    combat: null, shop: null, event: null, reward: null,
    kills: 0, floorsClimbed: 0, startedAt: Date.now(),
  };
  return G;
}
const hasRelic = id => G.relics.includes(id);
function gainRelic(id) {
  if (!id || hasRelic(id)) return null;
  G.relics.push(id);
  if (id === 'ironheart') { G.maxHp += 8; heal(8, true); }
  return RELICS.find(r => r.id === id);
}
function randomRelic() {
  const pool = RELICS.filter(r => !hasRelic(r.id));
  return pool.length ? gainRelic(pick(pool).id) : null;
}
function heal(n, silent = false) {
  G.hp = Math.min(G.maxHp, G.hp + n);
  if (!silent) toast(`Healed ${n} HP — the lamp burns steadier.`);
}
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(toast._h);
  toast._h = setTimeout(() => t.classList.add('hidden'), 2600);
}

function renderTopbar() {
  const inRun = G && G.screen !== 'title';
  $('#runstats').classList.toggle('hidden', !inRun);
  $('#btn-deck').classList.toggle('hidden', !inRun);
  if (!inRun) return;
  $('#stat-hp').innerHTML = `<span class="hp">♥ ${G.hp}/${G.maxHp}</span>`;
  $('#stat-gold').innerHTML = `<span class="gold">🪙 ${G.gold} salvage</span>`;
  const floor = G.currentId ? G.map.byId[G.currentId].row + 1 : 0;
  $('#stat-floor').textContent = floor ? `🗼 Floor ${floor} / 9` : '🗼 The shore';
  $('#stat-relics').innerHTML = G.relics.map(id => {
    const r = RELICS.find(x => x.id === id);
    return `<span class="relicpip" title="${r.name} — ${r.text}">${r.icon}</span>`;
  }).join('');
  $('#deck-count').textContent = G.deck.length;
}

// ---------- title ----------
function showTitle() {
  G.screen = 'title'; renderTopbar();
  stage.innerHTML = `
  <div class="screen" id="title-screen">
    <div>
      <h1 class="title">LAST <em>LIGHT</em></h1>
      <p class="subtitle">Keeper of the Drowned Coast — a roguelike deckbuilder.
      The fog is climbing your lighthouse. Draft weather, oil and stubbornness
      into a deck, and silence the Drowned Bell at the top.</p>
    </div>
    <div id="title-art">${titleArt()}</div>
    <div class="howrow">
      <div class="panel howcard"><h3>🗺️ Chart the climb</h3>
        <p>Pick your path up 8 branching floors: fights, elites, rests, shops and strange events. Every road ends at the Bell.</p></div>
      <div class="panel howcard"><h3>🃏 Play the weather</h3>
        <p>3 Energy a turn, 5 cards in hand. Ignite them, drench them, dim them — then read the intent above each foe and answer it.</p></div>
      <div class="panel howcard"><h3>🔔 Keep the light</h3>
        <p>Health, gold, relics and your deck persist between rooms. Die, and the coast goes dark. Win, and dawn breaks.</p></div>
    </div>
    <button class="bigbtn" id="btn-start">▶ &nbsp;Begin the climb</button>
    <p style="color:var(--fog)">Mouse or <span class="kbd">1</span>–<span class="kbd">9</span> play cards ·
      <span class="kbd">Enter</span> ends the turn · <span class="kbd">Esc</span> cancels</p>
  </div>`;
  $('#btn-start').onclick = () => { newRun(); showMap(); };
  $('#btn-start').focus();
}

// ---------- map ----------
function showMap() {
  G.screen = 'map'; G.combat = null; renderTopbar();
  const open = new Set(reachableNodes(G.map, G.currentId));
  const edges = [];
  for (const row of G.map.rows) for (const n of row) for (const toId of n.next) {
    const t = G.map.byId[toId];
    const live = G.currentId === n.id && open.has(toId);
    edges.push(`<line x1="${n.x * 100}%" y1="${n.y * 100}%" x2="${t.x * 100}%" y2="${t.y * 100}%"
      stroke="${live ? '#ffb43a' : '#3d6a8c'}" stroke-width="${live ? 4 : 2.5}"
      stroke-dasharray="${live ? '0' : '7 7'}" opacity="${live ? 1 : 0.65}"/>`);
  }
  const nodes = G.map.rows.flat().map(n => {
    const meta = NODE_META[n.type];
    const cls = ['mapnode', n.type,
      n.done ? 'done' : '', G.currentId === n.id ? 'here' : '',
      open.has(n.id) ? 'open' : 'locked'].join(' ');
    return `<button class="${cls}" data-node="${n.id}" style="left:${n.x * 100}%;top:${n.y * 100}%"
      ${open.has(n.id) ? '' : 'disabled'} title="${meta.label} — floor ${n.row + 1}">
      ${n.done ? '✓' : meta.icon}<small>${meta.label}</small></button>`;
  }).join('');
  stage.innerHTML = `
  <div class="screen">
    <div id="map-head"><h2>🗼 THE ASCENT</h2>
      <span>${G.currentId ? 'Choose the next room. The fog chooses nothing — it just waits.'
                          : 'Choose your first room, Keeper.'}</span></div>
    <div id="mapwrap"><svg id="mapsvg">${edges.join('')}</svg>${nodes}</div>
    <div class="legend">
      <span>⚔️ Fight — draft a card</span><span>👑 Elite — card + relic</span>
      <span>🔥 Rest — heal or upgrade</span><span>🛒 Shop — spend salvage</span>
      <span>❓ Event — the coast is strange</span><span>🔔 Boss — end the run</span>
    </div>
  </div>`;
  stage.querySelectorAll('[data-node]').forEach(btn => {
    btn.onclick = () => enterNode(btn.dataset.node);
  });
}

function enterNode(id) {
  const node = G.map.byId[id];
  G.currentId = id;
  G.floorsClimbed = Math.max(G.floorsClimbed, node.row + 1);
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') startCombat(node);
  else if (node.type === 'rest') showRest(node);
  else if (node.type === 'shop') showShop(node);
  else if (node.type === 'event') showEvent(node);
}
function finishNode(node) {
  node.done = true;
  if (G.hp <= 0) return showEnd(false);
  showMap();
}

// ---------- combat ----------
function encounterFor(node) {
  if (node.type === 'boss') return ENCOUNTERS.boss[0];
  if (node.type === 'elite') return pick(ENCOUNTERS.elite);
  const tier = node.row <= 1 ? 'early' : node.row <= 4 ? 'mid' : 'late';
  return pick(ENCOUNTERS[tier]);
}

function startCombat(node, forcedIds = null) {
  const ids = forcedIds || encounterFor(node);
  const scaleHp = 1 + node.row * 0.045;
  const enemies = ids.map((id, i) => {
    const base = FOES[id];
    const hp = Math.round(ri(base.hp[0], base.hp[1]) * scaleHp);
    return { id, ...base, hp, maxHp: hp, block: 0, str: 0, burn: 0, vuln: 0, weak: 0,
             moveIdx: ri(0, base.moves.length - 1), slot: i };
  });
  G.combat = {
    node, enemies, kind: node.type,
    drawPile: shuffle(G.deck.map(c => ({ ...c, fx: { ...c.fx } }))),
    hand: [], discard: [], exhausted: [],
    energy: 3, maxEnergy: 3, turn: 0, block: 0, str: 0,
    keeperWeak: 0, keeperVuln: 0, retainBlock: false,
    powers: { block: 0, energy: 0, draw: 0 },
    firstAttackUsed: false, selected: null, targetIdx: 0,
    busy: false, over: false, log: [],
  };
  G.screen = 'combat';
  const C = G.combat;
  if (hasRelic('brasskey')) C.block += 6;
  if (hasRelic('drymatches')) C.str += 1;
  log(`⚔️ ${enemies.map(e => e.name).join(' & ')} ${enemies.length > 1 ? 'block' : 'blocks'} the stairs.`);
  beginPlayerTurn(true);
}

function log(msg) {
  const C = G.combat;
  if (!C) return;
  C.log.push(msg);
  if (C.log.length > 7) C.log.shift();
}
const aliveEnemies = () => G.combat.enemies.filter(e => e.hp > 0);

function drawCards(n) {
  const C = G.combat;
  for (let i = 0; i < n; i++) {
    if (C.hand.length >= 10) return;
    if (!C.drawPile.length) {
      if (!C.discard.length) return;
      C.drawPile = shuffle(C.discard); C.discard = [];
      log('🔀 Discard shuffled back into the deck.');
    }
    C.hand.push(C.drawPile.pop());
  }
}

function beginPlayerTurn(first = false) {
  const C = G.combat;
  C.turn++;
  if (!C.retainBlock) C.block = 0;
  C.retainBlock = false;
  C.energy = C.maxEnergy + C.powers.energy + (first && hasRelic('coppercoil') ? 1 : 0);
  if (C.powers.block) C.block += C.powers.block;
  const drawN = 5 + C.powers.draw + (first && hasRelic('seachart') ? 1 : 0);
  drawCards(drawN);
  C.selected = null;
  log(`— Turn ${C.turn}: your move, Keeper.`);
  renderCombat();
}

// damage the keeper deals, after Kindled / Dimmed / Drenched
function keeperDamage(base, target, firstHit = true) {
  const C = G.combat;
  let dmg = base + C.str;
  if (firstHit && !C.firstAttackUsed && hasRelic('whaleoil')) dmg += 4;
  if (C.keeperWeak > 0) dmg = Math.floor(dmg * 0.75);
  if (target && target.vuln > 0) dmg = Math.ceil(dmg * 1.5);
  return Math.max(0, dmg);
}
// damage an enemy deals, after its strength / Dimmed / keeper Drenched
function enemyDamage(e, base) {
  const C = G.combat;
  let dmg = base + e.str;
  if (e.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (C.keeperVuln > 0) dmg = Math.ceil(dmg * 1.5);
  return Math.max(0, dmg);
}

function hurtEnemy(e, raw, { ignoreBlock = false } = {}) {
  let dmg = raw;
  if (!ignoreBlock && e.block > 0) {
    const absorbed = Math.min(e.block, dmg);
    e.block -= absorbed; dmg -= absorbed;
  }
  e.hp -= dmg;
  floatNum(`foe-${e.slot}`, dmg > 0 ? `-${dmg}` : 'Blocked', dmg > 0 ? '' : 'info');
  shakeEl(`foe-${e.slot}`);
  if (e.hp <= 0 && !e.counted) {
    e.counted = true; G.kills++;
    log(`💀 ${e.name} goes dark.`);
    sfx.win();
  }
  return dmg;
}
function hurtKeeper(raw) {
  const C = G.combat;
  let dmg = raw;
  if (C.block > 0) {
    const absorbed = Math.min(C.block, dmg);
    C.block -= absorbed; dmg -= absorbed;
    if (absorbed) sfx.block();
  }
  G.hp -= dmg;
  floatNum('keeper', dmg > 0 ? `-${dmg}` : 'Blocked!', dmg > 0 ? 'hurt' : 'info');
  if (dmg > 0) { shakeEl('keeper'); sfx.hurt(); }
  renderTopbar();
  return dmg;
}
function floatNum(anchorId, text, cls = '') {
  const el = document.getElementById(anchorId);
  if (!el) return;
  const n = document.createElement('div');
  n.className = 'floatnum ' + cls;
  n.textContent = text;
  n.style.left = `${38 + Math.random() * 24}%`;
  n.style.top = '18%';
  el.appendChild(n);
  setTimeout(() => n.remove(), 1100);
}
function shakeEl(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
}

function intentOf(e) { return e.moves[e.moveIdx % e.moves.length]; }
function intentText(e) {
  const m = intentOf(e);
  if (m.kind === 'attack') {
    const per = enemyDamage(e, m.dmg);
    return { icon: '⚔️', main: m.hits ? `${per}×${m.hits}` : `${per}`,
             sub: m.label, calm: false };
  }
  if (m.kind === 'defend') return { icon: '🛡️', main: `+${m.block} Block`, sub: m.label, calm: true };
  if (m.kind === 'buff') return { icon: '⬆️', main: `+${m.str} Strength`, sub: m.label, calm: true };
  const what = m.weak ? `${m.weak} Dimmed` : `${m.vuln} Drenched`;
  return { icon: '🌀', main: what, sub: m.label, calm: false };
}

function cardHtml(card, i, { inHand = false, selected = false } = {}) {
  const C = G.combat;
  const afford = !inHand || card.cost <= C.energy;
  return `<button class="card ${card.rarity} ${selected ? 'selected' : ''} ${afford ? '' : 'unaffordable'}"
      data-card="${card.uid}" data-idx="${i}" title="${card.name} (${card.rarity})">
    <span class="cost">${card.cost}</span>
    ${inHand ? `<span class="key">${i + 1}</span>` : ''}
    <h4>${card.name}</h4>
    <div class="artbox">${card.icon}</div>
    <div class="ctype">${card.type} · ${card.rarity}</div>
    <p>${card.text}</p>
  </button>`;
}

function badgesHtml(list) {
  return `<div class="badges">${list.filter(Boolean).map(b =>
    `<span class="badge ${b.cls || ''}" title="${b.tip || ''}">${b.text}</span>`).join('')}</div>`;
}

function renderCombat() {
  const C = G.combat;
  if (!C) return;
  renderTopbar();
  const needsTarget = C.selected && C.selected.target === 'enemy' && aliveEnemies().length > 1;
  const foes = C.enemies.map(e => {
    if (e.hp <= 0) return `<div class="fighter enemy" id="foe-${e.slot}" style="opacity:.25">
      <div class="art" style="font-size:90px">🕯️</div><div class="fname">${e.name}</div>
      <div class="badges"><span class="badge">extinguished</span></div></div>`;
    const it = intentText(e);
    return `<div class="fighter enemy ${needsTarget ? 'targetable' : ''}" id="foe-${e.slot}" data-foe="${e.slot}">
      <div class="intent ${it.calm ? 'calm' : ''}">${it.icon} ${it.main}<small>${it.sub} — next</small></div>
      <div class="art">${foeArt(e.art, e.scale)}</div>
      <div class="fname">${e.name}</div>
      <div class="hpbar"><i style="transform:scaleX(${Math.max(0, e.hp / e.maxHp)})"></i>
        <b>♥ ${e.hp} / ${e.maxHp}</b></div>
      ${badgesHtml([
        e.block > 0 && { text: `🛡️ ${e.block} Block`, cls: 'block', tip: 'Absorbs damage first' },
        e.str > 0 && { text: `💪 +${e.str} Strength`, cls: 'bad' },
        e.burn > 0 && { text: `🔥 ${e.burn} Ignite`, tip: 'Burns at the start of its turn' },
        e.vuln > 0 && { text: `💧 ${e.vuln} Drenched`, tip: 'Takes 50% more damage' },
        e.weak > 0 && { text: `🌫️ ${e.weak} Dimmed`, cls: 'good', tip: 'Deals 25% less damage' },
      ])}
    </div>`;
  }).join('');
  const keeperBadges = badgesHtml([
    C.block > 0 && { text: `🛡️ ${C.block} Block`, cls: 'block' },
    C.str > 0 && { text: `🔥 ${C.str} Kindled`, cls: 'good', tip: 'Your attacks deal more' },
    C.keeperWeak > 0 && { text: `🌫️ ${C.keeperWeak} Dimmed`, cls: 'bad' },
    C.keeperVuln > 0 && { text: `💧 ${C.keeperVuln} Drenched`, cls: 'bad' },
    C.powers.block > 0 && { text: `🌡️ +${C.powers.block} Block/turn`, cls: 'good' },
    C.powers.energy > 0 && { text: `♾️ +${C.powers.energy} Energy/turn`, cls: 'good' },
  ]);
  const title = C.kind === 'boss' ? '🔔 THE DROWNED BELL'
    : C.kind === 'elite' ? '👑 ELITE — ' + C.enemies[0].name.toUpperCase()
    : '⚔️ ' + C.enemies.map(e => e.name).join(' & ').toUpperCase();
  stage.innerHTML = `
  <div id="combat">
    <div id="combat-head"><h2>${title}</h2><span id="turnpill">Turn ${C.turn}</span></div>
    <div id="log">${C.log.map(l => `<div>${l}</div>`).join('')}</div>
    <div id="arena">
      <div class="fighter" id="keeper">
        <div class="art">${keeperArt()}</div>
        <div class="fname">The Keeper</div>
        <div class="hpbar keeper"><i style="transform:scaleX(${Math.max(0, G.hp / G.maxHp)})"></i>
          <b>♥ ${G.hp} / ${G.maxHp}</b></div>
        ${keeperBadges}
      </div>
      <div style="display:flex;gap:26px;align-items:flex-end">${foes}</div>
    </div>
    <div id="hint">${C.busy ? 'The fog moves…'
      : needsTarget ? `Choose a target for <b>${C.selected.name}</b> — click a foe, or ←/→ + Enter. Esc cancels.`
      : 'Click a card (or press its number). End the turn when the light is spent.'}</div>
    <div id="handbar">
      <div class="pile"><div class="stack">${C.drawPile.length}</div>Draw pile</div>
      <div id="energy"><div class="orb">${C.energy}/${C.maxEnergy}</div><small>ENERGY</small></div>
      <div id="hand">${C.hand.map((c, i) =>
        cardHtml(c, i, { inHand: true, selected: C.selected?.uid === c.uid })).join('')}</div>
      <button class="bigbtn" id="endturn" ${C.busy ? 'disabled' : ''}>End Turn ⏎</button>
      <div class="pile discard"><div class="stack">${C.discard.length}</div>Discard</div>
      <div class="pile exhaust"><div class="stack">${C.exhausted.length}</div>Exhaust</div>
    </div>
  </div>`;
  stage.querySelectorAll('#hand .card').forEach(el => {
    el.onclick = () => clickCard(+el.dataset.idx);
  });
  stage.querySelectorAll('[data-foe]').forEach(el => {
    el.onclick = () => { if (needsTarget) playCard(C.selected, C.enemies[+el.dataset.foe]); };
  });
  $('#endturn').onclick = endTurn;
}

function clickCard(i) {
  const C = G.combat;
  if (!C || C.busy || C.over) return;
  const card = C.hand[i];
  if (!card) return;
  if (card.cost > C.energy) { toast(`Not enough Energy for ${card.name} (needs ${card.cost}).`); return; }
  if (card.target === 'enemy' && aliveEnemies().length > 1) {
    C.selected = C.selected?.uid === card.uid ? null : card;
    C.targetIdx = 0;
    renderCombat();
    return;
  }
  playCard(card, aliveEnemies()[0] || null);
}

function playCard(card, target) {
  const C = G.combat;
  if (!C || C.busy || card.cost > C.energy) return;
  C.energy -= card.cost;
  C.hand = C.hand.filter(c => c.uid !== card.uid);
  C.selected = null;
  const fx = card.fx;
  const targets = fx.aoe ? aliveEnemies() : (target ? [target] : []);
  sfx.play();
  log(`🃏 ${card.name}${targets.length === 1 ? ' → ' + targets[0].name : ''}.`);
  if (fx.dmg) {
    for (const t of targets) {
      for (let h = 0; h < (fx.hits || 1); h++) {
        if (t.hp > 0) hurtEnemy(t, keeperDamage(fx.dmg, t, h === 0));
      }
    }
    C.firstAttackUsed = true;
    sfx.hit();
  }
  for (const t of targets) {
    if (t.hp <= 0) continue;
    if (fx.burn) t.burn += fx.burn + (hasRelic('stormlens') ? 1 : 0);
    if (fx.vuln) t.vuln += fx.vuln;
    if (fx.weak) t.weak += fx.weak;
    if (fx.doubleBurn && t.burn > 0) { t.burn *= 2; log(`🔥 ${t.name}'s Ignite doubles to ${t.burn}!`); }
    if (fx.energyIfBurn && t.burn > 0) { C.energy += fx.energyIfBurn; log('💨 Backdraft feeds the flame: +1 Energy.'); }
  }
  if (fx.block) { C.block += fx.block; sfx.block(); }
  if (fx.str) C.str += fx.str;
  if (fx.heal) { heal(fx.heal, true); floatNum('keeper', `+${fx.heal}`, 'heal'); }
  if (fx.energy) C.energy += fx.energy;
  if (fx.retainBlock) C.retainBlock = true;
  if (fx.powerBlock) C.powers.block += fx.powerBlock;
  if (fx.powerEnergy) C.powers.energy += fx.powerEnergy;
  if (fx.powerDraw) C.powers.draw += fx.powerDraw;
  if (fx.draw) drawCards(fx.draw);
  (fx.exhaust || card.type === 'Power' ? C.exhausted : C.discard).push(card);
  renderCombat();
  checkCombatEnd();
}

function checkCombatEnd() {
  const C = G.combat;
  if (!C || C.over) return false;
  if (G.hp <= 0) { C.over = true; setTimeout(() => showEnd(false), 700); return true; }
  if (aliveEnemies().length === 0) {
    C.over = true;
    setTimeout(() => winCombat(), 650);
    return true;
  }
  return false;
}

function endTurn() {
  const C = G.combat;
  if (!C || C.busy || C.over) return;
  C.busy = true; C.selected = null;
  C.discard.push(...C.hand); C.hand = [];
  renderCombat();
  setTimeout(enemyPhase, 420);
}

function enemyPhase() {
  const C = G.combat;
  if (!C) return;
  let delay = 0;
  for (const e of aliveEnemies()) {
    delay += 620;
    setTimeout(() => {
      if (!G.combat || G.combat.over || G.hp <= 0) return;
      // Ignite burns before the foe can act, through Block
      if (e.burn > 0 && e.hp > 0) {
        log(`🔥 ${e.name} burns for ${e.burn}.`);
        hurtEnemy(e, e.burn, { ignoreBlock: true });
        e.burn = Math.max(0, e.burn - 1);
        renderCombat();
        if (checkCombatEnd()) return;
      }
      if (e.hp <= 0) { renderCombat(); return; }
      e.block = 0;
      const m = intentOf(e);
      log(`${e.name}: ${m.label}.`);
      if (m.kind === 'attack') {
        for (let h = 0; h < (m.hits || 1); h++) hurtKeeper(enemyDamage(e, m.dmg));
        if (m.curse) {
          G.deck.push(makeCard(m.curse));
          log('🥾 Soggy Boots added to your deck. Squish.');
          toast('🥾 Soggy Boots added to your deck!');
        }
      } else if (m.kind === 'defend') { e.block += m.block; sfx.block(); }
      else if (m.kind === 'buff') { e.str += m.str; }
      else if (m.kind === 'debuff') {
        if (m.weak) C.keeperWeak += m.weak;
        if (m.vuln) C.keeperVuln += m.vuln;
      }
      e.moveIdx++;
      renderCombat();
      checkCombatEnd();
    }, delay);
  }
  setTimeout(() => {
    if (!G.combat || checkCombatEnd()) return;
    // statuses tick down at the end of the round
    for (const e of G.combat.enemies) {
      e.vuln = Math.max(0, e.vuln - 1);
      e.weak = Math.max(0, e.weak - 1);
    }
    G.combat.keeperWeak = Math.max(0, G.combat.keeperWeak - 1);
    G.combat.keeperVuln = Math.max(0, G.combat.keeperVuln - 1);
    G.combat.busy = false;
    beginPlayerTurn();
  }, delay + 650);
}

function winCombat() {
  const C = G.combat;
  const node = C.node;
  if (hasRelic('gullfeather')) heal(2, true);
  if (node.type === 'boss') { node.done = true; return showEnd(true); }
  let gold = node.type === 'elite' ? ri(38, 55) : ri(14, 26);
  if (hasRelic('tidecoin')) gold = Math.round(gold * 1.4);
  G.gold += gold;
  const pool = rewardPool();
  const weighted = () => {
    const roll = rng();
    const rarity = node.type === 'elite'
      ? (roll < 0.35 ? 'rare' : roll < 0.8 ? 'uncommon' : 'common')
      : (roll < 0.08 ? 'rare' : roll < 0.42 ? 'uncommon' : 'common');
    return pick(pool.filter(c => c.rarity === rarity));
  };
  const offers = [];
  while (offers.length < 3) {
    const c = weighted();
    if (!offers.some(o => o.id === c.id)) offers.push(makeCard(c.id, rng() < 0.12));
  }
  G.reward = { node, gold, offers, relic: node.type === 'elite' ? randomRelic() : null };
  sfx.coin();
  showReward();
}

// ---------- reward / rest / shop / event ----------
function showReward() {
  G.screen = 'reward'; renderTopbar();
  const R = G.reward;
  stage.innerHTML = `
  <div class="screen"><div class="center-col">
    <h2 class="screen-title">🏆 The stairs are <em>clear</em></h2>
    <p class="story">You salvage <b style="color:var(--amber)">🪙 ${R.gold} salvage</b> from the wreckage.
    ${R.relic ? `And something better: ${R.relic.icon} <b>${R.relic.name}</b> — ${R.relic.text}` : ''}
    Draft one card into your deck, or travel light.</p>
    <div class="pickrow">${R.offers.map((c, i) => cardHtml(c, i)).join('')}</div>
    <button class="ghostbtn" id="skip-reward">Skip — keep the deck lean</button>
  </div></div>`;
  stage.querySelectorAll('.pickrow .card').forEach((el, i) => {
    el.onclick = () => {
      G.deck.push(R.offers[i]);
      toast(`🃏 ${R.offers[i].name} added to your deck (${G.deck.length} cards).`);
      sfx.coin();
      finishNode(R.node);
    };
  });
  $('#skip-reward').onclick = () => finishNode(R.node);
}

function showRest(node) {
  G.screen = 'rest'; renderTopbar();
  const healAmt = Math.round(G.maxHp * (hasRelic('kettle') ? 0.5 : 0.3));
  stage.innerHTML = `
  <div class="screen"><div class="center-col">
    <div style="font-size:84px">🔥</div>
    <h2 class="screen-title">A landing, a kettle, <em>a breath</em></h2>
    <p class="story">The lamp room's little stove still works. Outside, the fog presses
    its face to the glass and waits politely. For now.</p>
    <button class="choicebtn" id="rest-heal"><b>☕ Rest</b> — heal ${healAmt} HP
      <small>Currently ${G.hp}/${G.maxHp} HP.</small></button>
    <button class="choicebtn" id="rest-upgrade"><b>🔧 Tend the lamp</b> — upgrade a card
      <small>Upgraded cards hit harder, block more, or cost less. Forever.</small></button>
    <button class="choicebtn" id="rest-remove"><b>✂️ Trim the deck</b> — remove a card
      <small>A lean deck draws its best cards more often.</small></button>
  </div></div>`;
  $('#rest-heal').onclick = () => { heal(healAmt); finishNode(node); };
  $('#rest-upgrade').onclick = () => chooseCardFromDeck('Upgrade which card?',
    c => !c.upgraded && c.rarity !== 'curse',
    c => {
      const i = G.deck.indexOf(c);
      G.deck[i] = makeCard(c.id, true);
      toast(`🔧 ${G.deck[i].name} — upgraded!`);
      finishNode(node);
    });
  $('#rest-remove').onclick = () => chooseCardFromDeck('Remove which card?', () => true,
    c => {
      G.deck = G.deck.filter(x => x.uid !== c.uid);
      toast(`✂️ ${c.name} removed. Deck: ${G.deck.length} cards.`);
      finishNode(node);
    });
}

function showShop(node) {
  G.screen = 'shop';
  if (!G.shop || G.shop.nodeId !== node.id) {
    const pool = rewardPool();
    const cards = sample(pool, 3).map(c => ({
      card: makeCard(c.id, rng() < 0.15),
      price: c.rarity === 'rare' ? ri(120, 160) : c.rarity === 'uncommon' ? ri(65, 95) : ri(38, 58),
      sold: false,
    }));
    const relicPool = RELICS.filter(r => !hasRelic(r.id));
    G.shop = { nodeId: node.id, cards,
      relic: relicPool.length ? { ...pick(relicPool), price: ri(130, 170), sold: false } : null,
      removalPrice: 75, removed: false, healPrice: 40, healed: false };
  }
  renderShop(node);
}
function renderShop(node) {
  renderTopbar();
  const S = G.shop;
  stage.innerHTML = `
  <div class="screen"><div class="center-col">
    <h2 class="screen-title">🛒 The Wrecker's <em>Stall</em></h2>
    <p class="story">“Salvage for salvage, Keeper. No refunds, no questions,
    and the gull watches the till.” &nbsp;·&nbsp; You hold
    <b style="color:var(--amber)">🪙 ${G.gold}</b>.</p>
    <div class="pickrow">
      ${S.cards.map((item, i) => `<div class="shopitem">
        ${item.sold ? '<div class="card" style="display:grid;place-items:center;font-size:22px">SOLD</div>'
                    : cardHtml(item.card, i)}
        <button class="ghostbtn buy" data-buy="${i}" ${item.sold || G.gold < item.price ? 'disabled' : ''}>
          ${item.sold ? 'Sold' : `Buy · 🪙 ${item.price}`}</button></div>`).join('')}
      ${S.relic ? `<div class="shopitem">
        <div class="card rare" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px">
          <div style="font-size:52px">${S.relic.icon}</div>
          <h4 style="margin:0">${S.relic.name}</h4>
          <p>${S.relic.text}</p><div class="ctype">Relic</div></div>
        <button class="ghostbtn" id="buy-relic" ${S.relic.sold || G.gold < S.relic.price ? 'disabled' : ''}>
          ${S.relic.sold ? 'Sold' : `Buy · 🪙 ${S.relic.price}`}</button></div>` : ''}
    </div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center">
      <button class="ghostbtn" id="shop-remove" ${S.removed || G.gold < S.removalPrice ? 'disabled' : ''}>
        ✂️ Remove a card · 🪙 ${S.removalPrice}</button>
      <button class="ghostbtn" id="shop-heal" ${S.healed || G.gold < S.healPrice || G.hp >= G.maxHp ? 'disabled' : ''}>
        🍵 Hot meal, heal 15 · 🪙 ${S.healPrice}</button>
      <button class="bigbtn" id="shop-leave">Climb on ↑</button>
    </div>
  </div></div>`;
  stage.querySelectorAll('[data-buy]').forEach(btn => {
    btn.onclick = () => {
      const item = S.cards[+btn.dataset.buy];
      if (item.sold || G.gold < item.price) return;
      G.gold -= item.price; item.sold = true;
      G.deck.push(item.card);
      toast(`🃏 ${item.card.name} added to your deck.`);
      sfx.coin(); renderShop(node);
    };
  });
  const rb = $('#buy-relic');
  if (rb) rb.onclick = () => {
    if (S.relic.sold || G.gold < S.relic.price) return;
    G.gold -= S.relic.price; S.relic.sold = true;
    gainRelic(S.relic.id);
    toast(`${S.relic.icon} ${S.relic.name} is yours.`);
    sfx.coin(); renderShop(node);
  };
  $('#shop-remove').onclick = () => chooseCardFromDeck('Remove which card?', () => true, c => {
    G.gold -= S.removalPrice; S.removed = true;
    G.deck = G.deck.filter(x => x.uid !== c.uid);
    toast(`✂️ ${c.name} removed.`);
    renderShop(node);
  });
  $('#shop-heal').onclick = () => {
    G.gold -= S.healPrice; S.healed = true; heal(15); renderShop(node);
  };
  $('#shop-leave').onclick = () => { G.shop = null; finishNode(node); };
}

function showEvent(node) {
  G.screen = 'event'; renderTopbar();
  const ev = G.event?.nodeId === node.id ? G.event.ev : pick(EVENTS);
  G.event = { nodeId: node.id, ev };
  stage.innerHTML = `
  <div class="screen"><div class="center-col">
    <div style="font-size:84px">${ev.icon}</div>
    <h2 class="screen-title">${ev.title}</h2>
    <p class="story">${ev.story}</p>
    <div>${ev.choices.map((ch, i) => `
      <button class="choicebtn" data-choice="${i}" ${ch.cost && G.gold < ch.cost ? 'disabled' : ''}>
        <b>${ch.label}</b>${ch.cost ? ` · 🪙 ${ch.cost}` : ''}<small>${ch.sub}</small>
      </button>`).join('')}</div>
  </div></div>`;
  stage.querySelectorAll('[data-choice]').forEach(btn => {
    btn.onclick = () => {
      const ch = ev.choices[+btn.dataset.choice];
      if (ch.cost) G.gold -= ch.cost;
      applyEventFx(ch.fx, node);
    };
  });
}
function applyEventFx(fx, node) {
  const done = () => { G.event = null; finishNode(node); };
  if (fx.gold) { G.gold += fx.gold; toast(`🪙 +${fx.gold} salvage.`); sfx.coin(); }
  if (fx.heal) heal(fx.heal);
  if (fx.hurt) { G.hp -= fx.hurt; toast(`🩸 The coast takes ${fx.hurt} HP.`); sfx.hurt(); }
  if (fx.relic) { const r = randomRelic(); if (r) toast(`${r.icon} Relic gained: ${r.name}!`); }
  if (fx.card) {
    const pool = rewardPool().filter(c => c.rarity === fx.card);
    const c = makeCard(pick(pool).id);
    G.deck.push(c); toast(`🃏 ${c.name} added to your deck.`);
  }
  if (fx.upgradeRandom) {
    const candidates = G.deck.filter(c => !c.upgraded && c.rarity !== 'curse');
    if (candidates.length) {
      const c = pick(candidates);
      G.deck[G.deck.indexOf(c)] = makeCard(c.id, true);
      toast(`🔧 ${c.name} upgraded by the Ninth Wave.`);
    }
  }
  if (fx.remove) {
    return chooseCardFromDeck('Remove which card?', () => true, c => {
      G.deck = G.deck.filter(x => x.uid !== c.uid);
      toast(`✂️ ${c.name} removed.`);
      done();
    });
  }
  if (G.hp <= 0) return showEnd(false);
  done();
}

// ---------- endings ----------
function showEnd(won) {
  G.screen = 'end'; renderTopbar();
  const mins = Math.max(1, Math.round((Date.now() - G.startedAt) / 60000));
  if (won) sfx.win(); else sfx.lose();
  stage.innerHTML = `
  <div class="screen"><div class="center-col">
    <div style="font-size:96px">${won ? '🌅' : '🌫️'}</div>
    <h2 class="screen-title">${won ? 'DAWN BREAKS — <em>THE LIGHT HOLDS</em>'
                                   : 'THE FOG TAKES <em>THE LIGHT</em>'}</h2>
    <p class="story">${won
      ? 'The Drowned Bell cracks, sighs, and is only a bell again. Ships you will never see '
        + 'turn safely for home. Mackerel the cat approves of you, briefly.'
      : 'Somewhere below, a ship sounds its horn into the white. The next keeper '
        + 'will find your logbook, your kettle, and a deck worth inheriting.'}</p>
    <div class="panel" style="font-size:19px;line-height:1.7;text-align:center">
      Floors climbed <b>${G.floorsClimbed} / 9</b> · Foes extinguished <b>${G.kills}</b> ·
      Deck <b>${G.deck.length} cards</b> · Relics <b>${G.relics.length}</b> ·
      Salvage <b>🪙 ${G.gold}</b> · Time <b>${mins} min</b>
    </div>
    <button class="bigbtn" id="btn-again">↻ &nbsp;${won ? 'Climb again, Keeper' : 'Relight the lamp — new run'}</button>
  </div></div>`;
  $('#btn-again').onclick = () => { newRun(); showMap(); };
  $('#btn-again').focus();
}

// ---------- overlays: deck, picker, help ----------
function openOverlay(html) {
  const o = $('#overlay');
  o.innerHTML = `<div class="panel">${html}</div>`;
  o.classList.remove('hidden');
  o.onclick = e => { if (e.target === o) closeOverlay(); };
  const close = $('#overlay-close');
  if (close) close.onclick = closeOverlay;
}
function closeOverlay() { $('#overlay').classList.add('hidden'); $('#overlay').innerHTML = ''; }

function showDeck() {
  if (!G) return;
  const sorted = [...G.deck].sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name));
  openOverlay(`<h2>🃏 Your deck — ${G.deck.length} cards</h2>
    <div class="deckgrid">${sorted.map((c, i) => cardHtml(c, i)).join('')}</div>
    <p style="text-align:center;margin-top:16px"><button class="bigbtn" id="overlay-close">Close</button></p>`);
}
function chooseCardFromDeck(title, filter, onPick) {
  const candidates = G.deck.filter(filter);
  if (!candidates.length) { toast('No card in your deck fits that.'); return; }
  openOverlay(`<h2>${title}</h2>
    <div class="deckgrid">${candidates.map((c, i) => cardHtml(c, i)).join('')}</div>
    <p style="text-align:center;margin-top:16px"><button class="ghostbtn" id="overlay-close">Never mind</button></p>`);
  $('#overlay').querySelectorAll('.deckgrid .card').forEach((el, i) => {
    el.onclick = () => { closeOverlay(); onPick(candidates[i]); };
  });
}
function showHelp() {
  openOverlay(`<h2>🗼 How to keep the light</h2>
    <ul>
      <li><b>Goal:</b> climb the branching map and defeat <b>The Drowned Bell</b> on floor 9.
          Health, salvage, relics and your deck carry between rooms.</li>
      <li><b>Combat:</b> each turn you draw 5 cards and get 3 Energy. Click a card (or press
          <span class="kbd">1</span>–<span class="kbd">9</span>); targeted cards then ask for a foe.
          <span class="kbd">Enter</span> ends your turn, <span class="kbd">Esc</span> cancels.</li>
      <li><b>Intents:</b> the badge above each foe is exactly what it will do next — plan around it.</li>
      <li><b>Statuses:</b> 🔥 Ignite burns through Block each enemy turn · 💧 Drenched takes +50% damage ·
          🌫️ Dimmed deals 25% less · 🔥 Kindled makes your attacks hit harder ·
          🛡️ Block absorbs damage and fades each turn.</li>
      <li><b>Drafting:</b> after fights, add 1 of 3 cards (or skip). Elites also drop relics.
          Rest to heal or upgrade; shops sell cards, relics, removal and hot meals.</li>
      <li><b>Synergies to hunt:</b> Bucket of Sea → Harpoon; Lamp Oil → Backdraft → The Beam Itself;
          Storm Glass + Sandbags to turtle; Angry Gull loves Kindled.</li>
    </ul>
    <p style="text-align:center;margin-top:14px"><button class="bigbtn" id="overlay-close">Back to the climb</button></p>`);
}
$('#btn-deck').onclick = showDeck;
$('#btn-help').onclick = showHelp;
$('#btn-sound').onclick = e => {
  soundOn = !soundOn;
  e.currentTarget.textContent = `Sound: ${soundOn ? 'on' : 'off'}`;
};

// ---------- keyboard ----------
document.addEventListener('keydown', e => {
  if (!$('#overlay').classList.contains('hidden')) {
    if (e.key === 'Escape') closeOverlay();
    return;
  }
  const C = G?.combat;
  if (G?.screen === 'combat' && C && !C.busy && !C.over) {
    if (/^[1-9]$/.test(e.key)) { clickCard(+e.key - 1); return; }
    if (e.key === 'Escape' && C.selected) { C.selected = null; renderCombat(); return; }
    if (C.selected && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      const alive = aliveEnemies();
      C.targetIdx = (C.targetIdx + (e.key === 'ArrowRight' ? 1 : -1) + alive.length) % alive.length;
      toast(`Target: ${alive[C.targetIdx].name} — Enter to play ${C.selected.name}.`);
      return;
    }
    if (e.key === 'Enter') {
      if (C.selected) playCard(C.selected, aliveEnemies()[C.targetIdx] || aliveEnemies()[0]);
      else endTurn();
    }
  } else if (e.key === 'Enter' && G?.screen === 'title') {
    newRun(); showMap();
  }
});

// ---------- boot + screenshot staging (?shot=combat|map|reward|shop) ----------
function stageShot(kind) {
  newRun();
  // a mid-run keeper: drafted cards, relics, some wear
  G.deck.push(makeCard('oil'), makeCard('drench'), makeCard('gale', true),
              makeCard('foghorn'), makeCard('lens'), makeCard('kerosene'));
  gainRelic('brasskey'); gainRelic('stormlens'); gainRelic('gullfeather');
  G.hp = 54; G.gold = 137;
  if (kind === 'map') {
    const path = [G.map.rows[0][1], null, null, null];
    G.currentId = path[0].id; path[0].done = true;
    for (let r = 1; r <= 3; r++) {
      const nextId = G.map.byId[G.currentId].next[0];
      const node = G.map.byId[nextId];
      node.done = r < 3;
      G.currentId = node.id;
    }
    G.floorsClimbed = 4;
    showMap();
  } else if (kind === 'reward') {
    const node = G.map.rows[2][0];
    G.currentId = node.id; G.floorsClimbed = 3;
    G.reward = { node, gold: 24, relic: null,
      offers: [makeCard('backdraft'), makeCard('sunrise'), makeCard('tidewall', true)] };
    showReward();
  } else if (kind === 'shop') {
    const node = G.map.rows[2].find(n => n.type === 'shop') || G.map.rows[2][1];
    node.type = 'shop';
    G.currentId = node.id; G.floorsClimbed = 3;
    showShop(node);
  } else { // combat: the cover shot — hand, energy, intents, statuses
    const node = G.map.rows[4][0];
    G.currentId = node.id; G.floorsClimbed = 5;
    startCombat(node, ['crab', 'jelly']);
    const C = G.combat;
    C.turn = 3; C.block = 11; C.str = 1; C.energy = 3;
    C.enemies[0].hp = 19; C.enemies[0].burn = 4; C.enemies[0].vuln = 2;
    C.enemies[0].moveIdx = 1; // Snap 8
    C.enemies[1].hp = 22; C.enemies[1].weak = 1;
    C.enemies[1].moveIdx = 1; // Tentacle Lash 8
    C.hand = [makeCard('flare'), makeCard('oil'), makeCard('shutter'),
              makeCard('gale', true), makeCard('drench')];
    C.discard = [makeCard('trim'), makeCard('flare')];
    C.log = ['⚔️ Lantern Crab & Chandelier Jelly block the stairs.',
             '🃏 Lamp Oil → Lantern Crab.', '🔥 Lantern Crab burns for 4.',
             '— Turn 3: your move, Keeper.'];
    renderCombat();
  }
}

const shot = params.get('shot');
if (shot) stageShot(shot);
else { newRun(); showTitle(); }
