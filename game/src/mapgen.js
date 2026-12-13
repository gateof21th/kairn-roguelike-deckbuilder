// The ascent: 8 branching floors of rooms ending at the Drowned Bell.
// Every node links to 1-2 nodes on the next floor near its column, and
// every next-floor node is guaranteed at least one incoming path.
export const NODE_META = {
  fight: { icon:'⚔️', label:'Fight' },
  elite: { icon:'👑', label:'Elite' },
  rest:  { icon:'🔥', label:'Rest' },
  shop:  { icon:'🛒', label:'Shop' },
  event: { icon:'❓', label:'Event' },
  boss:  { icon:'🔔', label:'The Bell' },
};

const ROW_PLANS = [
  ['fight','fight','fight'],
  ['fight','event','fight'],
  ['fight','shop','fight','event'],
  ['elite','fight','rest','fight'],
  ['fight','event','elite','shop'],
  ['fight','rest','fight','event'],
  ['elite','shop','fight'],
  ['rest','rest'],
];

export function generateMap(rng) {
  const rows = [];
  ROW_PLANS.forEach((plan, r) => {
    const shuffled = [...plan].sort(() => rng() - 0.5);
    // row 0 stays all fights; the pre-boss row stays rests
    const types = (r === 0 || r === ROW_PLANS.length - 1) ? plan : shuffled;
    rows.push(types.map((type, i) => ({
      id: `n${r}-${i}`, row: r, col: i, type,
      x: types.length === 1 ? 0.5 : 0.14 + (0.72 * i) / (types.length - 1) + (rng() - 0.5) * 0.05,
      y: 0.94 - (r / ROW_PLANS.length) * 0.86,
      next: [], done: false,
    })));
  });
  const boss = { id:'boss', row: ROW_PLANS.length, col: 0, type:'boss',
    x: 0.5, y: 0.055, next: [], done: false };
  const all = [...rows, [boss]];
  for (let r = 0; r < all.length - 1; r++) {
    const cur = all[r], nxt = all[r + 1];
    for (const node of cur) {
      const near = [...nxt].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(near[0].id);
      if (near[1] && rng() < 0.55 && Math.abs(near[1].x - node.x) < 0.42) node.next.push(near[1].id);
    }
    // guarantee every next node is reachable from somewhere
    for (const target of nxt) {
      if (!cur.some(n => n.next.includes(target.id))) {
        const closest = [...cur].sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        closest.next.push(target.id);
      }
    }
  }
  const byId = {};
  for (const row of all) for (const n of row) byId[n.id] = n;
  return { rows: all, byId, bossId: 'boss' };
}

export function reachableNodes(map, currentId) {
  if (!currentId) return map.rows[0].map(n => n.id);
  return map.byId[currentId]?.next ?? [];
}
