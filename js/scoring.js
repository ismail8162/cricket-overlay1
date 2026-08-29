const Scoring = {
  inn(match) { return match.innings[match.activeInnings]; },
  overs(balls) { return `${Math.floor(balls / 6)}.${balls % 6}`; },
  batter(inn, name) { if (!inn.batters[name]) inn.batters[name] = { runs: 0, balls: 0, fours: 0, sixes: 0 }; return inn.batters[name]; },
  bowler(inn, name) { if (!inn.bowlers[name]) inn.bowlers[name] = { balls: 0, runs: 0, wickets: 0, maidens: 0 }; return inn.bowlers[name]; },
  snapshot(match) { const copy = structuredClone(match); copy.history = []; return copy; },
  swap(inn) { [inn.striker, inn.nonStriker] = [inn.nonStriker, inn.striker]; },
  delivery(match, { runs = 0, extra = null, wicket = false }) {
    if (match.meta.status === 'FINISHED') return false;
    match.history.push(this.snapshot(match));
    const inn = this.inn(match), striker = this.batter(inn, inn.striker), bowler = this.bowler(inn, inn.bowler);
    const illegal = extra === 'wide' || extra === 'noBall'; const legal = !illegal;
    let total = runs;
    if (extra === 'wide' || extra === 'noBall') { total += 1; inn.extras[extra]++; }
    if (extra === 'bye' || extra === 'legBye') inn.extras[extra] += runs;
    inn.runs += total; bowler.runs += (extra === 'bye' || extra === 'legBye') ? 0 : total;
    if (legal) { inn.legalBalls++; bowler.balls++; if (!extra || extra === 'noBall') { striker.balls++; if (!extra) striker.runs += runs; } }
    if (!extra) { if (runs === 4) striker.fours++; if (runs === 6) striker.sixes++; }
    if (wicket) { inn.wickets++; bowler.wickets++; }
    const label = wicket ? 'W' : extra === 'wide' ? `${runs + 1}wd` : extra === 'noBall' ? `${runs + 1}nb` : extra === 'bye' ? `${runs}b` : extra === 'legBye' ? `${runs}lb` : String(runs);
    inn.deliveries.push({ label, runs: total, extra, wicket, legal, over: this.overs(inn.legalBalls), id: Date.now() });
    if ((runs % 2 === 1 && extra !== 'wide') || (extra === 'wide' && runs % 2 === 1)) this.swap(inn);
    if (legal && inn.legalBalls % 6 === 0) this.swap(inn);
    match.meta.status = 'live'; match.highlight = wicket ? { type: 'WICKET', text: `${inn.bowler} strikes!` } : runs >= 4 ? { type: 'BOUNDARY', text: `${runs} RUNS` } : null;
    this.checkMatchEnd(match);
    return true;
  },
  checkMatchEnd(match) {
    if (match.activeInnings !== 1 || match.meta.status === 'FINISHED') return false;
    const first = match.innings[0], second = this.inn(match);
    const target = first.runs + 1;
    const chasingTeam = this.team(match, second.battingTeamId);
    const defendingTeam = this.team(match, first.battingTeamId);
    let result = null;
    if (second.runs >= target) {
      const wicketsLeft = 10 - second.wickets;
      result = `${chasingTeam.name} won by ${wicketsLeft} wicket${wicketsLeft === 1 ? '' : 's'}`;
    } else if (second.legalBalls >= match.meta.oversLimit * 6 || second.wickets >= 10) {
      result = second.runs === first.runs ? 'Match tied' : `${defendingTeam.name} won by ${first.runs - second.runs} run${first.runs - second.runs === 1 ? '' : 's'}`;
    }
    if (!result) return false;
    match.meta.status = 'FINISHED';
    match.result = { text: result, winnerTeamId: second.runs === first.runs ? null : (second.runs >= target ? chasingTeam.id : defendingTeam.id), finishedAt: new Date().toISOString() };
    match.highlight = { type: 'MATCH RESULT', text: result };
    return true;
  },
  undo(match) { const previous = match.history.pop(); if (previous) { previous.history = match.history; Object.assign(match, previous); } },
  endInnings(match) { if (match.meta.status === 'FINISHED') return; const current = this.inn(match); if (match.activeInnings === 1) { current.legalBalls = Math.max(current.legalBalls, match.meta.oversLimit * 6); this.checkMatchEnd(match); return; } const nextBat = current.bowlingTeamId, nextBowl = current.battingTeamId; match.history.push(this.snapshot(match)); match.innings.push(blankInnings(nextBat, nextBowl)); match.activeInnings++; match.meta.status = 'innings break'; match.highlight = { type: 'INNINGS BREAK', text: `${this.team(match, current.battingTeamId).short} ${current.runs}/${current.wickets}` }; },
  team(match, id) { return match.teams.find(t => t.id === id); },
  target(match) { if (!match.activeInnings) return null; return match.innings[0].runs + 1; }
};
