# Tokyo, once around: design

**Status:** the user asked for two more cities on 2026-12-28 and approved their development while away. The design itself was proposed here and has not been seen by the user yet.
**Builds on:** [Berlin](design.md), [Karachi](design-karachi.md), [Istanbul](design-istanbul.md) and [the front page](design-arrivals.md). Their rules for motion, sound, accessibility, loading and tests apply here.
**Title:** a working title.

## Intent

A rainy day in June, from an afternoon shower at 15:20 to the first train of the next morning. Berlin has lamps, Karachi has heat, Istanbul has water. Tokyo has order: thirteen million people who move through each other without touching.

The city's main railway line is a circle. The story is one as well: it stops with the last train, and closes with the first.

## It fails if

- It becomes neon, robots and cherry blossom
- People are shown as strange, or as a crowd only
- It feels like Istanbul's night with other pictures
- The other stories get slower or change

## Approaches

| Approach | Trade-off |
|---|---|
| **A. One rainy day, from shower to first train (chosen)** | Rain gives umbrellas, reflections and a reason to look inside. Begins by day, like Istanbul |
| B. One station of the loop line for each chapter | Clear order, but thirty names nobody outside the city knows |
| C. Only the night, from last train to first | Strong, but Istanbul already is a night |

## The day

Calculated for 15 June 2027: sunset 18:58, sunrise 04:25. June is the rainy season. Length is in screen heights.

| Clock | Chapter | Length | What happens | Main effect |
|---|---|---|---|---|
| 15:20 | Rain | 2.5 | A narrow lane with wires and a vending machine | Windows light at the cursor |
| 17:30 | Umbrellas | 3.5 | A crossing seen from above. The light turns green | Umbrellas from both sides pass between each other, and step aside for the cursor |
| 18:50 | Signs | 3.5 | Day turns to night | Signs come on one by one, twice each: on the wall and on the wet street |
| 20:10 | Six seats | 3 | A tiny bar behind a cloth curtain | The reader parts the curtain, by scroll or by hand |
| 22:30 | Almost | 2.5 | A claw machine | The claw takes a cat, lifts it, and loses it |
| 00:30 | Last train | 3 | The doors shut | Two halves of the screen close, and the city runs past their windows |
| 02:10 | One light | 3.5 | From the whole city to one machine in one lane | One long zoom |
| 04:00 | The flashlight | 2.5 | Buyers check tuna before the auction | A round light that the cursor holds, and that searches by itself on scroll |
| 04:20 | First train | 4 | Four people on one platform. The sun and the first train arrive together | Portraits open their pages; night turns to day |
| 04:50 | After the rain | 1.5 | The first picture, dry | The story closes |

Ten chapters and 29.5 screens, as long as the others.

### The four people

| Person | Seen at work in | On the platform |
|---|---|---|
| The station guard | Last train | Starts the day |
| The bar owner | Six seats | Going home |
| The machine filler | One light | Going home |
| The tuna buyer | The flashlight | Between two markets |

The buyer meets the others only if the scene is a station near the market. This is a liberty of the story.

## Reduced motion

Umbrellas: three still moments. Signs: they come on without flicker, as for everyone. Curtain, doors, zoom: pictures fade into each other. Claw: before, holding, after. Flashlight: the light stands still on the first fish, then on the last.

## Look

Afternoon: rain gray and pale rose. Night: black with violet, with light in coral, mint and yellow. Morning: washed white. No text in Japanese carries meaning that the English does not. The signs say plain things: noodles, karaoke, sake, medicine, coffee. **Someone who reads Japanese has to check them.**

## Done means

- All ten chapters and four people work with drawn stand-ins, by keyboard, with reduced motion and without JavaScript
- Words are readable at every point of both light changes, at 1280x800, 390x844 and 844x390
- First view within 1.5 MB on desktop and 800 KB on a phone; pictures within 6 MB; about 60 frames per second

## Facts

| Claim | State |
|---|---|
| Sun times | Calculated with the site's own formula |
| First train about 04:30, last one between 00:30 and about 01:00 | [Loop line guide](https://www.jrailpass.com/blog/yamanote-line), seen in search results only. Differs by station and day |
| Buyers inspect tuna from about 04:00, with a flashlight, and look at the cut tail | [Lonely Planet](https://www.lonelyplanet.com/articles/toyosu-is-the-new-tsukiji-exploring-tokyos-morning-market) and [Nippon.com](https://www.nippon.com/en/images/i00080/), seen in search results only |
| A person who fills vending machines works at 02:10 | Not confirmed |
| Thirteen million people | Not confirmed; about fourteen million may be closer today. The text says "millions" |

Every recognizable person must agree to be shown. Someone who lives in Tokyo should read the words before the site is shown to others.
