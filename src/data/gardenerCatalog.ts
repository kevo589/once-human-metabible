export interface GardenerUnit {
  key: string; // map category key; '' when the map does not track its drop
  name: string;
  role: string;
  does: string;
  from: string;
  drop: string;
  icon: string; // icon file key in public/assets/images/biomech
}

export interface GardenerTool {
  name: string;
  what: string;
}

// Effects from the 3.0.6 patch notes (16 Sep 2026) and OH-Hub (3.1.2); drop odds from TH.GL.
export const HOME_UNITS: GardenerUnit[] = [
  { key: 'bio-digger', icon: 'bio-digger', name: 'Digger', role: 'Mine', does: 'Mines ore where you place it.', from: 'Digger, Forged Digger', drop: '80%' },
  { key: 'bio-scorcher', icon: 'bio-scorcher', name: 'Scorcher', role: 'Smelt', does: 'A living furnace. Smelts 3 at a time.', from: 'The Scorcher (elite)', drop: '80%' },
  { key: 'bio-morphic', icon: 'bio-morphic', name: 'Morphic', role: 'Farm', does: 'Grows seeds and crops by itself.', from: 'Dream Zone Trace Box', drop: '80%' },
];

export const FIGHT_UNITS: GardenerUnit[] = [
  { key: 'bio-agent', icon: 'bio-agent', name: 'Agent', role: 'Attack', does: 'Shoots the nearest enemy. More Agents hit harder.', from: 'Agent', drop: '100%*' },
  { key: 'bio-balloon', icon: 'bio-balloon', name: 'Balloon', role: 'Taunt', does: 'Pulls enemies in, then explodes.', from: 'Senior Employee', drop: '100%*' },
  { key: 'bio-watcher', icon: 'bio-watcher', name: 'Watcher', role: 'Stop', does: 'Turns one enemy to stone.', from: 'Watcher', drop: '100%*' },
  { key: 'bio-rainfall', icon: 'bio-rainfall', name: 'Rainfall Reaper', role: 'Buff', does: 'Boosts your Status damage.', from: 'Rainfall Reaper (elite)', drop: '50%*' },
  { key: '', icon: 'bio-flare', name: 'Flare Bulbfly', role: 'Buff', does: 'Boosts your Weapon damage.', from: 'Flare Bulbfly', drop: '?' },
  { key: 'bio-portal', icon: 'bio-portal', name: 'Portal', role: 'Move', does: 'Shoot it to teleport to it.', from: 'Portal', drop: '100%' },
];

export const GARDENER_TOOLS: GardenerTool[] = [
  { name: 'Environment Detector', what: 'Hold it to see how rich the soil is.' },
  { name: 'Portable Planter Box', what: 'Carries fight units. Wears out, and its plants go with it.' },
  { name: 'Greenhouse Core', what: 'Light and water for planters. Needs 15W.' },
  { name: 'Seed Box', what: 'Leave ripe fruit in it for extra seeds.' },
  { name: 'Soil Solution', what: '+10 soil fertility. 2 Fertilizer, 5 Spoiled Food, 3 Purified Water.' },
];
