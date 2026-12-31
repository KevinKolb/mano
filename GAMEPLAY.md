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

## The parts of a case

The first part of every case is the on-site puzzle above. Most cases have more:

| Case | Part 2 | Part 3 |
| --- | --- | --- |
| LaLaurie (free) | Trace the carriage on the 1845 map: LAKE | Sort five statements |
| Moity, Axeman, Townsend, Hennessy | Sort three or four statements | |
| Addie Hall, Mabry | None, on purpose | |

Sorting means proved, claimed or legend. The answers are the letters P, C and L in each case's file.

## The flow

| Screen | What players see | What moves them on |
| --- | --- | --- |
| Storefront | The map, the atlases, the seven years | Play the free case, or open an atlas |
| Atlas | The 1845 sheet with the walk, open and sealed pins, the price | Any pin |
| Sealed case | Its year, title and rough place, and how to buy | Buying, or an access code |
| Case | The file, how to get there, the evidence, then each part in turn | Solving each part |
| Case closed | What really happened, and the time | The next stop. After the free case, the offer to buy |
| Result, on the atlas page | Time, cases closed, closed clean, and rank after all seven | Copy our result |

## The rules

| Move | Cost |
| --- | --- |
| Hint, one for each part | 2 minutes |
| Wrong answer. The same one twice only counts once | 5 minutes |
| Give up and see the answer | 10 minutes |
| Say it's gone or blocked, and read what it said | Free, but the case isn't clean |

The clock runs only while an unsolved case is open on the screen, so walking and lunch are free.

A case is "closed clean" with no hint, no wrong answer, no missing sign and no giving up. Clean cases set the rank: 7 is Chief, 5 or 6 is Captain, 3 or 4 is Detective, and fewer is Patrol officer. The minutes are in `site/js/game.js` and the ranks in `site/js/catalog.js`.

## Worth knowing

- Arrival is on trust. "Where am I?" shows a player's place on the old map, but nothing checks it.
- The game is saved on the phone it was started on. An access code opens the atlas on any phone, but doesn't move the game.
- A group can share its code. Nothing limits how many phones use one.

## Check before anyone pays to play

- Nobody has visited the stops. The puzzles come from records and photos other people made, so check every sign in person.
- Stop 1: both tiles are up, and one reads Calle del Hospital.
- Stop 2: the tile at Bourbon shows 1762 and 1803.
- Stop 3: both J&M plaques are up and can be read from the sidewalk. The Jazz & Heritage Foundation bought the building in 2025 and plans work on it. Addie Hall died in 2006 and people who knew her are living, so the stop leaves out what was done to her body.
- Stop 4: the plaque is up, can be read from the sidewalk, and gives 1791 and 1933. This is the oldest record of a sign. No killing happened at Preservation Hall, which opened in 1961. The Maggios were killed at Upperline and Magnolia.
- Stop 5: the monument is in place and players can get around it. Work on the Elk Place median was [due by July 2026](https://downtownnola.com/molly-marine-plaza/). The house is placed from an address that has been renumbered twice.
- Stop 6: the order of the murals is right, turning right from the Four Horsemen. Only one source gives it. Check the station still lets people in without a ticket.
- Stop 7: all four numbers match the marker.
