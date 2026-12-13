// Enemies of the Drowned Coast, relics the keeper can salvage, and the
// strange little events between floors. Intent moves cycle in order with
// a little jitter, so the icon above a foe is a promise you can plan on.
export const FOES = {
  gull:      { name:'Knife Gull',        hp:[14,18], art:'gull',   scale:1,
    moves:[{kind:'attack',dmg:5,label:'Peck'},{kind:'attack',dmg:3,hits:2,label:'Flurry'},
           {kind:'buff',str:2,label:'Screech'}] },
  crab:      { name:'Lantern Crab',      hp:[22,28], art:'crab',   scale:1,
    moves:[{kind:'defend',block:8,label:'Shell Up'},{kind:'attack',dmg:8,label:'Snap'},
           {kind:'attack',dmg:6,label:'Sidestep Claw'}] },
  eel:       { name:'Cable Eel',         hp:[18,24], art:'eel',    scale:1,
    moves:[{kind:'attack',dmg:7,label:'Arc Bite'},{kind:'debuff',weak:1,label:'Static Hiss'},
           {kind:'attack',dmg:4,hits:2,label:'Twin Spark'}] },
  smuggler:  { name:'Fog Smuggler',      hp:[26,33], art:'smuggler', scale:1,
    moves:[{kind:'attack',dmg:9,label:'Gaff Hook'},{kind:'defend',block:10,label:'Hide in Fog'},
           {kind:'attack',dmg:6,label:'Throw Soggy Boots',curse:'soggy'}] },
  jelly:     { name:'Chandelier Jelly',  hp:[20,26], art:'jelly',  scale:1,
    moves:[{kind:'debuff',vuln:1,label:'Sting Spray'},{kind:'attack',dmg:8,label:'Tentacle Lash'},
           {kind:'buff',str:2,label:'Glow Brighter'}] },
  barnacle:  { name:'Barnacle Knight',   hp:[38,46], art:'knight', scale:1.08, elite:true,
    moves:[{kind:'defend',block:14,label:'Reef Aegis'},{kind:'attack',dmg:13,label:'Coral Lance'},
           {kind:'attack',dmg:7,hits:2,label:'Twin Tides'}] },
  widow:     { name:'The Tide Widow',    hp:[44,52], art:'widow',  scale:1.08, elite:true,
    moves:[{kind:'debuff',weak:2,label:'Mourning Veil'},{kind:'attack',dmg:15,label:'Drowning Grasp'},
           {kind:'buff',str:3,label:'Sing to the Sea'}] },
  bell:      { name:'The Drowned Bell',  hp:[96,96], art:'bell',   scale:1.35, boss:true,
    moves:[{kind:'attack',dmg:12,label:'Toll'},{kind:'debuff',vuln:2,label:'Funeral Peal'},
           {kind:'attack',dmg:6,hits:3,label:'Triple Toll'},{kind:'buff',str:2,label:'Rise, Rise'},
           {kind:'attack',dmg:18,label:'The Last Note'}] },
};

export const ENCOUNTERS = {
  early: [['gull'],['crab'],['gull','gull'],['eel'],['jelly']],
  mid:   [['smuggler'],['crab','gull'],['eel','jelly'],['smuggler','gull'],['crab','eel']],
  late:  [['smuggler','jelly'],['crab','crab'],['eel','smuggler'],['jelly','jelly','gull']],
  elite: [['barnacle'],['widow']],
  boss:  [['bell']],
};

export const RELICS = [
  { id:'brasskey',  icon:'🗝️', name:'Brass Key',      text:'Start each combat with 6 Block.' },
  { id:'whaleoil',  icon:'🐋', name:'Whale-Oil Flask', text:'Your first Attack each combat deals +4 damage.' },
  { id:'seachart',  icon:'🗺️', name:'Sea Chart',      text:'Draw 1 extra card on turn 1.' },
  { id:'coppercoil',icon:'🧲', name:'Copper Coil',    text:'Gain 1 Energy on turn 1.' },
  { id:'gullfeather',icon:'🪶',name:'Gull Feather',   text:'Heal 2 HP after every combat.' },
  { id:'ironheart', icon:'⚓', name:'Iron Anchor',    text:'+8 Max HP. (Heals 8 now.)' },
  { id:'tidecoin',  icon:'🪙', name:'Tide Coin',      text:'Enemies drop 40% more salvage.' },
  { id:'stormlens', icon:'🔮', name:'Storm Lens',     text:'Ignite you apply is +1.' },
  { id:'drymatches',icon:'🧯', name:'Dry Matches',    text:'Start each combat with 1 Kindled.' },
  { id:'kettle',    icon:'🫖', name:"Keeper's Kettle", text:'Resting heals 50% instead of 30%.' },
];

export const EVENTS = [
  { id:'wreck', title:'A Wreck on the Rocks', icon:'🚢',
    story:'A mail boat has folded itself around the reef. Something glints in the hold, and the tide is already coming back for the rest.',
    choices:[
      { label:'Wade in and grab it', sub:'Gain a random relic. Take 6 damage from the rocks.',
        fx:{ relic:true, hurt:6 } },
      { label:'Salvage the dry crates', sub:'Gain 45 salvage.', fx:{ gold:45 } },
      { label:'Light a flare for the crew', sub:'Heal 8 HP. It feels right.', fx:{ heal:8 } },
    ] },
  { id:'cat', title:'The Lighthouse Cat', icon:'🐈‍⬛',
    story:'Mackerel, the tower cat, has dragged something up the stairs and is sitting on it with enormous pride.',
    choices:[
      { label:'Trade a fish for it', sub:'Add a random uncommon card to your deck.', fx:{ card:'uncommon' } },
      { label:'Scratch behind the ears', sub:'Heal 10 HP. Purring is medicine.', fx:{ heal:10 } },
      { label:'Check her other stash', sub:'Remove a card from your deck.', fx:{ remove:true } },
    ] },
  { id:'shrine', title:'Shrine of the Ninth Wave', icon:'🌊',
    story:'Nine stones, nine shells, one candle that has no business still burning. The sea is listening, briefly.',
    choices:[
      { label:'Offer 40 salvage', sub:'Upgrade a random card.', cost:40, fx:{ upgradeRandom:true } },
      { label:'Offer your warmth', sub:'Take 5 damage. Gain 1 max Energy this run… no — gain a relic.',
        fx:{ hurt:5, relic:true } },
      { label:'Bow and climb on', sub:'Nothing happens. The candle approves.', fx:{} },
    ] },
  { id:'tidepool', title:'A Tide Pool Full of Stars', icon:'⭐',
    story:'The pool holds the whole sky, upside down and patient. Your reflection looks braver than you feel.',
    choices:[
      { label:'Drink the starlight', sub:'Heal 14 HP.', fx:{ heal:14 } },
      { label:'Bottle it for later', sub:'Add False Sunrise… if the sky agrees. (Random rare card.)',
        fx:{ card:'rare' } },
      { label:'Stir it with a stick', sub:'Gain 30 salvage in lost coins.', fx:{ gold:30 } },
    ] },
];
