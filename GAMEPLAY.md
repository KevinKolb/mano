# How Murder Atlas is played

One map covers the French Quarter, downtown and Central City. Walking to all six stops is about two and a half miles. Every numbered stop is a different real case. A team goes to a stop, solves its one clue and adds a line to the case file. Stops can be done in any order. The lowest time wins.

One phone is enough for a team. There are no accounts, no booking and no set start time.

## The stops

| | Case | Year | Where |
| --- | --- | --- | --- |
| 1 | The house on Royal Street (Delphine LaLaurie) | 1834 | 1140 Royal Street |
| 2 | The will on Basin Street (Kate Townsend) | 1883 | Elk Place at Cleveland Avenue |
| 3 | The chief on Girod Street (David Hennessy) | 1890 | Girod and Loyola |
| 4 | The night on Rousseau Street (Hannah Mabry) | 1900 | Marker at Oretha Castle Haley and Martin Luther King Jr. |
| 5 | The Axeman's letter (Joseph and Catherine Maggio) | 1918 | Preservation Hall, 726 St. Peter Street |
| 6 | The trunks on Ursulines (Theresa and Leonide Moity) | 1927 | 715 Ursulines Avenue |

A **stop** is the place on the map. A **case** is the murder story told there.

The City Park duel is in the `archive` folder.

## The flow

| Screen | What players see | What moves them on |
| --- | --- | --- |
| Cover | The map with its pins | Start the hunt, or any pin |
| Briefing | The rules, team name, around the city or at home | Start the clock |
| Map | Every stop, with solved ones filled in black, and the case file | Any pin |
| Getting there | The stop on the map, how to find it, a Google Maps link | We're here |
| Clue | An engraving, one question and four answers | The right answer, or giving up |
| Solved | What really happened, and a new line in the case file | Back to the map |
| Finish | Final time, cases solved, clues solved clean and rank | Copy our result |

A team can also end the hunt early from the map, and gets a time for the stops it solved.

## The rules

| Move | Cost |
| --- | --- |
| Hint, one for each case | 2 minutes |
| Wrong answer, which is then crossed out | 5 minutes |
| Give up and see the answer | 10 minutes |
| Take a break, which stops the clock | Free |

A case is "solved clean" with no hint, no wrong answer and no giving up. Clean cases set the rank: 6 is Chief, 4 or 5 is Captain, 2 or 3 is Detective, and fewer is Patrol officer.

To change the minutes or ranks, edit the first lines of `game.js`. Every screen updates from there.

## Worth knowing

- Arrival is on trust. The game doesn't check a phone's location.
- The game is saved on the phone it was started on. Closing the page doesn't stop the clock, but taking a break does.
- Teams compare times themselves. There is no shared leaderboard.

## Check before anyone pays to play

- Stop 5 is tied to the case by the Axeman's jazz letter. No killing happened at Preservation Hall, which opened in 1961. The Maggios were killed at Upperline and Magnolia.
- Visit all six stops. Nobody has yet.
- Read the marker at stop 4 and make sure the clue matches it.
- Stop 2 is placed from an address that has been renumbered twice.
- Stop 6 is a private home. Check that a group on the sidewalk is no trouble.
