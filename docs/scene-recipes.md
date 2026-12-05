# Scene recipes (canvas 2D, 1080x1920, 60 fps)

`ep.js` draws one frame for time `t` with no state, so every motion is a function of `t` and the word times. `engine/src/kit.js` gives `W, H, clamp, lerp, E.{io,out,whip,lin}, at(t,t0,d,ease)` (0->1 ramp), `pop(t,t0,d)` (overshoot pop-in) and `img()`. Captions are drawn by the engine from `words.json` (groups of 3 words, `KEY` words yellow, centred at y 1430).

Copy helpers from `examples/p5/ep.js` (the cleanest), where each recipe below is a named function.

## Timeline
- Write the word times as a `T = { word: seconds }` table straight from words.json (avoids duplicate-key confusion).
- Scenes are functions in `SC = [plate, throat, stomach, ...]` with blend points `X = [[start, dur], ...]`. `draw()` cross-fades neighbours with a **zoom-through**: incoming scale 1.3 -> 1, outgoing 1 -> 3 (squared), each zoomed about its focus point `FOC[i]`. Never let an incoming scene start smaller than 1 (its edges show).
- `blur(t)` returns 5 during the fast transitions (motion-blur sub-samples), else 1.
- White flash (`glow` at full screen) into and out of the product shot.

## Building blocks
| Recipe | Where | How |
|---|---|---|
| Breathing background | every scene | `zoomAt(g, 1.04 + .03*sin(t*.5), ...)` + `cover()`; small rotation only (`sin(t*.5)*.03`), never `t*k` (corners show) |
| Depth specks | every scene | `specks()` drifting glow dots, faster = falling feel |
| Colony with depth | p4/p5 `colony` | ~40 microbes, depth z 0.3-1.25; far ones use pre-blurred copies (`blurred()` at load), near big ones heavily blurred; `wander()` drift + `sin` wiggle + 4% squash pulse |
| Food flies away down a tunnel | p4 `lumen` | position eases to the vanishing point, size `h0 * 0.06^f`, spin |
| Fall into liquid | p5 `stomach` | ease-in fall, splash `ripple()` rings, sizzle glow, then break into wedge pieces (clip arcs) that drift apart and fade |
| Break a fibre apart | p4/p5 `villi` | draw the fibre image as N slices; slices separate + rotate on the word, shrink, sparkle crumbs fly into the bacteria |
| Most don't survive | p5 `stomach` | per microbe `d` ramp: cross-fade to a pre-made grey copy (`grey()`), shrink, fizz bubbles, fade; survivors get a green glow and move on |
| Eat + divide | p4 `drawHero` | food chain flies in, shrinks into the cell, gold glow, the cell stretches (squash) then a twin slides out of it |
| Newcomers stream in | p4 probiotics, p5 `stream` | quadratic-bezier path from off-screen, 3 ghost trails, land with squash bounce + ring |
| Made and used | p4/p5 `cells` | molecules pop out of bacteria, curve down to target cells, cells bloom with additive warm glow + ellipse ripple |
| Three become one | p4 `cells` | three items orbit, spiral to the centre, white flash -> product |
| Real product (~3 s) | `product()` | soft gradient + bokeh, pouch eases up, light sweep on the brand name, push in on the hero number (e.g. 60 BILLION CFU), then zoom-through out |
| Burst on the number | `closing()` | the colony flies out from the centre to its places as the number is said |
| Label quote | p5 `closing` | crop the real printed line from the pouch photo, show it big on a white card "NAKASULAT SA PAKETE:", underline the key words on the word |
| Real objects as asides | `bubbleCircle()` | real photos (veg, water, plate) inside glass bubbles; a red slash for "no water needed" |
| CTA + reminder | `basket()`, `arrow()`, card | basket lower-left at (210,1720) with arrow, then the FDA card over a blurred background to the end |

## Quality checklist
- Something moves in every layer at every moment; every voice beat has an action on its word.
- Hero objects big (microbe heroes ~250 px tall), clutter thin (cut the colony if heroes get lost).
- Nothing important in y 1330-1530 (captions) or over the product.
- Product total screen time about 3 s (+ short label crops only when quoted).
