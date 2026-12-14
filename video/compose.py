"""Put the phone recording inside a phone on the dark background, with its captions beside it;
then join every shot into the final film."""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFilter

OUT = '/home/claude/video/out'
W, H = 1920, 1080
SCR_W, SCR_H = 415, 900                 # the phone screen in the film (393 x 852 at 1.056)
PX, PY = 1290 - SCR_W // 2, (H - SCR_H) // 2
FONT_LIGHT = '/usr/share/fonts/opentype/inter/InterDisplay-Light.otf'
FONT_MED = '/usr/share/fonts/opentype/inter/Inter-Medium.otf'


def find_font(name):
    out = subprocess.run(['fc-match', '-f', '%{file}', name], capture_output=True, text=True).stdout
    return out


def phone_art():
    """background (with a soft glow) and the phone body with a hole for the screen"""
    bg = Image.new('RGB', (W, H), '#14100d')
    glow = Image.new('L', (W, H), 0)
    ImageDraw.Draw(glow).ellipse([PX - 360, PY - 120, PX + SCR_W + 360, PY + SCR_H + 120], fill=90)
    glow = glow.filter(ImageFilter.GaussianBlur(160))
    bg = Image.composite(Image.new('RGB', (W, H), '#3a2c21'), bg, glow)
    bg.save(f'{OUT}/phone_bg.png')
    body = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(body)
    b = 18
    d.rounded_rectangle([PX - b, PY - b, PX + SCR_W + b, PY + SCR_H + b], radius=64, fill='#0d0a08', outline='#4a3d33', width=2)
    hole = Image.new('L', (W, H), 0)
    ImageDraw.Draw(hole).rounded_rectangle([PX, PY, PX + SCR_W, PY + SCR_H], radius=48, fill=255)
    body.putalpha(Image.eval(Image.composite(Image.new('L', (W, H), 0), body.getchannel('A'), hole), lambda v: v))
    d = ImageDraw.Draw(body)
    # no camera notch: it would sit over the site's centred logo
    body.save(f'{OUT}/phone_frame.png')


def esc(t):
    return t.replace('\\', '\\\\').replace(':', '\\:').replace("'", '’').replace('%', '\\%')


def phone_film(name='c7_phone'):
    meta = json.load(open(f'{OUT}/{name}.captions.json'))
    fps, total = meta['fps'], meta['frames'] / meta['fps']
    spans, cur = [], None
    for f, text in meta['captions']:
        t = f / fps
        if cur: spans.append((cur[0], t, cur[1])); cur = None
        if text: cur = (t, text)
    if cur: spans.append((cur[0], total, cur[1]))
    font_l, font_m = find_font('Inter Display:light'), find_font('Inter:medium')
    draws = [f"drawtext=fontfile='{font_m}':text='ON THE PHONE':fontsize=15:fontcolor=0xbfae9c:x=300:y=430:alpha=1"]
    for a, b, text in spans:
        al = f"if(lt(t,{a:.3f}),0,if(lt(t,{a + .4:.3f}),(t-{a:.3f})/.4,if(lt(t,{b - .4:.3f}),1,if(lt(t,{b:.3f}),({b:.3f}-t)/.4,0))))"
        draws.append(f"drawtext=fontfile='{font_l}':text='{esc(text)}':fontsize=54:fontcolor=white:x=300:y=470:alpha='{al}'")
    fc = (f"[1:v]scale={SCR_W}:{SCR_H}:flags=lanczos[s];[0:v][s]overlay={PX}:{PY}[a];[a][2:v]overlay=0:0[b];"
          f"[b]{','.join(draws)},format=yuv420p[v]")
    tmp = f'{OUT}/c7_phone_framed.part.mp4'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-loop', '1', '-framerate', str(fps), '-i', f'{OUT}/phone_bg.png',
                    '-i', f'{OUT}/{name}.mp4', '-loop', '1', '-framerate', str(fps), '-i', f'{OUT}/phone_frame.png',
                    '-filter_complex', fc, '-map', '[v]', '-t', f'{total:.3f}', '-r', str(fps),
                    '-c:v', 'libx264', '-crf', '17', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', tmp], check=True)
    os.replace(tmp, f'{OUT}/c7_phone_framed.mp4')


ORDER = ['c1_hero', 'c2_search', 'c3_ask', 'c3_results', 'c4_home', 'c5_listing', 'c6_project', 'c7_phone_framed', 'c9_end']


def join(name='Azizi walkthrough.mp4', parts=None):
    parts = parts or ORDER
    with open(f'{OUT}/list.txt', 'w') as f:
        for p in parts:
            f.write(f"file '{OUT}/{p}.mp4'\n")
    tmp = f'{OUT}/join.part.mp4'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{OUT}/list.txt', '-c', 'copy',
                    '-movflags', '+faststart', tmp], check=True)
    os.replace(tmp, f'{OUT}/{name}')


if __name__ == '__main__':
    step = sys.argv[1]
    if step == 'art': phone_art()
    if step == 'phone': phone_art(); phone_film()
    if step == 'join': join(*(sys.argv[2:3] or []), parts=sys.argv[3:] or None)
