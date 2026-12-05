# TikTok supplement explainer (skill)

An agent skill that makes TikTok Shop affiliate videos for supplements: a realistic inside-the-body journey (ChatGPT art, animated in code), Tagalog ElevenLabs voice-over, word-synced captions, sound design, the real product for about 3 s, yellow-basket CTA and the PH FDA reminder. Output: 1080x1920, 60 fps MP4.

**Agents: start with [SKILL.md](SKILL.md).**

## Use it with an agent
- **Claude Code**: copy or clone this folder into `~/.claude/skills/tiktok-supplement-explainer/` (or a project's `.claude/skills/`), then ask "make the next supplement video for <product>".
- **Any other agentic LLM** (Codex, Cursor, Gemini CLI, ...): open this repo as the workspace and say "Follow SKILL.md to make a video for <product>".

## Setup
```
cd engine && npm install && cd ..
pip install -r engine/requirements.txt
```
Needs ffmpeg, Chrome or Edge (`CHROME=/path` to override), Python 3.10+, Node 18+. For art: Codex CLI signed in with ChatGPT (`codex login`), or paste the briefs into ChatGPT yourself.

Test the engine: `node engine/render.mjs template template/test.mp4`

## Layout
```
SKILL.md            the workflow the agent follows
docs/               compliance, script, art, animation recipes, captions, product research
engine/             render.mjs (headless Chrome + WebCodecs + ffmpeg), align.py (faster-whisper),
                    sfx.py (layered SFX mix), cutout.py (magenta key), art.sh (ChatGPT via Codex CLI)
engine/sfx/         CC0 sound effects (see LICENSE files)
template/           starter ep.js (renders without art)
examples/p4, p5     two shipped DailyPlus episodes: script, word times, cues, art briefs, ep.js, caption
```
The examples don't include the product photo, the voice-over or the generated images: put your own in `art/`, `data/` and `vo.wav` to re-render them.

## Licences
Code: yours. Sound effects: CC0 (engine/sfx/*/LICENSE). Font: Roboto, SIL OFL 1.1. Product images, voice-overs and music are not included; use your own, with the rights to use them.
