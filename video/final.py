"""Frame the phone part, join the parts, lay the voice and the music under it."""
import json, os, subprocess
import numpy as np, soundfile as sf
from PIL import Image, ImageDraw, ImageFilter

OUT = '/home/claude/video/out'
VO = '/home/claude/vo2'
W, H, FPS = 1920, 1080, 30
SCR_W, SCR_H = 415, 900
PX, PY = (W - SCR_W) // 2, (H - SCR_H) // 2
XF = 0.8            # desktop to phone hand-over


def run(*a):
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *a], check=True)


def dur(p):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p],
                                capture_output=True, text=True).stdout)


def phone_art():
    bg = Image.new('RGB', (W, H), '#14100d')
    glow = Image.new('L', (W, H), 0)
    ImageDraw.Draw(glow).ellipse([PX - 420, PY - 140, PX + SCR_W + 420, PY + SCR_H + 140], fill=95)
    glow = glow.filter(ImageFilter.GaussianBlur(170))
    Image.composite(Image.new('RGB', (W, H), '#3a2c21'), bg, glow).save(f'{OUT}/w_phone_bg.png')
    body = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    b = 18
    ImageDraw.Draw(body).rounded_rectangle([PX - b, PY - b, PX + SCR_W + b, PY + SCR_H + b], radius=64, fill='#0d0a08', outline='#4a3d33', width=2)
    hole = Image.new('L', (W, H), 0)
    ImageDraw.Draw(hole).rounded_rectangle([PX, PY, PX + SCR_W, PY + SCR_H], radius=48, fill=255)
    a = body.getchannel('A'); a.paste(0, mask=hole); body.putalpha(a)
    body.save(f'{OUT}/w_phone_frame.png')


def phone_film():
    phone_art()
    t = dur(f'{OUT}/w9_phone.mp4')
    run('-loop', '1', '-framerate', str(FPS), '-i', f'{OUT}/w_phone_bg.png', '-i', f'{OUT}/w9_phone.mp4',
        '-loop', '1', '-framerate', str(FPS), '-i', f'{OUT}/w_phone_frame.png',
        '-filter_complex', f'[1:v]scale={SCR_W}:{SCR_H}:flags=lanczos[s];[0:v][s]overlay={PX}:{PY}[a];[a][2:v]overlay=0:0,format=yuv420p[v]',
        '-map', '[v]', '-t', f'{t:.3f}', '-r', str(FPS), '-c:v', 'libx264', '-crf', '17', '-preset', 'veryfast', f'{OUT}/w9_framed.mp4')


DESK = ['w1_intro', 'w2_filters', 'w3_ai', 'w4_results', 'w5_saves', 'w6_detail', 'w7_lead', 'w8_home']


def picture():
    with open(f'{OUT}/wlist.txt', 'w') as f:
        for p in DESK:
            f.write(f"file '{OUT}/{p}.mp4'\n")
    run('-f', 'concat', '-safe', '0', '-i', f'{OUT}/wlist.txt', '-c', 'copy', f'{OUT}/w_desk.mp4')
    d = dur(f'{OUT}/w_desk.mp4')
    # the desktop hands over to the phone with a short dissolve, then the end card follows
    run('-i', f'{OUT}/w_desk.mp4', '-i', f'{OUT}/w9_framed.mp4', '-i', f'{OUT}/w10_end.mp4',
        '-filter_complex', f'[0:v][1:v]xfade=transition=fade:duration={XF}:offset={d - XF:.3f}[x];[x][2:v]concat=n=2:v=1:a=0,format=yuv420p[v]',
        '-map', '[v]', '-r', str(FPS), '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', f'{OUT}/w_picture.mp4')
    return d


def sound(desk_d):
    film = dur(f'{OUT}/w_picture.mp4')
    phone_d = dur(f'{OUT}/w9_framed.mp4')
    starts = []
    for name, off in (('desktop', 0.0), ('phone', desk_d - XF), ('end', desk_d - XF + phone_d)):
        log = json.load(open(f'{OUT}/walk_{name}.json'))
        starts += [(off + t, k) for t, k in log['vo']]
    SR = 24000
    voice = np.zeros(int((film + 1) * SR), dtype=np.float32)
    for t, k in starts:
        a, sr = sf.read(f'{VO}/{k}.wav', dtype='float32'); assert sr == SR
        i = int(t * SR); voice[i:i + len(a)] += a[:len(voice) - i]
    voice *= 0.92 / max(1e-6, np.abs(voice).max())
    sf.write(f'{OUT}/w_voice.wav', voice, SR)
    t_ask = next(t for t, k in starts if k == 'ai')
    subprocess.run(['python3', '/home/claude/vo/music3.py', f'{film:.2f}', f'{t_ask:.2f}', f'{film - 1.5:.2f}', '0', f'{OUT}/w_music.wav'], check=True)
    # music sits low and dips further while the voice speaks
    run('-i', f'{OUT}/w_voice.wav', '-i', f'{OUT}/w_music.wav',
        '-filter_complex', '[0:a]aresample=48000,asplit[v1][v2];[1:a]aresample=48000,volume=0.42[m];'
                           '[m][v1]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=600[md];'
                           f'[md][v2]amix=inputs=2:duration=longest:normalize=0,afade=t=out:st={film - 2.0:.2f}:d=2,alimiter=limit=0.95[a]',
        '-map', '[a]', '-t', f'{film:.3f}', '-c:a', 'pcm_s16le', f'{OUT}/w_mix.wav')
    final = f'{OUT}/Azizi website walkthrough.mp4'
    run('-i', f'{OUT}/w_picture.mp4', '-i', f'{OUT}/w_mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
        '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', final)
    print('film', film, 'lines', len(starts))


if __name__ == '__main__':
    phone_film()
    d = picture()
    sound(d)
