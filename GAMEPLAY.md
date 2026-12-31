# How Murder Atlas is played

One map covers the French Quarter, downtown and Central City. Walking to all seven stops is about three miles. Every numbered stop is a different real case. A team goes to a stop, solves its one puzzle and adds a line to the case file. Stops can be done in any order. The lowest time wins.

One phone is enough for a team. There are no accounts, no booking and no set start time.

## The stops

| | Case | Year | Where |
| --- | --- | --- | --- |
| 1 | The house on Royal Street (Delphine LaLaurie) | 1834 | 1140 Royal Street |
| 2 | The trunks on Ursulines (Theresa and Leonide Moity) | 1927 | Ursulines and Bourbon, half a block from 715 |
| 3 | The apartment on Rampart (Addie Hall) | 2006 | 840 North Rampart Street, a few doors from 826 |
| 4 | The Axeman's letter (Joseph and Catherine Maggio) | 1918 | Preservation Hall, 726 St. Peter Street |
| 5 | The will on Basin Street (Kate Townsend) | 1883 | Elk Place at Cleveland Avenue |
| 6 | The chief on Girod Street (David Hennessy) | 1890 | Union Passenger Terminal, 1001 Loyola, passing Girod |
| 7 | The night on Rousseau Street (Hannah Mabry) | 1900 | Marker at Oretha Castle Haley and Martin Luther King Jr. |

The numbers follow the easiest walk: Royal, Ursulines, North Rampart, St. Peter, Royal again, Canal, Elk Place, Loyola, Howard and Oretha Castle Haley. It takes about 65 minutes at a normal pace, without the time at the stops. Distances are measured along the streets on the map:

| Walk | Miles |
| --- | --- |
| 1 to 2 | 0.1 |
| 2 to 3 | 0.4 |
| 3 to 4 | 0.4 |
| 4 to 5 | 0.8 |
| 5 to 6 | 0.8 |
| 6 to 7 | 0.5 |

A **stop** is the place on the map. A **case** is the murder story told there.

The City Park duel is in the `archive` folder.

## The puzzles

Every puzzle needs something that is physically at the stop. The answer comes from the real thing, then the phone does something with it.

| | What they use | What they do | Answer | Last recorded |
| --- | --- | --- | --- | --- |
| 1 | Spanish tile sign, Royal and Governor Nicholls | Fit the old street name into boxes. Numbered boxes spell a word | Calle del Hospital, which gives ESCAPED | [February 2026](https://www.hmdb.org/m.asp?m=296172) |
| 2 | Spanish tile sign, Bourbon and Ursulines | Set its years on a trunk lock | 1762 1803, which gives TATTOOED | [June 2024](https://www.hmdb.org/m.asp?m=249709) |
| 3 | Two J&M Recording Studio plaques, 840 North Rampart | Finish five musicians' names and take a letter from each | STARS, from her own words in 2005 | [April 2020](https://www.hmdb.org/m.asp?m=148817) |
| 4 | Plaque at Pat O'Brien's, by Preservation Hall | Use two years as rows and columns in a letter grid | 1791 1933, which gives JASS | [December 2011](https://www.hmdb.org/m.asp?m=51376) |
| 5 | Military women's monument, Elk Place median | Walk all four sides and take a letter from each nickname | FEES | [January 2024](https://www.hmdb.org/m.asp?m=239616) |
| 6 | Four murals in the train station waiting room | Face the Four Horsemen, turn right and name the rest in order | Modern Age, Exploration, Colonization | [April 2013](https://michaelminn.net/railroads/stations/new_orleans_union_passenger_terminal/index.html) |
| 7 | The 1900 marker, both sides | Fill in the numbers missing from the record | 7, 20, 548, 15 | [December 2020](https://www.hmdb.org/m.asp?m=163962) |

Players at home get the sign's words on screen. Players on the street can tap "It's gone or blocked" to get the same.

## The flow

| Screen | What players see | What moves them on |
| --- | --- | --- |
| Cover | The map with its pins | Start the hunt, or any pin |
| Briefing | The rules, team name, around the city or at home | Start the clock |
| Map | Every stop, with solved ones filled in black, and the case file | Any pin |
| Getting there | The stop on the map, how to find it, a Google Maps link | We're here |
| Clue | The story and a puzzle that needs something at the stop | The right answer, or giving up |
| Solved | What really happened, and a new line in the case file | Back to the map |
| Finish | Final time, cases solved, clues solved clean and rank | Copy our result |

A team can also end the hunt early from the map, and gets a time for the stops it solved.

## The rules

| Move | Cost |
| --- | --- |
| Hint, one for each case | 2 minutes |
| Wrong answer. The same one twice only counts once | 5 minutes |
| Give up and see the answer | 10 minutes |
| Say it's gone or blocked, and read what it said | Free, but the case isn't clean |
| Take a break, which stops the clock | Free |

A case is "solved clean" with no hint, no wrong answer, no missing sign and no giving up. Clean cases set the rank: 7 is Chief, 5 or 6 is Captain, 3 or 4 is Detective, and fewer is Patrol officer.

To change the minutes or ranks, edit the first lines of `game.js`. Every screen updates from there.

## Worth knowing

- Arrival is on trust. The game doesn't check a phone's location.
- The game is saved on the phone it was started on. Closing the page doesn't stop the clock, but taking a break does.
- Teams compare times themselves. There is no shared leaderboard.

## Check before anyone pays to play

- Nobody has visited the stops. The puzzles come from records and photos other people made, so check every sign in person.
- Stop 1: both tiles are up, and one reads Calle del Hospital.
- Stop 2: the tile at Bourbon shows 1762 and 1803.
- Stop 3: both J&M plaques are up and can be read from the sidewalk. The Jazz & Heritage Foundation bought the building in 2025 and plans work on it. Addie Hall died in 2006 and people who knew her are living, so the stop leaves out what was done to her body.
- Stop 4: the plaque is up, can be read from the sidewalk, and gives 1791 and 1933. This is the oldest record of a sign. No killing happened at Preservation Hall, which opened in 1961. The Maggios were killed at Upperline and Magnolia.
- Stop 5: the monument is in place and players can get around it. Work on the Elk Place median was [due by July 2026](https://downtownnola.com/molly-marine-plaza/). The house is placed from an address that has been renumbered twice.
- Stop 6: the order of the murals is right, turning right from the Four Horsemen. Only one source gives it. Check the station still lets people in without a ticket.
- Stop 7: all four numbers match the marker.
