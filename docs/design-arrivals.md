# The page between the cities

**Status:** approach A at `/` was chosen by the user on 2026-12-28 and merged the same day.

## Intent

Today the cities are joined by plain links. The reader should feel that the same minute is happening in all of them, and pass from one to the next without a break.

## What the page has to do

- Show every city at this moment: its real time and its real light, night or day
- Lead into a city, and back out at the end of a story
- Take two cities today and eight later, on a phone too
- Work without JavaScript, by keyboard and with reduced motion

## Approaches

| Approach | What the reader sees | Trade-off |
|---|---|---|
| **A. Bands of light (recommended)** | The screen is split into one tall band for each city, from west to east. Each shows that city's opening street in the light it has right now, with its running clock. A band widens under the cursor. Choosing it opens it to the full screen, and that is the first picture of the story | Needs one day and one night picture for each city. With eight cities a phone shows them stacked, two or three at a time |
| B. A flight between two stories | After the last chapter the clock runs from Berlin's time to Karachi's while the ground passes below | A strong link, but only from one city to the next. Choosing a city still needs a page |
| C. A globe | A turning globe with a light on each city | Familiar from many sites, needs 3D, which the design excludes, and says little about the cities |

## The recommended page

- Clocks come from the time zones, the light from the hour and the sun times of each city
- The clock is the thread: the time of the chosen band moves to the corner where the story's clock stands
- At the end of a story, the footer leads here instead of naming every other city
- Only transform and opacity move. With reduced motion the chosen picture fades in instead of opening
- Without JavaScript the bands are links with the city's name and no time

## Built differently

- The menus lead to the front page too, not only the footers. Eight cities would not fit in a menu
- Berlin's title now stands on its street. It stood on black before, which would have hidden the street that had just opened
- The keyboard goes to a story at once, as everywhere on the site
- From the fourth city on, a phone needs bands that scroll. That is not built yet

## Which address

| Address | Effect |
|---|---|
| **The page at `/`, Berlin at `/berlin` (recommended)** | The page becomes the front door. Old links such as `/#0530` and `/people/baker` need to lead on to Berlin's new address |
| The page at `/cities` | Nothing moves, but Berlin stays the front door and few readers find the page |

## Seven cities

**Status:** proposed on 2026-12-28 together with [Paris](design-paris.md) and [Mexico City](design-mexico-city.md). Approved the same day, not built yet.

From west to east: Mexico City, Paris, Berlin, Prague, Istanbul, Karachi, Tokyo.

| Screen | Today, five cities | With seven, unchanged | Proposal |
|---|---|---|---|
| 1280 px wide | Names 50 px | "Mexico City" pushes all names down to 27 px | The name breaks into two lines, and all names are 37 px |
| 390x844 | Bands 169 px high | 121 px | Unchanged, still fits one screen |
| 360x640 | Bands 128 px high | 91 px, and the heading presses on the first name | A band is never lower than 104 px. The page is 728 px high and scrolls a little |

- The times of all bands stay on one line, also next to a name of two lines
- Opening a city has to work from a page that is scrolled: the band grows from where it is on the screen
- The pictures of five cities are 0.4 MB together, day and night. Seven are about 0.6 MB, and the limit for a phone is 0.8 MB with everything else. If it gets close, a phone first loads only the picture of the current light
- Title and heading: "Seven cities, right now"; "The same minute, everywhere." stays
- An eighth city needs a new layout for laptops. That is decided then, not now
