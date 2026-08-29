# Match state schema

The application stores one document under `criccast.match.v1`. A hosted realtime database can use this exact shape as `matches/{matchId}`.

```json
{
  "id": "match_123", "meta": { "tournament": "Summer T20", "oversLimit": 20, "status": "live", "toss": "AZH won the toss and elected to bat" },
  "teams": [{ "id": "a", "name": "Azhar XI", "short": "AZH", "logo": "" }, { "id": "b", "name": "Kasur Kings", "short": "KAS", "logo": "" }],
  "innings": [{ "battingTeamId": "a", "bowlingTeamId": "b", "runs": 0, "wickets": 0, "legalBalls": 0, "extras": { "wide": 0, "noBall": 0, "bye": 0, "legBye": 0 }, "batters": {}, "bowlers": {}, "striker": "", "nonStriker": "", "bowler": "", "deliveries": [] }],
  "activeInnings": 0,
  "rosters": { "a": [{ "id": "a-khan-0", "name": "A. Khan", "captain": true, "keeper": false }], "b": [{ "id": "r-malik-0", "name": "R. Malik", "captain": false, "keeper": true }] },
  "history": [], "highlight": null, "updatedAt": "ISO-8601"
}
```

`deliveries` is append-only until corrected. Every delivery records runs, extra type, legal-ball status and a display label. `history` stores full state snapshots for safe undo.
