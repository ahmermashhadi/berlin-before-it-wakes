# Istanbul, shore to shore: design

**Status:** approved by the user on 2026-12-28. Built on 2026-12-28. See [the build plan](plan-istanbul.md).
**Builds on:** [Berlin](design.md), [Karachi](design-karachi.md) and [the front page](design-arrivals.md). Their rules for motion, sound, accessibility, loading and tests apply here.
**Title:** a working title.

## Intent

A scroll story of one night in Istanbul, from the last light at 17:50 to the first boats of the next morning. Berlin has lamps and Karachi has heat. Istanbul has water: everything that shines here shines twice.

The water also gives the story its shape. It leaves one shore in the evening and comes back to it in the morning.

Decided by the user: Istanbul comes third, with its own design. Dusk to dawn, the crossing and the fishing lines were offered as a first idea and not turned down. The rest was proposed here and approved as a whole.

## It fails if

- It becomes a postcard of domes and sunsets
- The hours between midnight and five are only dark
- It feels like Karachi in blue
- The other two stories get slower or change

## Approaches

| Approach | Trade-off |
|---|---|
| **A. One night, over the water and back (recommended)** | Own shape and own light. Needs a story that can begin by day |
| B. A full day, like Karachi | Known to work. The third story would follow the pattern of the second |
| C. Only the bridge, from dusk to dawn | Strongest single idea. Too little variety for this length |

## The night

Calculated for 15 October 2027: sunset 18:25, dark by 19:56, first gray 05:44, sunrise 07:16. Autumn is also the season of the bluefish. Length is in screen heights.

| Clock | Chapter | Length | What happens | Main effect |
|---|---|---|---|---|
| 17:50 | Last light | 2.5 | A steep street in Galata with the water at its end | Windows light at the cursor |
| 18:20 | The crossing | 4 | The ferry leaves Europe and reaches Asia | One shore sinks, the other rises; day turns to night |
| 19:45 | The lines | 3.5 | Rods along Galata Bridge | The view follows a line down into the water |
| 21:15 | The table | 3 | Small plates arrive until the table is full | Plates slide in from all sides |
| 23:30 | Last boat | 2 | Rope off, gate shut, an empty hall | Moving type drifts apart |
| 02:00 | The strait | 3 | A tanker passes between the houses | It covers the whole screen, light by light |
| 03:40 | Soup | 3 | A steamed-up window, people behind it | The reader wipes the glass |
| 05:20 | Rings | 2.5 | Simit from the oven onto a tray | Rings stack into a tower |
| 07:00 | First boat | 4 | The four people on one deck; the sun rises over Asia | Portraits open their pages; night turns to day |
| 07:40 | The same street | 2 | The first picture in morning light | The story closes |

Ten chapters and 29.5 screens, as long as Berlin and Karachi.

### The four people

| Person | Seen at work in | On the first boat | Text idea |
|---|---|---|---|
| The deckhand | The crossing, Last boat | At work | Has crossed to another continent more often than anyone can count, and never stayed |
| The angler | The lines | Going home | Came for the fish, stays for the railing |
| The soup cook | Soup | Going home | Knows who had a good night |
| The simit seller | Rings | Going to work | Carries breakfast on their head |

They are not explained while they work. The first boat is the only place where all four could meet, so it needs no invented reason.

## The scenes Istanbul adds

**The crossing.** The reader stands at the railing. Scrolling carries the boat across: behind it, Europe gets smaller and darker, and ahead, Asia grows and its lights come on. In the middle there is only water and the last light. That moment is the turn from day to night. Gulls keep up with the boat, and one comes closer to the cursor. Reduced motion: three still views that fade into each other.

```
 start                 middle                end
 ▁▂█▃▂▁  Europe        ~ ~ ~ ~ ~ ~ ~         ▁▂▃▅▃▂▁  Asia, lit
 ~ ~ ~ ~               sun on the water      ~ ~ ~ ~
 [railing]             [railing]             [railing]
```

**The lines.** Rods stand along the top of the screen and their lines run down through its whole height. Scrolling follows one line: past the railing, past the restaurants on the lower deck, through the surface, into green dark water. There the light of the bridge hangs above, and a fish turns once. A line that the cursor crosses trembles and settles. On a touch screen the lines tremble in turn. Reduced motion: three still depths.

**The strait.** A quiet row of waterfront houses at night. A dark wall enters from the side and hides them, window by window, until only the lights of the ship are left. Then the houses come back. The ship is the length of the chapter: this is its entire point. Reduced motion: before, during and after.

**The glass.** Warm shapes behind a fogged window. The cursor or a finger wipes it clear, and it slowly fogs again. Scrolling clears it too, so nobody has to find out that it can be wiped, and a finger that scrolls still scrolls. Reduced motion: the fog fades once.

## Used again

| Scene | From | What is different |
|---|---|---|
| Opening street | Both | Begins by day and ends in dusk |
| People | Both | On the deck of a boat |
| Moving type | Karachi | Two halves of one sentence drift to the two sides |

The table and the rings are small scenes of their own. The call to prayer is left out on purpose, although it falls into this night, because Karachi already has that scene.

## Look

- Evening: copper and rose on gray-blue. Night: blue-black with a green tint. Under water: bottle green. Soup and oven: amber. Morning: pale silver.
- Reflections are the common thread: every light above the water has a broken, slower one below it.
- The same typeface. It has every letter that Turkish needs, which the tests will check.

## Draft text

To be replaced with real voices.

- Last light: "The hills go dark from the bottom up."
- The crossing: "Twenty minutes between two continents. Most people read the news."
- The lines: "Nobody here is in a hurry to catch anything."
- The table: "Dinner is over when the table is full. Then it starts."
- Last boat: "After this one, you live where you are."
- The strait: "Something the size of a street goes by without a sound."
- Soup: "The day ends here, or begins. The soup is the same."
- Rings: "The first thing the city agrees on."
- First boat: "Four people, one deck, two directions."
- The same street: "The light has come over from the other side."

## What has to change in the site

1. **A story may begin by day.** Today both begin at night, and the front page turns every opened street to night. Each city will say which of its two pictures its story begins with.
2. **A front page with three bands.** The names already fit. The phone view has to be looked at with three.
3. Pages: `/istanbul` and four people under `/istanbul/people/`. Its scenes load only there. No new packages.

## Order of work

Each step ends with a working site.

1. The two changes above, with Berlin and Karachi unchanged
2. Last light, The crossing, The lines. **Stop and look at it together**
3. The table to Rings
4. First boat, people, the ending, the front page band, then an independent review

Until step 4 the front page keeps two cities, so nobody meets half a story.

## Done means

- All ten chapters and four people work with drawn stand-ins, by keyboard, with reduced motion and without JavaScript
- The clock is right past midnight, on jumps, after Back and after reload
- Words are readable at every point of both light changes
- First view stays within 1.5 MB on desktop and 800 KB on a phone, and scrolling holds about 60 frames per second
- Berlin and Karachi look as before

## Facts

| Claim | State |
|---|---|
| Sun times | Calculated with the site's own formula |
| Bluefish from about mid-September | Seen in search results only |
| Anglers on the bridge at night | [Night and early morning are recommended](https://www.dailysabah.com/feature/2015/10/21/take-a-tour-around-istanbuls-best-fish-markets), 2015, seen in search results only |
| Last ferry between Kadıköy and Eminönü 23:30, first 07:00 | [Timetable site](https://www.feribotseferleri.com.tr/seferler/kadikoy-eminonu), seen in search results only; changes with season and day, and another entry shows a boat at 00:00. Check with the ferry company |
| The crossing takes about twenty minutes | Not confirmed |
| Soup restaurants that never close | [Daily Sabah](https://www.dailysabah.com/life/food/24-hour-turkey-all-about-the-soup-restaurants-that-never-close), seen in search results only |
| Simit bakers start around midnight | [One resident of Balat](https://baguetteandbluecheese.substack.com/p/wood-fired-bakeries-and-evening-rituals), seen in search results only |
| Large tankers in the strait at 02:00 | Not confirmed. Rules for large ships at night may forbid it; then the ship becomes a smaller freighter or the hour changes |

Every recognizable person must agree to be shown. Someone who lives in Istanbul should read the words before the site is shown to others.
