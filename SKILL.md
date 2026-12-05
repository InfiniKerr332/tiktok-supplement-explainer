---
name: tiktok-supplement-explainer
description: Makes a TikTok Shop affiliate video (9:16, 1080x1920, 60 fps, Tagalog voice-over) that sells a supplement by showing what happens INSIDE the body: a realistic 3D-medical-style journey (gut, stomach, cells, microbes, molecules) drawn by ChatGPT and animated in code, with the real, unaltered product shown for about 3 seconds, word-synced captions, layered sound effects, a yellow-basket call to action and the PH FDA reminder. Use when the user asks for a supplement / health-product affiliate video, a "what it does inside your body" animation, a TikTok Shop PH explainer, or the next video for a product.
---

# TikTok supplement explainer

You produce one finished video per run: script -> (user records voice) -> art -> code animation -> sound -> render -> caption.
Everything in a video is a pure function of time, so renders are exact and repeatable. Read these before starting:

- `docs/compliance.md` - **hard rules. Breaking one can get the account or product banned. Read every time.**
- `docs/script-guide.md` - how to write the ElevenLabs v4 script that performs.
- `docs/art-guide.md` - ChatGPT image briefs and cut-outs.
- `docs/scene-recipes.md` - the animation building blocks and the timeline pattern.
- `docs/captions.md` - the post caption + hashtag format.
- `examples/p4` (DailyPlus "three helps") and `examples/p5` (DailyPlus "journey of your lunch") are two complete, shipped episodes. Copy from them.

## What the user gives you
1. The product: TikTok Shop link, screenshots or the listing image. **The product must appear exactly as it is.**
2. The voice-over, recorded by the user in ElevenLabs (v4 model) from the script you write. You never generate the final voice yourself.

## Setup (once)
```
cd engine && npm install            # esbuild
pip install -r engine/requirements.txt
```
Also needed: `ffmpeg` on PATH, Google Chrome or Edge (or set `CHROME=/path/to/chrome`), and for art either the Codex CLI signed in with ChatGPT (`codex login`) or the user pasting briefs into ChatGPT.
Each video lives in its own folder, e.g. `episodes/p6/` with `briefs/ art/ data/`.

## Workflow

### 1. Product + angle
- If the user hasn't chosen a product: see `docs/research.md` (FastMoss, commission 15-35%, growth, affiliates).
- Get the real product image. Ask before downloading anything. Cut it out (`engine/cutout.py`, or crop a clean listing image) to `data/pouch.png` (any name). Never redraw, recolour, retouch or regenerate the product with AI.
- Read the pack's own printed wording (claims panel, badges, CFU/mg numbers). Only these words may be quoted about the product, with "ayon sa pakete".
- Pick ONE inside-body story the video will tell (see the story bank in `docs/script-guide.md`). It must be different from the product's earlier videos.

### 2. Script -> STOP
Write `vo_elevenlabs_v4.txt` (with [audio tags]) and `script.txt` (same text, no header). Show the script to the user and **stop until they send the recorded voice-over.**

### 3. Align the voice
Put the file at `<ep>/vo.wav` (`ffmpeg -i in.mp3 -ar 48000 -ac 1 <ep>/vo.wav`), then:
```
python engine/align.py <ep>          # -> words.json [[word,start,end],...] + heard.txt
```
Fix number words to digits in words.json if the captions should show digits (e.g. "Sixty" -> "60"). Print the word times and plan every visual beat on them. The video's `DUR` = voice length + 0.6 s.

### 4. Art (start early, it is the slow part)
Write briefs (`docs/art-guide.md`) and generate them **strictly one at a time**:
```
(for n in r_stomach r_villi ...; do bash engine/art.sh <ep>/briefs/$n.txt <ep>/art/$n.png || echo FAIL $n; done) > <ep>/art/_batch.log 2>&1
```
Run it in the background and keep working. Each image takes 1-3 minutes. Look at every image once (one composite image, not one by one) and check the layout: where the open space, the tunnel's vanishing point and the floor/surface are.
Reuse earlier episodes' plates and microbes when they fit; only generate what is new.

### 5. Cut-outs
```
python engine/cutout.py <ep> <ep>/art/sheet.png --split name1,name2,name3,name4    # add --soft for purple/pink objects
```
Then **check all cut-outs in one composite image**: ChatGPT often reorders objects on a sheet, so rename files to match what they actually show.

### 6. Animate: `<ep>/ep.js`
Start from `template/ep.js` or an example. Exports: `DUR`, `KEY` (caption words shown in yellow), `load()`, `draw(g, t, D)`, optional `blur(t)` (motion-blur samples). Rules:
- One continuous journey: scenes **zoom into each other** (outgoing pushes to 3x and fades, incoming settles from 1.3x). No hard cuts, nothing static: every layer drifts, wiggles or breathes.
- Each beat of the voice gets a visible ACTION timed to its word (things arrive, break, divide, glow, dissolve), not just a zoom.
- One distinct scene per ingredient/role (e.g. prebiotics = food, probiotics = new members, postbiotics = what they make).
- Product on screen for about **3 s** (max ~4 s for the main shot; short crops of the real label/badges are allowed when the voice quotes them).
- Keep important visuals out of the caption band, y 1330-1530.
- End: yellow basket + arrow lower-left on "yellow basket", then the PH FDA reminder card (full sentence) until the end.

### 7. Check with ONE contact sheet
```
node engine/render.mjs <ep> sheet.jpg --stills 1.5,4,7,10,13,16,19,22,25,28,31,34,37,40,43,46,49,52,55,58
```
Look for: exposed frame corners (rotation/zoom too small), objects too small or lost in clutter, things covering the product or captions, wrong cut-out names. Fix, then re-check only the frames that changed.

### 8. Sound + render
`<ep>/cues.json`: `[[time, key, gain_dB], ...]`, one cue per visual action (about 30-40 a minute; `python engine/sfx.py --list` shows the keys).
```
python engine/sfx.py <ep>/cues.json <DUR> <ep>/mix_fx.wav <ep>/vo.wav
# optional music bed (user-supplied royalty-free track, e.g. Pixabay), very quiet:
ffmpeg -y -i <ep>/mix_fx.wav -stream_loop -1 -i music.mp3 -filter_complex "[1:a]volume=-26dB,afade=t=out:st=<DUR-2>:d=2[b];[0:a][b]amix=inputs=2:duration=first:normalize=0" -t <DUR> <ep>/mix.wav
node engine/render.mjs <ep> <ep>/final.mp4 --audio <ep>/mix.wav           # 1080x1920, 60 fps, ~2 min for 60 s
ffmpeg -y -i <ep>/final.mp4 -c:v libx264 -crf 23 -preset slow -c:a copy <ep>/final_send.mp4   # under 30 MB for sending/uploading from phone
```
Grab 2-3 frames from the final file at scene transitions to confirm (`ffmpeg -ss <t> -i final.mp4 -frames:v 1 f.jpg`).

### 9. Caption
Write `<ep>/post_caption.txt` in the format of `docs/captions.md` (one SEO sentence + 3-5 lowercase hashtags). Remind the user to switch on TikTok's **AI-generated content** label when posting.

## Efficiency
- Never view images one at a time when a composite works. One contact sheet per check.
- Generate art in the background while you write ep.js.
- Reuse art and code from `examples/`.
