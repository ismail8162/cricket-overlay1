const KEY = 'criccast.match.v1';
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('criccast-live') : null;
const blankInnings = (battingTeamId = 'a', bowlingTeamId = 'b') => ({ battingTeamId, bowlingTeamId, runs: 0, wickets: 0, legalBalls: 0, extras: { wide: 0, noBall: 0, bye: 0, legBye: 0 }, batters: {}, bowlers: {}, striker: '', nonStriker: '', bowler: '', deliveries: [] });
const squad = names => names.map((name, index) => ({ id: `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${index}`, name, captain: index === 0, keeper: index === 1 }));
const defaultMatch = () => ({ id: crypto.randomUUID?.() || `match_${Date.now()}`, meta: { tournament: 'Local Cricket', oversLimit: 20, status: 'setup', toss: '' }, teams: [{ id: 'a', name: 'Azhar XI', short: 'AZH', logo: '' }, { id: 'b', name: 'Kasur Kings', short: 'KAS', logo: '' }], rosters: { a: squad(['A. Khan', 'M. Ali', 'H. Raza', 'S. Ahmed']), b: squad(['R. Malik', 'F. Shah', 'I. Khan', 'A. Noor']) }, innings: [blankInnings()], activeInnings: 0, history: [], highlight: null, updatedAt: new Date().toISOString() });
let state;
try { state = JSON.parse(localStorage.getItem(KEY)) || defaultMatch(); } catch { state = defaultMatch(); }
// Upgrade saved matches created before squad roles were introduced.
for (const teamId of ['a', 'b']) if (state.rosters?.[teamId]?.some(player => typeof player === 'string')) state.rosters[teamId] = squad(state.rosters[teamId]);
const MatchStore = {
  get: () => structuredClone(state),
  save(next) { state = structuredClone(next); state.updatedAt = new Date().toISOString(); localStorage.setItem(KEY, JSON.stringify(state)); channel?.postMessage(state); window.dispatchEvent(new Event('criccast:update')); },
  reset() { this.save(defaultMatch()); },
  subscribe(fn) { window.addEventListener('criccast:update', fn); channel?.addEventListener('message', e => { state = e.data; localStorage.setItem(KEY, JSON.stringify(state)); fn(); }); }
};
