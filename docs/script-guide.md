# Script guide (Tagalog, ElevenLabs v4)

## What performs
- **Satisfying inside-the-body process** beats talking scenarios. A roleplay/office-scenario script got ~200 views and no likes; the inside-body "what actually happens" format is the one to make.
- One narrator, warm documentary voice ("showing a friend something cool"). Little on-screen text: the voice explains, captions carry it.
- 40-65 s. Hook in the first 2 s with a question or a "this is inside you right now" line.
- Structure:
  1. **Hook**: inside the body, tied to something relatable (fast food, milk tea, puyat, lunch).
  2. **Meet the workers**: the natural process, in simple words.
  3. **The problem**: what everyday habits do to it (no blame, no disease).
  4. **The help, one role per beat**: each ingredient type gets its own sentence, so it can get its own scene.
  5. **Product, short**: "Lahat ng ito, nasa iisang produkto: [name], [the hero number from the pack]". Optional: one printed pack line with "ayon sa pakete".
  6. **Honest line**: "Hindi nito pinapalitan ang gulay, tubig at tamang tulog. Pero dagdag na tulong ito sa team mo."
  7. **CTA**: "Nasa yellow basket lang."
  8. **FDA reminder** (full sentence, see compliance.md).

## ElevenLabs v4 format
- Text to Speech, v4 model. Audio tags in square brackets at the start of each line: `[curious, intrigued, slow]`, `[playful, warm]`, `[explaining simply]`, `[slightly concerned]`, `[brighter]`, `[friendly, product read]`, `[sincere, calm]`, `[warm smile]`, `[neutral, clear, steady pace]` for the reminder.
- Pauses: use "..." inside the sentence. No SSML `<break>` tags.
- Numbers: write as words ("Sixty billion") so the voice reads them right; change to digits in words.json for captions.
- Deliver two files: `vo_elevenlabs_v4.txt` (header line with title + voice note, then the tagged lines) and `script.txt` (the same tagged lines only; align.py ignores the tags).

## Story bank (one story per video, never repeat for the same product)
- "Workers in your tummy": meet the bacteria, junk food thins the team, three kinds of help (pre/pro/post). (examples/p4)
- "Journey of your lunch": plate -> throat -> stomach acid (most bacteria don't make it) -> intestine -> they settle, eat fibre, make butyrate. (examples/p5)
- "One night in your gut while you sleep", "What fibre actually becomes", "Why 60 billion is a big number (to scale)", "A day of milk tea vs a day of vegetables, from the bacteria's point of view".
- Other supplements: creatine (muscle cell "battery recharge", ATP), vitamin C (collagen-building), magnesium glycinate (magnesium + glycine molecule, found in greens), collagen, etc. Always describe the general known role only.
