# Karachi, night to night: design

**Status:** approved 2026-12-27. No code is written.
**Date:** 2026-12-27
**Builds on:** [the Berlin design](design.md). Its motion, sound, accessibility and loading rules apply here unless this document says otherwise.
**Title:** a working title.

## Intent

A scroll story of one full day in Karachi. It starts at 04:45 on a dark street and ends 24 hours later on the same street. By then the reader knows who is awake there.

Decided by the user: a full day from night to night; Karachi only for now; a separate story with simple links to Berlin; shared scenes plus scenes of its own; a longer list of effects than Berlin.

Assumption, not confirmed: the site stays a personal showpiece.

## Goals

- The day is held together by four people, not by sights
- Light is the main effect: the whole page follows the sun
- Every effect has a job in one chapter
- Karachi feels different from Berlin within the first two chapters
- Berlin keeps its look, addresses and behavior

## Not included

- Prague and Paris, and a full day for Berlin
- An overview page or map of cities
- An Urdu version. Local words may appear in Latin letters
- 3D or WebGL, a custom cursor in place of the normal one, and sound that starts by itself
- Real footage. Drawn placeholders are used until it exists

## It fails if

- It turns into a tour of sights
- Karachi is shown as exotic or poor instead of as a city going about its day
- The middle of the day drags
- Berlin gets slower or breaks

## Approaches considered

| Approach | Trade-off |
|---|---|
| Berlin's seven scenes with new content | Fastest; feels like a template |
| **Shared scenes plus own scenes (chosen)** | More work; Karachi keeps its character |
| Every scene from scratch | Most distinct; a second site to maintain |

## The day

Times assume early April. Calculated for 1 April 2027: sunrise 06:25, highest sun 12:36, sunset 18:48, full darkness 20:05. Length is in screen heights.

| Clock | Chapter | Length | What happens | Main effect |
|---|---|---|---|---|
| 04:45 | Before | 2.5 | Dark lanes and flat roofs | Cursor lights the windows |
| 05:08 | The call | 2.5 | Light spreads from a minaret | Roofs light one by one |
| 05:25 | Harbour | 3 | Wooden boats, ice, baskets, the auction | Drifting pictures |
| 05:42 | Chai | 2.5 | Tea poured from high up | Hold or scroll to pour; zoom into the cup |
| 06:12 | Sunrise | 2.5 | Boats against the light | Night turns to day |
| 08:00 | The bride | 3 | A ride in a decorated W-11 minibus | The street moves sideways |
| 11:00 | White heat | 2 | An empty street, a chai stall in the shade | Shadows shrink, then stretch |
| 16:30 | Tape ball | 2 | Cricket in a side street | Moving type |
| 18:20 | Sea View | 2.5 | Families and camels at the water | Day turns back to night |
| 21:00 | Burns Road | 3 | Smoke, grills, crowds | A picture grid opens into one dish |
| 01:00 | The four | 3 | The four people, off work or starting | Portraits open their pages |
| 04:45 | Again | 1 | The first picture, now with four windows lit | The loop closes |

29.5 screens, against 18 in Berlin.

### The four people

| Person | Seen at work in | Text idea |
|---|---|---|
| The fisher | Harbour | Sleeps while the city works |
| The chai maker | Chai, White heat | Knows everyone's order and nobody's name |
| The bus driver | The bride, Sea View | Drives the same street, never the same crowd |
| The grill cook | Burns Road | Starts when others finish |

They are shown in passing during the day and never explained there. At 01:00 their portraits appear together and open their pages, as in Berlin. "Skip to the people" leads straight there.

## The scenes Karachi adds

**The call.** A wide view over roofs with one minaret. Scrolling sends a ring of light outward, and each roof lights as it is reached. Reduced motion: three calm steps. The recorded call is not used; the scene has street sound only. Using a real recording needs permission and a decision by the user.

**The pour.** A stream of tea grows down the screen from one cup to another while steam rises. Scrolling pours it. Holding the mouse button, a finger or the space bar also pours it, by moving the page forward gently; letting go stops it at once. Holding is an extra: the reader can always scroll on. At the end the view sinks into the cup, and its gold becomes the sunrise. Reduced motion: a finished picture fades in, with no holding and no zoom.

**The ride.** Scrolling down moves the street sideways past the bus windows, in three layers. The window frame stays still. The bus fills the screen as it arrives and as it leaves. Reduced motion: three still views that cross-fade.

**White heat.** The emptiest chapter, on purpose. Pale colors, one line of text, and shadows that follow the clock: shortest at 12:36, then longer to the other side. Shadows are separate layers that stretch and lean. Reduced motion: three still positions.

**Tape ball.** Large words are bowled, hit and caught. They keep their order and stay readable at every scroll position, and the text is one normal sentence for screen readers. Reduced motion: the sentence fades in.

**The grid.** Nine pictures of food arrive in columns, spread apart, and the middle one opens to fill the screen. Reduced motion: the grid fades in, then the one picture.

## The clock and the light

- The clock runs 24 hours: 04:45 through midnight to 04:45.
- Inside a chapter the clock may change pace. Sunrise spends most of its length on 06:12 to 06:40, then runs quickly to 08:00. Sea View does the same around 18:48.
- Page colors, shades and the ink of the clock depend on the clock time. They change from night to day at sunrise, and back at sunset. Text stays readable at every moment.
- Every chapter has its own link by time. The last one is `/karachi#again`, because its time is used twice.

## Start now

Under the opening title: "It is 14:20 in Karachi. Start here." It uses Karachi's real time from the reader's own device, not their location. A click fades to that moment in the story. Without JavaScript the line is not shown.

## The loop

The last picture is the first one, with four windows lit. A link, "Begin again", returns to the start with no visible cut. The page does not loop by itself, so the footer and its links stay reachable.

## All effects and their jobs

| Effect | Where |
|---|---|
| 1. Section transitions | Between all chapters; own ones in Chai, The bride and Sea View |
| 2. Page transitions | Portraits growing into person pages |
| 3. Parallax | Before, The bride |
| 4. Scroll animation | The call, White heat |
| 5. Cursor interaction | Before, Again |
| 6. Media showcase | Harbour, Burns Road, person pages |
| 7. Micro interactions | Buttons, cards, menu, clock |
| 8. Light that follows the sun | Everywhere |
| 9. Zoom-through | Chai into Sunrise |
| 10. Moving type | Tape ball |
| 11. Sideways scene | The bride |
| 12. Hold to act | Chai |
| 13. Looping ending | Again |
| 14. Start now | Opening |

## Look

- Night: deep teal. Dawn: dusty gold. Noon: almost white. Evening: orange into violet. Burns Road: warm bulbs on black.
- Hot pink belongs to the bus and is never used for text.
- The same typeface as Berlin.

## Draft text

To be replaced with real voices.

- Before: "The heat is asleep too."
- The call: "One voice, then a thousand windows."
- Harbour: "The sea is sold by the basket."
- Chai: "Higher. It cools on the way down."
- Sunrise: "For a moment, nobody honks."
- The bride: "They call her the bride. Only a dozen are still dressed."
- White heat: "Nothing moves that does not have to."
- Tape ball: "One roll of tape makes any street a stadium."
- Sea View: "Everyone comes to watch the same thing leave."
- Burns Road: "Dinner is a street."
- The four: "You passed them all today."
- Again: "Someone is already up."

## How it is built

- **One content folder per city** with chapters, people, colors and credits. The clock, story, sound, menu and overlay receive a city instead of importing Berlin.
- **Shared scenes** used here: opening, drifting pictures, night to day in both directions, people. They take their text and media from the city.
- **Own scenes** live beside the shared ones and follow the same interface.
- Each page loads only its own scenes. Media goes in `public/media/karachi/`. Berlin's files stay where they are.
- No new libraries.

Pages: `/karachi`, and `/karachi/people/fisher`, `/chai-maker`, `/bus-driver`, `/grill-cook`. `/about` covers both cities. The chapter menu and footer of each city link to the other as normal page loads.

## Order of work

Each step ends with a working site.

1. Make the engine work with any city, any number of chapters and a clock that passes midnight. Berlin is unchanged and all its tests still pass, without weaker checks.
2. The night half: Before to Sunrise, plus the people. Stop and look at it together.
3. The day half: The bride to Sea View.
4. The evening: Burns Road, Again, Start now.

## Limits

| Item | Desktop | Phone |
|---|---|---|
| Loaded before first view | 1.5 MB | 800 KB |
| All media if the reader scrolls to the end | 12 MB | 6 MB |

Sound is not counted, because it loads only when turned on.

## Done means

- Twelve chapters and four person pages work with placeholders
- The clock is right in both directions, past midnight, on jumps, after Back and reload, and after rotating the phone
- Start now is right at any hour, for readers in any time zone
- Usable by keyboard, with reduced motion and without JavaScript
- Text and clock are readable at every point of both light changes
- Berlin's addresses work and its screens look as before
- Limits are met, and scrolling holds about 60 frames per second in the same test as Berlin

## Facts

| Claim | State |
|---|---|
| Sun times | Calculated |
| 05:08 for the call | Calculated for 1 April; check a local timetable |
| First fish auction in the early morning | Reported by Dawn, seen in search results only; exact time unknown |
| About a dozen decorated W-11 buses left | [Arab News, December 2025](https://www.arabnews.com/node/2624815/pakistan), seen in search results only |
| Tape ball cricket comes from Karachi | [Widely credited](https://en.wikipedia.org/wiki/Tape_ball), origin disputed |
| Crowds at Sea View around sunset | Several travel guides |
| Burns Road busiest from 20:00 to midnight | One guide; whether it is closed to traffic is disputed |
| Bus at 08:00, cricket at 16:30, a quiet midday | Not confirmed; ask someone in Karachi |

Every recognizable person must agree to be shown, and filming at the harbour needs permission.

## The user decides

- Who films Karachi: a trip, someone local, or licensed clips. Building does not wait for this.

## Left to the builder

Layer counts, curves, exact colors and placeholder drawings, within the rules above.

## Set aside for later

- **Prague:** gas lamps on Charles Bridge; night trams meeting at Lazarská; river mist that parts.
- **Paris:** a descent from the zinc roofs to the street; first metro at 05:30; Rungis; shop shutters rolling up.
- **Berlin** as a full day.
