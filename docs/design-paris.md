# Paris, top to bottom: design

**Status:** the user chose Paris and Mexico City on 2026-12-28, after a short outline. This design was approved the same day. Built, independently reviewed and on the front page since the same day, following the [build plan](plan-paris-mexico-city.md).
**Builds on:** [Berlin](design.md), [Karachi](design-karachi.md), [Istanbul](design-istanbul.md), [Tokyo](design-tokyo.md), [Prague](design-prague.md) and [the front page](design-arrivals.md). Their rules for motion, sound, accessibility, loading and tests apply here.
**Title:** a working title.

## Intent

One house in Paris on 21 June, the longest day of the year. The story starts on the roof before sunrise and moves down floor by floor, until it is under the street at night. Scrolling down is going down.

Prague shows the shortest day. Paris is its opposite: the light does not want to leave, and on this evening the whole city plays music.

## It fails if

- It becomes the Eiffel Tower, berets and accordions
- The way down is only a list of rooms, and the reader loses the feeling of one house
- The people upstairs look poor and the people below look rich, and nothing more is said about them
- The other stories get slower or change

## Approaches

| Approach | Trade-off |
|---|---|
| **A. One house, from roof to metro (chosen in the outline)** | Gives scrolling a meaning no other city has. Needs one drawing that holds together over many floors |
| B. The roofs only | Beautiful, but one view for a whole day |
| C. From Rungis market to the bakeries, following the food | Strong, but Berlin has bread and Istanbul has bread and tea |

## The day

Calculated for 21 June 2027: sunrise 05:47, sunset 21:58. Length is in screen heights.

| Clock | Chapter | Length | What happens | Main effect |
|---|---|---|---|---|
| 05:10 | Roofs | 2.5 | Chimneys and gray zinc before the sun | Swifts turn away from the cursor |
| 07:30 | Zinc | 3 | A roofer covers a bare roof | Each bit of scroll lays one more sheet, and each sheet takes the color of the sky |
| 10:00 | Sixth floor | 2.5 | A small room under the roof with one skylight | A square of sun walks across the room |
| 12:30 | Shutters | 3.5 | The front of the house | It passes from floor to floor. Shutters open by scroll, or by hand, and each window holds one small moment |
| 15:00 | Second floor | 3 | A piano teacher in the room with the high ceiling | Keys go down under the cursor, and by themselves on scroll |
| 17:30 | The stairs | 3 | The stairwell seen from above | The spiral turns, and the reader sinks through its middle |
| 19:30 | The terrace | 2.5 | The café on the ground floor fills up | Chairs unfold one after another, all facing the street |
| 21:40 | The longest evening | 4 | Four people in front of the house. The sun goes down at last and the music starts | Portraits open their pages; day turns to night |
| 00:30 | Below | 3 | Pavement, cellar, pipes, platform | The ground passes upward like a cut through the earth, and a lit train crosses it |
| 01:30 | The whole house | 2.5 | One picture from metro to roof, every window lit | The view goes all the way back up, and ends on the first picture at night |

Ten chapters and 29.5 screens, as long as the others.

### One house

The house is one drawing plan with seven levels: roof, sixth floor, fifth to third floor, second floor, stairs, ground floor, below. Colors, window sizes and the place of the stairs are fixed once, in `scripts/placeholders/paris.ts`, and every chapter uses them. The last chapter shows them all together, so a mistake would be visible there.

A small line beside the clock names the level: "Sixth floor", "Street", "Below". It is text, so it also helps readers who cannot see the pictures.

### The four people

| Person | Seen at work in | In the evening |
|---|---|---|
| The roofer | Zinc | Sees the house from below for once |
| The piano teacher | Second floor | Plays with the window open |
| The caretaker | The stairs | Knows who is not down yet |
| The metro driver | Below | Starts when the music ends |

## Reduced motion

Roofs: the swifts stand still. Zinc: bare, half covered, finished. Sun: morning and noon. Shutters: open without swinging. Keys: they change color, nothing moves. Stairs: three still views that fade into each other. Chairs: folded, then open. Below: the layers fade. The whole house: one still picture.

## Look

Morning: blue gray and pale pink. Day: limestone, cream, zinc. Evening: long gold that turns to violet. Below: white tiles and green. The Eiffel Tower is not shown. French words appear only where a sign would have them, and carry no meaning that the English does not.

## Done means

- All ten chapters and four people work with drawn stand-ins, by keyboard, with reduced motion and without JavaScript
- The order of the levels is the same in every chapter and in the last picture
- Words are readable at every point of the light changes, at 1280x800, 390x844 and 844x390
- First view within 1.5 MB on desktop and 800 KB on a phone; pictures within 6 MB; about 60 frames per second

## Facts

| Claim | State |
|---|---|
| Sunrise 05:47, sunset 21:58 on 21 June | Calculated |
| Almost eighty percent of the roofs of Paris are zinc | [UNESCO decision of 2024](https://ich.unesco.org/en/decisions/19.COM/7.B.37). Another source says "over half". The text gives no number |
| The skills of the zinc roofers are on UNESCO's list since December 2024 | [UNESCO](https://ich.unesco.org/en/RL/skills-of-parisian-zinc-roofers-and-ornamentalists-02105) |
| Small rooms under the roof, the finest floor is the second | [Paris ZigZag](https://www.pariszigzag.fr/insolite/histoire-insolite-paris/immeuble-haussmannien-paris/), seen in search results only |
| On 21 June, lines 1, 2, 4, 6, 9 and 14 ran all night in 2026 | [RATP](https://www.bonjour-ratp.fr/actualites/articles/iv-fete-de-la-musique-2026-transports/), seen in search results only. 2027 is not announced. The driver must work on one of these lines |
| A roofer at work at 07:30, a caretaker who lives in the house | Not confirmed |

Every recognizable person must agree to be shown. Someone who lives in Paris should read the words before the city is announced.
