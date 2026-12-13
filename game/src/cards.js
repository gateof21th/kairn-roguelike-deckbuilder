// Card pool for Last Light. fx is a small effect vocabulary the combat
// engine interprets: dmg/hits, block, draw, energy, burn (damage each
// enemy turn), drenched (takes +50% damage), dimmed (deals 25% less),
// kindled (bonus damage), heal, thorns, retainBlock, exhaust.
export const CARDS = [
  // ---- starting deck ----
  { id:'flare', name:'Flare', cost:1, type:'Attack', rarity:'starter', icon:'🔆', target:'enemy',
    text:'Deal <b>6</b> damage.', fx:{ dmg:6 }, up:{ text:'Deal <b>9</b> damage.', fx:{ dmg:9 } } },
  { id:'shutter', name:'Iron Shutter', cost:1, type:'Skill', rarity:'starter', icon:'🛡️', target:'self',
    text:'Gain <b>5</b> Block.', fx:{ block:5 }, up:{ text:'Gain <b>8</b> Block.', fx:{ block:8 } } },
  { id:'trim', name:'Trim the Wick', cost:0, type:'Skill', rarity:'starter', icon:'🕯️', target:'self',
    text:'Gain <b>3</b> Block. Draw <b>1</b>.', fx:{ block:3, draw:1 },
    up:{ text:'Gain <b>5</b> Block. Draw <b>1</b>.', fx:{ block:5, draw:1 } } },
  // ---- common ----
  { id:'gale', name:'Gale Slap', cost:1, type:'Attack', rarity:'common', icon:'🌬️', target:'enemy',
    text:'Deal <b>4</b> damage twice.', fx:{ dmg:4, hits:2 },
    up:{ text:'Deal <b>6</b> damage twice.', fx:{ dmg:6, hits:2 } } },
  { id:'oil', name:'Lamp Oil', cost:1, type:'Attack', rarity:'common', icon:'🫗', target:'enemy',
    text:'Deal <b>3</b> damage. Apply <b>3</b> Ignite.', fx:{ dmg:3, burn:3 },
    up:{ text:'Deal <b>5</b> damage. Apply <b>4</b> Ignite.', fx:{ dmg:5, burn:4 } } },
  { id:'drench', name:'Bucket of Sea', cost:1, type:'Skill', rarity:'common', icon:'🪣', target:'enemy',
    text:'Apply <b>2</b> Drenched.', fx:{ vuln:2 },
    up:{ text:'Apply <b>3</b> Drenched. Draw <b>1</b>.', fx:{ vuln:3, draw:1 } } },
  { id:'foghorn', name:'Foghorn Blast', cost:1, type:'Attack', rarity:'common', icon:'📯', target:'all',
    text:'Deal <b>5</b> damage to ALL enemies.', fx:{ dmg:5, aoe:true },
    up:{ text:'Deal <b>8</b> damage to ALL enemies.', fx:{ dmg:8, aoe:true } } },
  { id:'oilskin', name:'Oilskin Coat', cost:1, type:'Skill', rarity:'common', icon:'🧥', target:'self',
    text:'Gain <b>8</b> Block.', fx:{ block:8 }, up:{ text:'Gain <b>11</b> Block.', fx:{ block:11 } } },
  { id:'match', name:'Strike a Match', cost:0, type:'Skill', rarity:'common', icon:'🔥', target:'self',
    text:'Gain <b>1</b> Energy. <span class="kw">Exhaust.</span>', fx:{ energy:1, exhaust:true },
    up:{ text:'Gain <b>2</b> Energy. <span class="kw">Exhaust.</span>', fx:{ energy:2, exhaust:true } } },
  { id:'logbook', name:'Logbook', cost:1, type:'Skill', rarity:'common', icon:'📖', target:'self',
    text:'Draw <b>2</b> cards.', fx:{ draw:2 }, up:{ text:'Draw <b>3</b> cards.', fx:{ draw:3 } } },
  { id:'hook', name:'Boat Hook', cost:1, type:'Attack', rarity:'common', icon:'🪝', target:'enemy',
    text:'Deal <b>7</b> damage. Apply <b>1</b> Dimmed.', fx:{ dmg:7, weak:1 },
    up:{ text:'Deal <b>10</b> damage. Apply <b>2</b> Dimmed.', fx:{ dmg:10, weak:2 } } },
  { id:'sandbag', name:'Sandbags', cost:2, type:'Skill', rarity:'common', icon:'🧱', target:'self',
    text:'Gain <b>14</b> Block.', fx:{ block:14 }, up:{ text:'Gain <b>18</b> Block.', fx:{ block:18 } } },
  { id:'embers', name:'Pocket Embers', cost:0, type:'Attack', rarity:'common', icon:'✨', target:'enemy',
    text:'Deal <b>3</b> damage.', fx:{ dmg:3 }, up:{ text:'Deal <b>5</b> damage.', fx:{ dmg:5 } } },
  { id:'tea', name:'Strong Tea', cost:1, type:'Skill', rarity:'common', icon:'🍵', target:'self',
    text:'Heal <b>4</b>. <span class="kw">Exhaust.</span>', fx:{ heal:4, exhaust:true },
    up:{ text:'Heal <b>7</b>. <span class="kw">Exhaust.</span>', fx:{ heal:7, exhaust:true } } },
  // ---- uncommon ----
  { id:'lens', name:'Polished Lens', cost:1, type:'Power', rarity:'uncommon', icon:'🔍', target:'self',
    text:'Gain <b>1</b> Kindled.', fx:{ str:1, exhaust:true },
    up:{ text:'Gain <b>2</b> Kindled.', fx:{ str:2, exhaust:true } } },
  { id:'stormglass', name:'Storm Glass', cost:1, type:'Power', rarity:'uncommon', icon:'🌡️', target:'self',
    text:'At the start of your turn, gain <b>3</b> Block.', fx:{ powerBlock:3, exhaust:true },
    up:{ text:'At the start of your turn, gain <b>5</b> Block.', fx:{ powerBlock:5, exhaust:true } } },
  { id:'backdraft', name:'Backdraft', cost:2, type:'Attack', rarity:'uncommon', icon:'💨', target:'enemy',
    text:'Deal <b>12</b> damage. If the target is Ignited, gain <b>1</b> Energy.',
    fx:{ dmg:12, energyIfBurn:1 },
    up:{ text:'Deal <b>16</b> damage. If the target is Ignited, gain <b>1</b> Energy.',
         fx:{ dmg:16, energyIfBurn:1 } } },
  { id:'squall', name:'Squall Line', cost:2, type:'Attack', rarity:'uncommon', icon:'⛈️', target:'all',
    text:'Deal <b>7</b> damage and apply <b>1</b> Dimmed to ALL enemies.',
    fx:{ dmg:7, aoe:true, weak:1 },
    up:{ text:'Deal <b>10</b> damage and apply <b>1</b> Dimmed to ALL enemies.',
         fx:{ dmg:10, aoe:true, weak:1 } } },
  { id:'keeperstep', name:"Keeper's Step", cost:1, type:'Skill', rarity:'uncommon', icon:'🥾', target:'self',
    text:'Gain <b>6</b> Block. Draw <b>1</b>.', fx:{ block:6, draw:1 },
    up:{ text:'Gain <b>9</b> Block. Draw <b>1</b>.', fx:{ block:9, draw:1 } } },
  { id:'kerosene', name:'Kerosene Kiss', cost:1, type:'Attack', rarity:'uncommon', icon:'🧨', target:'enemy',
    text:'Apply <b>6</b> Ignite.', fx:{ burn:6 },
    up:{ text:'Apply <b>9</b> Ignite.', fx:{ burn:9 } } },
  { id:'tidewall', name:'Tide Wall', cost:2, type:'Skill', rarity:'uncommon', icon:'🌊', target:'self',
    text:'Gain <b>10</b> Block. Your Block does not fade next turn.',
    fx:{ block:10, retainBlock:true },
    up:{ text:'Gain <b>14</b> Block. Your Block does not fade next turn.',
         fx:{ block:14, retainBlock:true } } },
  { id:'gull', name:'Angry Gull', cost:1, type:'Attack', rarity:'uncommon', icon:'🕊️', target:'enemy',
    text:'Deal <b>3</b> damage <b>3</b> times.', fx:{ dmg:3, hits:3 },
    up:{ text:'Deal <b>4</b> damage <b>3</b> times.', fx:{ dmg:4, hits:3 } } },
  { id:'secondwind', name:'Second Wind', cost:1, type:'Skill', rarity:'uncommon', icon:'🍃', target:'self',
    text:'Draw <b>2</b>. Gain <b>1</b> Energy. <span class="kw">Exhaust.</span>',
    fx:{ draw:2, energy:1, exhaust:true },
    up:{ cost:0, text:'Draw <b>2</b>. Gain <b>1</b> Energy. <span class="kw">Exhaust.</span>',
         fx:{ draw:2, energy:1, exhaust:true } } },
  { id:'brine', name:'Brine in the Eyes', cost:0, type:'Skill', rarity:'uncommon', icon:'🧂', target:'enemy',
    text:'Apply <b>2</b> Dimmed. <span class="kw">Exhaust.</span>', fx:{ weak:2, exhaust:true },
    up:{ text:'Apply <b>3</b> Dimmed. <span class="kw">Exhaust.</span>', fx:{ weak:3, exhaust:true } } },
  { id:'harpoon', name:'Harpoon', cost:2, type:'Attack', rarity:'uncommon', icon:'🔱', target:'enemy',
    text:'Deal <b>14</b> damage.', fx:{ dmg:14 }, up:{ text:'Deal <b>19</b> damage.', fx:{ dmg:19 } } },
  // ---- rare ----
  { id:'sunrise', name:'False Sunrise', cost:3, type:'Attack', rarity:'rare', icon:'🌅', target:'all',
    text:'Deal <b>16</b> damage to ALL enemies. Apply <b>3</b> Ignite to ALL.',
    fx:{ dmg:16, aoe:true, burn:3 },
    up:{ text:'Deal <b>21</b> damage to ALL enemies. Apply <b>4</b> Ignite to ALL.',
         fx:{ dmg:21, aoe:true, burn:4 } } },
  { id:'eternal', name:'Eternal Flame', cost:2, type:'Power', rarity:'rare', icon:'♾️', target:'self',
    text:'At the start of your turn, gain <b>1</b> Energy and draw <b>1</b>.',
    fx:{ powerEnergy:1, powerDraw:1, exhaust:true },
    up:{ cost:1, text:'At the start of your turn, gain <b>1</b> Energy and draw <b>1</b>.',
         fx:{ powerEnergy:1, powerDraw:1, exhaust:true } } },
  { id:'lighthousebeam', name:'The Beam Itself', cost:2, type:'Attack', rarity:'rare', icon:'🗼', target:'enemy',
    text:'Deal <b>10</b> damage. Double the target\'s Ignite.',
    fx:{ dmg:10, doubleBurn:true },
    up:{ text:'Deal <b>14</b> damage. Double the target\'s Ignite.',
         fx:{ dmg:14, doubleBurn:true } } },
  { id:'dawnchorus', name:'Dawn Chorus', cost:1, type:'Skill', rarity:'rare', icon:'🐦', target:'self',
    text:'Heal <b>6</b>. Draw <b>2</b>. <span class="kw">Exhaust.</span>',
    fx:{ heal:6, draw:2, exhaust:true },
    up:{ text:'Heal <b>9</b>. Draw <b>2</b>. <span class="kw">Exhaust.</span>',
         fx:{ heal:9, draw:2, exhaust:true } } },
  { id:'ironbell', name:'Iron Bell Toll', cost:2, type:'Skill', rarity:'rare', icon:'🔔', target:'all',
    text:'Apply <b>2</b> Drenched and <b>2</b> Dimmed to ALL enemies.',
    fx:{ aoe:true, vuln:2, weak:2 },
    up:{ cost:1, text:'Apply <b>2</b> Drenched and <b>2</b> Dimmed to ALL enemies.',
         fx:{ aoe:true, vuln:2, weak:2 } } },
  // ---- curse / status (added by enemies & events) ----
  { id:'soggy', name:'Soggy Boots', cost:1, type:'Skill', rarity:'curse', icon:'🥾', target:'self',
    text:'Gain <b>2</b> Block. It squelches.', fx:{ block:2 },
    up:{ text:'Gain <b>2</b> Block. It squelches.', fx:{ block:2 } } },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));
export const STARTER_DECK = ['flare','flare','flare','flare','flare',
  'shutter','shutter','shutter','shutter','trim'];

export function makeCard(id, upgraded = false) {
  const base = CARD_BY_ID[id];
  const c = { ...base, fx: { ...base.fx }, upgraded, uid: Math.random().toString(36).slice(2, 9) };
  if (upgraded && base.up) {
    if (base.up.cost !== undefined) c.cost = base.up.cost;
    if (base.up.text) c.text = base.up.text;
    if (base.up.fx) c.fx = { ...base.up.fx };
    c.name = base.name + '+';
  }
  return c;
}

export function rewardPool() {
  return CARDS.filter(c => ['common','uncommon','rare'].includes(c.rarity));
}
