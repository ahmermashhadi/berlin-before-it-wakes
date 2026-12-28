# Mexico City, by ear: design

**Status:** the user chose Paris and Mexico City on 2026-12-28, after a short outline. This design was approved the same day. The [build plan](plan-paris-mexico-city.md) waits for approval. No site code yet.
**Builds on:** [Berlin](design.md), [Karachi](design-karachi.md), [Istanbul](design-istanbul.md), [Tokyo](design-tokyo.md), [Prague](design-prague.md) and [the front page](design-arrivals.md). Their rules for motion, sound, accessibility, loading and tests apply here.
**Title:** a working title.

## Intent

A day in July, from the flower market before sunrise to the last call of the night. In Mexico City you hear who is coming before you see them: a bell, a flute, a steam whistle.

The reader sees each sound first. It leaves its source as a ring, runs along the street and moves what it touches. Only then does the person come into view.

## It fails if

- It needs the sound to be on. Sound is off by default, so the story has to work in silence
- It becomes skulls, sombreros and cactus. The Day of the Dead is left out on purpose
- The sellers are decoration and not people at work
- The other stories get slower or change

## Approaches

| Approach | Trade-off |
|---|---|
| **A. The day by its sounds (chosen in the outline)** | No other city has it, and it gives the sellers the leading part. A sound has to become a picture |
| B. Down through the layers: city, colonial city, lake | Strong, but Paris already goes down |
| C. Only the flower market, through one night | Beautiful, but close to Berlin's market |

## The day

Calculated for 15 July 2027: sunrise 06:06, sunset 19:18. July has the most days with rain, and the storms usually come in the afternoon. Length is in screen heights.

| Clock | Chapter | Length | What happens | Main effect |
|---|---|---|---|---|
| 05:00 | Quiet | 2.5 | A street with water tanks and a dog on the roof | Windows light at the cursor. The dog barks once, and the first ring crosses the street |
| 05:40 | A hundred roses | 3 | The flower market, before the shops open | Bundles larger than the people who carry them pass at different speeds; petals make way for the cursor |
| 08:00 | The bell | 2.5 | A hand bell: the garbage truck is here | Every ring opens more doors, until the whole street is outside |
| 11:00 | The flute | 3 | The knife grinder on a bicycle | Scroll turns the wheel, and sparks fly from the blade |
| 14:00 | Lunch | 3 | A hot plate at the market | Tortillas land, puff up and are turned, by scroll or by a press |
| 16:40 | The first drop | 3.5 | The storm | One ring, then ten, then too many to count. The street becomes a mirror |
| 18:10 | The organ | 2.5 | An organ grinder on the wet square | The crank follows the scroll, or the cursor in a circle |
| 19:10 | The whistle | 3 | The sweet potato cart lets off steam | The steam fills the screen, and when it clears it is night |
| 20:40 | The corner | 4 | Four people at one street corner | Portraits open their pages; the rings of all four cross each other |
| 22:40 | The last call | 2.5 | A tamale bicycle rides through the empty streets | The view rises until its ring is one of many over the city, then returns to the first street |

Ten chapters and 29.5 screens, as long as the others.

### How a sound looks

One shared piece, `src/lib/rings.ts`: thin circles that start at a point, grow and fade, moved only by `transform` and `opacity`. Each source has its own rhythm and line: the bell short and close, the flute rising, the whistle one long ring, the organ uneven. At most 12 rings at a time on a phone. The chapter's small text also names the sound in words, for example "A bell, twice".

### The four people

| Person | Seen at work in | At the corner |
|---|---|---|
| The flower carrier | A hundred roses | Going to work |
| The knife grinder | The flute | Going home |
| The organ grinder | The organ | Counting coins |
| The sweet potato seller | The whistle | In the middle of the shift |

### Whose voice it is

Two street calls in the city are famous recordings of real people: the scrap metal call and the call for Oaxacan tamales. The first is registered with Mexico's copyright office. The site uses neither, and does not imitate them. The stand-in sounds are generated, as in the other cities. Real recordings come later, from sellers who have agreed.

## Reduced motion

Rings appear and fade in place, without growing. Flowers stand still. Doors: closed, then open. Wheel, crank and tortillas: before and after. Storm: the street turns wet, no falling rain. Steam: the evening fades into the night. The last call: two still views.

There is lightning only as a slow glow behind the clouds. Nothing flashes.

## Look

Before sunrise: deep green blue. Morning: pink walls, yellow, flowers. Storm: slate and wet asphalt. Night: warm bulbs, blue tarpaulins. Spanish words appear only where a sign would have them, and carry no meaning that the English does not.

## Done means

- All ten chapters and four people work with drawn stand-ins, by keyboard, with reduced motion and without JavaScript
- Someone who never turns the sound on can still say which seller has which sound
- Words are readable at every point of the light changes, at 1280x800, 390x844 and 844x390
- First view within 1.5 MB on desktop and 800 KB on a phone; pictures within 6 MB; about 60 frames per second

## Facts

| Claim | State |
|---|---|
| Sunrise 06:06, sunset 19:18 on 15 July | Calculated, without summer time |
| July has the most days with rain | [WeatherSpark](https://weatherspark.com/y/5674/Average-Weather-in-Mexico-City-Mexico-Year-Round), seen in search results only |
| The flower market never closes, and sells wholesale before 06:00 | [City guide](https://mexicocity.cdmx.gob.mx/venues/jamaica-market/) and travel pages, seen in search results only |
| The bell means the garbage truck | [Los Angeles Times](https://www.pressreader.com/usa/los-angeles-times/20180831/281500752123442), seen in search results only. The time 08:00 is not confirmed |
| Flute and bicycle of the knife grinder | [The Pudding](https://pudding.cool/2022/09/cdmx/), seen in search results only |
| The steam whistle belongs to dusk | [Time Out](https://www.timeoutmexico.mx/ciudad-de-mexico/que-hacer/10-sonidos-emblematicos-de-la-cdmx), seen in search results only |
| The scrap metal call is registered with the copyright office | [UnoTV](https://www.unotv.com/nacional/que-ha-sido-de-maria-del-mar-terron-la-nina-del-fierro-viejo-y-a-que-se-dedica/), seen in search results only |
| An organ grinder on the square at 18:10, after rain | Not confirmed |

Every recognizable person must agree to be shown. Someone who lives in Mexico City should read the words before the city is announced.
