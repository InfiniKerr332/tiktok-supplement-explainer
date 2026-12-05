# Art guide (ChatGPT images)

The look: **realistic 3D medical / scientific illustration**, like the first page of Google Images for the subject, so viewers recognise it. Microbes must look like the real ones (Lactobacillus = rod, Bifidobacterium = Y-shaped, Streptococcus = chain of spheres). Real food photos for food. Never cartoon mascots.

## Style line (start every brief with it)
```
STYLE: realistic 3D medical / scientific illustration, like a high-end biology documentary or textbook render (as you would find on Google Images for this subject), cinematic soft lighting, subsurface scattering, shallow depth of field, accurate anatomy, clean and not gory. No text, no labels, no letters, no watermark.
```

## Backgrounds (full frame)
"Vertical 9:16 full-frame (portrait 1024x1536)." Then describe the place and **leave open space** where the action happens:
- `r_lumen`: inside the small intestine looking down the tunnel, folds receding, centre open (good for fly-through, food travelling away).
- `r_villi`: forest of villi in the bottom half, open hazy space on top (the colony's home).
- `r_cells`: epithelial cells like cobblestones with nuclei, under a thin mucus layer, bottom 60%, open top (postbiotics land here).
- `r_stomach`: folded stomach wall around a glowing yellow-green acid pool in the lower half.
- `r_throat`: down the esophagus, smooth pink tube receding into darkness.
- `r_plate`: top-down real food photo (Filipino lunch), plate centred.
All of these exist in `examples/*/briefs/`.

## Sheets (things that move)
Add: `SPECIMEN SHEET on a flat solid pure magenta (#FF00FF) background for cutting out, nothing else on the background, no shadows on the background, every object well separated with lots of magenta between them. FOUR ... objects in one row, each the same size: (1) ..., (2) ..., (3) ..., (4) ...`
Examples: the three bacteria + an inulin fibre chain; butyrate ball-and-stick molecule + oil droplet + sugar cube + plant fibre.
- Cut out with `engine/cutout.py <ep> art/sheet.png --split a,b,c,d`. Purple/violet objects: add `--soft`, or the key eats into them.
- Check the result in one composite and rename; order is not guaranteed.

## Generating
- `bash engine/art.sh brief.txt out.png` drives the Codex CLI with the user's ChatGPT login. **Strictly one at a time.** Run the batch in the background.
- If Codex isn't available: give the user the briefs to paste into ChatGPT and ask them to save each image to `art/<name>.png`.
- Coordinates: a 1024x1536 image covers the 1080x1920 frame at scale 1.25 with x offset -100, so frame = (img_x*1.25 - 100, img_y*1.25).
