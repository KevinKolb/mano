# How Murder Atlas is played

A team follows one real case on foot. They walk to a stop, solve one question there, add what they learned to a case file and get the next stop. At the last stop they name the killer. The lowest time wins.

One phone is enough for a team. There are no accounts, no booking and no set start time.

## The flow

| Screen | What players see | What moves them on |
| --- | --- | --- |
| Cover | The Hennessy case | Take the case |
| Briefing | The starting point on the map, the rules, team name, on foot or at home | Start the clock |
| Walk | The map with a dotted line to the next stop, directions, a Google Maps link, the case file | We're here |
| Clue | An engraving, one question and four answers | The right answer, or giving up |
| Solved | What really happened, and a new line in the case file | Where next? |
| Accusation | The last question, with the full case file under it | Naming the answer, which stops the clock |
| Verdict | Final time, added minutes, clues solved clean, rank and the whole route | Copy our result |

Walk, Clue and Solved repeat at every stop.

## The rules

| Move | Cost |
| --- | --- |
| Hint, one for each clue | 2 minutes |
| Wrong answer, which is then crossed out | 5 minutes |
| Give up and see the answer | 10 minutes |
| Take a break, which stops the clock | Free |

A clue is "solved clean" with no hint, no wrong answer and no giving up. Clean clues set the rank:

| Clean clues | Rank |
| --- | --- |
| 6 | Chief |
| 4 or 5 | Captain |
| 2 or 3 | Detective |
| 0 or 1 | Patrol officer |

To change the minutes or ranks, edit the first lines of `game.js`. Every screen updates from there.

## The map

- It shows the stops reached so far and the next one. Later stops stay hidden.
- The walk to the next stop is dotted, and turns solid on arrival.
- The street angles and spacing are traced from Norman's Plan of New Orleans, 1845. Street names are today's. Some blocks have been cleared or merged since, so players use the Google Maps link for exact directions.

## The Hennessy route

1. Tulane and Loyola avenues
2. South Rampart and Poydras
3. South Rampart and Girod
4. Girod and Loyola
5. Lafayette Square, at the Henry Clay statue
6. Lafayette Square, facing Gallier Hall

It is about a mile, estimated from the map.

## Worth knowing

- Arrival is on trust. The game doesn't check a phone's location.
- The game is saved on the phone it was started on. Closing the page doesn't stop the clock, but taking a break does.
- Teams compare times themselves. There is no shared leaderboard.

## Check before anyone pays to play

- Walk the route. Nobody has yet.
- Read the base of the Clay statue and make sure clue 5 matches it.
- Time the walk with a real team, then settle the minutes above.
