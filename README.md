# Azizi website walkthrough: video tools

This branch only holds the tools that film the walkthrough video of the Azizi prototype.
The website itself lives on `main` (deployed to Vercel); nothing here is deployed.

## What the film is
One continuous take of the live site (no fades between parts, no text on screen), about 4 minutes,
1920×1080 at 30 fps, with a warm voice-over (Kokoro TTS, voice `af_heart`, speed 0.92) over a soft music bed:
intro → search and filters → AI search → AI results → wishlist and compare → refine and follow-up →
home detail and project page → Register interest (the warm lead) → homepage section by section →
24/7 line → phone (framed) → end card with the logo.
Every resting frame is checked so no text or image is cut at the screen edge.

## Rebuild in a new session
    git clone -b video-tools https://github.com/wac-ed/azizi-website /home/claude/vt
    bash /home/claude/vt/setup.sh

## Make the film
    cd /home/claude/video
    python3 walk.py sheet                 # dry run: prints CUT/ok per stop, writes out/wsheet_desktop.json
    python3 wsheet.py out/wsheet_desktop.json out/ws.jpg      # contact sheet of the stops
    python3 walk.py video                 # desktop parts  -> out/w1_intro.mp4 … w8_home.mp4  (~25 min)
    python3 walk.py video phone           # phone part     -> out/w9_phone.mp4
    python3 walk.py video end             # end card       -> out/w10_end.mp4
    python3 final.py                      # phone frame, join, voice + music -> out/Azizi website walkthrough.mp4

## Files
- `video/rec.py`: frame-exact recorder (fake clock, cursor overlay, clean-frame checks).
- `video/walk.py`: the shot list. The parts and their voice lines are in one place there.
- `video/final.py`: phone framing, the desktop-to-phone dissolve, voice placement, music ducking, final mux.
- `vo/lines.py`: the voice-over script. After editing it, run `python3 /home/claude/vo2/tts.py` (needs the Kokoro
  model: `kokoro.onnx` + `voices.bin` from the kokoro-onnx v1.0 release, put in `/home/claude/vo2/models/`).
  The current lines are already in `vo/wav/`, so the model is only needed if the words change.
- `vo/music3.py`: the music bed (synthesised, no samples).
- `checks/`: quick site checks used before releases (home, lists, Venice, project page).

## 4K
For 3840×2160, film with device scale 2 (same layout, sharper): in `walk.py` set `dsf=2` for the desktop run,
extract the hero/clouds frames at 3840×2160 in `setup.sh`, and set `W, H = 3840, 2160` in `final.py`
(phone frame sizes double too). Expect about 1–1½ hours of rendering and a 250–300 MB file.

## Changing the site
`main` holds the built site as plain HTML/CSS/JS (images as .webp). Edit it there, bump `?v=` in the html files,
add a CHANGELOG entry, push `main` and a `release/vX.Y.Z` branch.
