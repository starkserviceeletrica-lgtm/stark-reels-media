#!/usr/bin/env python3
"""Camadas animadas sobre o vídeo SEM mexer na imagem original (HDR HLG do iPhone ou SDR bt709 de câmera).
- O vídeo não é convertido: sai em HEVC 10 bits HLG/bt2020, na resolução e fps originais.
- Só os gráficos (sRGB) são convertidos para HLG, com o branco no branco de referência (203 nits, ~75% do sinal).
- Áudio original sem normalizar; efeitos (sfx.py) mixados por cima, se passados.
- SDR (ex.: Sony XAVC): mantém os pixels, sai em H.264 na resolução/fps originais. --ss corta o início.
Uso: python3 edicao/motor/render_overlay_hdr.py spec.json entrada.mov saida.mov [--sfx sfx.wav] [--crf 16] [--ss 6] [--frames 2,10 (prévia)]"""
import sys, json, os, subprocess, argparse
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser()
ap.add_argument('spec'); ap.add_argument('video'); ap.add_argument('out')
ap.add_argument('--sfx'); ap.add_argument('--sfx-gain', type=float, default=0.5)
ap.add_argument('--crf', type=int, default=16); ap.add_argument('--preset', default='medium')
ap.add_argument('--maxrate', help='ex.: 18M para caber em 100 MB'); ap.add_argument('--max', type=float)
ap.add_argument('--frames'); ap.add_argument('--ss', type=float, default=0)
a = ap.parse_args()
spec = json.load(open(a.spec)); here = os.path.dirname(os.path.abspath(__file__))
probe = lambda e, s='v': subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', s, '-show_entries', e, '-of', 'csv=p=0', a.video]).decode().strip()
W, H = [int(x) for x in probe('stream=width,height').split(',')[:2]]
rot = probe('stream_side_data=rotation') or '0'
if rot.strip().lstrip('-') in ('90', '270'): W, H = H, W
fr = probe('stream=r_frame_rate').split(',')[0].split()[0]; num, den = [int(x) for x in fr.split('/')]; fps = num / den
HDR = probe('stream=color_transfer').split(',')[0] == 'arib-std-b67'
SS = ['-ss', str(a.ss)] if a.ss else []
vdur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', a.video])) - a.ss
extra = (spec.get('end') or {}).get('extra', 0)
total = min(vdur + extra, a.max or 1e9); n = int(round(total * fps)); scale = W / 1080
TAGS = ('setparams=color_primaries=bt2020:color_trc=arib-std-b67:colorspace=bt2020nc:range=tv' if HDR else
        'setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv')
PIX = 'yuv420p10le' if HDR else 'yuv420p'
TO_HLG = ('format=gbrpf32le,zscale=tin=iec61966-2-1:pin=bt709:min=gbr:t=arib-std-b67:p=bt2020:m=bt2020nc:r=tv:npl=203,'
          'format=yuv444p10le')

def page(p):
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium')
    pg = b.new_page(viewport={'width': 1080, 'height': 1920}, device_scale_factor=scale)
    pg.goto('file://' + os.path.join(here, 'overlay.html'))
    pg.evaluate('s=>init(s)', spec); pg.wait_for_timeout(500)
    return b, pg

def ov_chain(src):  # PNG RGBA sRGB -> yuva444p10le HLG (no SDR: só RGB -> YUV bt709)
    if not HDR: return f'{src}format=rgba,scale=out_color_matrix=bt709:out_range=tv,format=yuva444p[ov];'
    return (f'{src}format=rgba,split[oc][oa];[oa]alphaextract,format=gray10le[al];[oc]{TO_HLG}[oy];[oy][al]alphamerge[ov];')

if a.frames:  # prévia: compõe em HDR e mostra uma versão SDR só para conferir na tela
    os.makedirs(a.out, exist_ok=True)
    with sync_playwright() as p:
        b, pg = page(p)
        for s in [float(x) for x in a.frames.split(',')]:
            pg.evaluate('t=>setT(t)', s); pg.screenshot(path=f'{a.out}/ov.png', omit_background=True)
            fc = (ov_chain('[1:v]') + f'[0:v]format={PIX},{TAGS}[b];[b][ov]overlay=format={"yuv420p10" if HDR else "yuv420"},{TAGS},'
                  + ('zscale=tin=arib-std-b67:min=bt2020nc:pin=bt2020:t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,'
                  'tonemap=mobius:param=0.3:desat=0,zscale=t=bt709:m=bt709:r=tv,' if HDR else '') + 'scale=540:-1,format=rgb24')
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a.ss + min(s, vdur - .05)), '-i', a.video, '-i', f'{a.out}/ov.png',
                            '-filter_complex', fc, '-frames:v', '1', f'{a.out}/t{s:05.1f}.png'], check=True)
        b.close()
    os.remove(f'{a.out}/ov.png'); print('prévia em', a.out); sys.exit()

fc = (f'[0:v]format={PIX},{TAGS},setsar=1[b0];'
      f'color=c=black:s={W}x{H}:r={fr}:d={max(extra, .04)},format={PIX},{TAGS},setsar=1[c];[b0][c]concat=n=2:v=1:a=0[b];'
      + ov_chain('[1:v]') + f'[b][ov]overlay=format={"yuv420p10" if HDR else "yuv420"},{TAGS}[o]'
      )
# áudio mixado antes, num WAV já com a duração final (no gráfico único o ffmpeg cortava o áudio no fim do vídeo original)
amix_wav = a.out + '.audio.wav'
afc = (f'[0:a]aresample=48000,apad=whole_dur={total:.3f}[va];[1:a]volume={a.sfx_gain},apad=whole_dur={total:.3f}[sx];'
       f'[va][sx]amix=inputs=2:normalize=0:duration=first,atrim=0:{total:.3f}[a]' if a.sfx
       else f'[0:a]aresample=48000,apad=whole_dur={total:.3f},atrim=0:{total:.3f}[a]')
subprocess.run(['ffmpeg', '-v', 'error', '-y'] + SS + ['-i', a.video] + (['-i', a.sfx] if a.sfx else [])
               + ['-filter_complex', afc, '-map', '[a]', '-c:a', 'pcm_s24le', amix_wav], check=True)
x265 = 'colorprim=bt2020:transfer=arib-std-b67:colormatrix=bt2020nc:range=limited:repeat-headers=1'
if a.maxrate: x265 += f':vbv-maxrate={int(a.maxrate.rstrip("M"))*1000}:vbv-bufsize={int(a.maxrate.rstrip("M"))*2000}'
cmd = (['ffmpeg', '-v', 'error', '-y'] + SS + ['-i', a.video, '-f', 'image2pipe', '-framerate', fr, '-c:v', 'png', '-i', '-']
       + ['-i', amix_wav, '-filter_complex', fc, '-map', '[o]', '-map', '2:a', '-t', f'{total:.3f}',
          ] + (['-c:v', 'libx265', '-pix_fmt', 'yuv420p10le', '-preset', a.preset, '-crf', str(a.crf), '-x265-params', x265,
          '-color_primaries', 'bt2020', '-color_trc', 'arib-std-b67', '-colorspace', 'bt2020nc', '-color_range', 'tv', '-tag:v', 'hvc1']
          if HDR else ['-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-preset', a.preset, '-crf', str(a.crf)]
          + (['-maxrate', a.maxrate, '-bufsize', str(int(a.maxrate.rstrip('M')) * 2) + 'M'] if a.maxrate else [])
          + ['-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv']) + ['-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', a.out])
ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
with sync_playwright() as p:
    b, pg = page(p)
    for i in range(n):
        pg.evaluate('t=>setT(t)', i / fps)
        ff.stdin.write(pg.screenshot(type='png', omit_background=True))
        if i % 300 == 0: print(f'{i}/{n}', flush=True)
    b.close()
ff.stdin.close(); ff.wait(); os.remove(amix_wav); print('ok', a.out, n, 'quadros', W, 'x', H, f'{fps:.2f} fps', 'rc', ff.returncode)
