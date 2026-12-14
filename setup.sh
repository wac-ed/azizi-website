#!/bin/bash
# Rebuild the video workspace in a fresh session. Run from this branch's folder:  bash setup.sh
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
# 1. the site to film = the main branch, served locally
[ -d /home/claude/dist ] || git clone -q --depth 1 -b main https://github.com/wac-ed/azizi-website /home/claude/dist
cp "$HERE/site-build/serve.sh" /tmp/serve.sh; chmod +x /tmp/serve.sh
(setsid nohup /tmp/serve.sh >/dev/null 2>&1 &)
# 2. tools where the scripts expect them
mkdir -p /home/claude/video/out /home/claude/vo2 /home/claude/vo /home/claude/vxframes/hero /home/claude/vxframes/clouds
cp "$HERE"/video/*.py /home/claude/video/
cp "$HERE"/vo/{lines.py,tts.py,durs.json} /home/claude/vo2/; cp "$HERE"/vo/wav/*.wav /home/claude/vo2/
cp "$HERE"/vo/music3.py /home/claude/vo/
cp "$HERE"/checks/*.py /tmp/ 2>/dev/null || true
# 3. the hero and clouds films as frames, so they play at true speed while filming frame by frame
ffmpeg -v error -y -i /home/claude/dist/assets/hero.mp4   -vf scale=1920:1080 -q:v 3 /home/claude/vxframes/hero/%03d.jpg
ffmpeg -v error -y -i /home/claude/dist/assets/clouds.mp4 -vf scale=1920:1080:flags=lanczos -q:v 3 /home/claude/vxframes/clouds/%03d.jpg
# 4. python bits
pip install -q --break-system-packages playwright numpy soundfile pillow kokoro-onnx 2>/dev/null || true
python3 -m playwright install chromium >/dev/null 2>&1 || true
echo "ready: cd /home/claude/video && python3 walk.py sheet   (dry run)   |   python3 walk.py video; python3 walk.py video phone; python3 walk.py video end; python3 final.py"
