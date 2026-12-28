# Prague, the shortest day: design

**Status:** the user asked for two more cities on 2026-12-28 and approved their development while away. The design itself was proposed here and has not been seen by the user yet.
**Builds on:** [Berlin](design.md), [Karachi](design-karachi.md), [Istanbul](design-istanbul.md) and [the front page](design-arrivals.md). Their rules for motion, sound, accessibility, loading and tests apply here.
**Title:** a working title.

## Intent

21 December, the shortest day of the year: the sun is up from 07:58 to 16:02. The story begins and ends in the dark, and the light in its middle is brief. Snow falls in between.

Prague's own subject is things made by hand that keep moving: a clock from 1410, puppets on strings, lamps that somebody lights.

## It fails if

- It becomes a Christmas market
- It becomes a fairy tale in which nobody works
- It feels like Berlin's morning with snow
- The other stories get slower or change

## Approaches

| Approach | Trade-off |
|---|---|
| **A. The shortest day (chosen)** | One clear idea: the light itself is what runs out. Needs snow and winter footage |
| B. Hour by hour, with the clock at every chapter | Strong object, but the scenes become its ornaments |
| C. Along the river, from bridge to bridge | Beautiful, and close to Istanbul |

## The day

Calculated for 21 December 2027. Length is in screen heights.

| Clock | Chapter | Length | What happens | Main effect |
|---|---|---|---|---|
| 06:40 | Dark | 2.5 | A lane below the castle in snow | Windows light at the cursor |
| 07:10 | The bridge | 3.5 | Fog. Statues come out of it one after another | The reader walks forward, into the picture |
| 07:50 | Late sun | 2.5 | Towers over the river | Night turns to day |
| 08:55 | The hour | 3.5 | The clock strikes nine. Twelve figures pass two small windows | Rings and hands turn with the scroll |
| 11:00 | Strings | 3 | A puppet maker's workshop | A puppet stands up from its heap, and follows the cursor |
| 13:30 | Snow | 2.5 | The roofs turn white | Snow at three distances, blown aside by the cursor |
| 15:45 | Lamps by hand | 3.5 | The lamplighter crosses the bridge | Lamps come on as they pass; day turns to night |
| 18:00 | Carp | 3 | Live carp in a tub on a street corner | Fish circle, and flee from the cursor or a finger |
| 20:30 | One table | 3.5 | Four people in a cellar pub | Portraits open their pages |
| 23:30 | Dark again | 2 | The lane, under deep snow | The story closes: tomorrow is a few seconds longer |

Ten chapters and 29.5 screens.

### The four people

| Person | Seen at work in | At the table |
|---|---|---|
| The clock keeper | The hour | Hears it strike from every pub |
| The puppet maker | Strings | Has wood under the nails |
| The lamplighter | Lamps by hand | Smells of gas |
| The carp seller | Carp | Will not order fish |

## Reduced motion

Bridge and puppet: still views that fade into each other. Clock: hands and figures change at once. Snow: the roofs fade to white, no flakes. Lamps come on, and the lamplighter stands still. Carp: they rest.

## Look

Night: slate blue with yellow gaslight. Fog: gray without edges. Day: white and sandstone. Workshop and pub: brown and warm. The typeface has every letter Czech needs, which the tests check.

## Done means

- All ten chapters and four people work with drawn stand-ins, by keyboard, with reduced motion and without JavaScript
- Words are readable at every point of both light changes, at 1280x800, 390x844 and 844x390
- First view within 1.5 MB on desktop and 800 KB on a phone; pictures within 6 MB; about 60 frames per second

## Facts

| Claim | State |
|---|---|
| Sun times. The day after is about as long to within seconds | Calculated with the site's own formula |
| The figures of the clock pass on the hour from 09:00 to 23:00 | [City of Prague tourism](https://prague.eu/en/objevujte/astronomical-clock), seen in search results only |
| The clock is from 1410 | Not confirmed here |
| A lamplighter lights the 46 gas lamps of Charles Bridge by hand in Advent | [Expats.cz](https://www.expats.cz/czech-news/article/prague-s-lamplighter-returns-how-to-catch-charles-bridge-s-advent-glow). **In 2026 the city [moved the rounds to 9 to 31 January](https://www.expats.cz/czech-news/article/prague-cancels-advent-lamplighter-appearances-on-charles-bridge-sets-january-dates)** because of the crowds. For footage in December, ask the city first |
| Live carp are sold from tubs in the week before Christmas | [Radio Prague](https://english.radio.cz/carp-tanks-appear-streets-ahead-christmas-8600843), seen in search results only |
| Snow on 21 December | A wish. Often there is none |

Every recognizable person must agree to be shown. Someone who lives in Prague should read the words before the site is shown to others.
