#!/usr/bin/env python3
"""Grava o trailer v4 quadro a quadro (relogio virtual, 60 fps) e monta o mp4 com ffmpeg.
    python record.py landscape|portrait [--frames A:B] [--sheet N] [--out arquivo.mp4]
O jogo roda de verdade no Chrome (modulos reais); o tempo e o Math.random sao controlados (clock.js), entao as duas versoes
(1920x1080 e 1080x1620) seguem a MESMA linha do tempo do director.js."""
import argparse, subprocess, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ap = argparse.ArgumentParser()
ap.add_argument('format', choices=['landscape', 'portrait'])
ap.add_argument('--frames', default='0:1200')
ap.add_argument('--sheet', type=int, default=0, help='em vez de video, salva N quadros espacados como PNGs nesta pasta')
ap.add_argument('--out', default=None)
ap.add_argument('--port', type=int, default=18911)
ap.add_argument('--dir', default=str(HERE / '_frames'))
a = ap.parse_args()
f0, f1 = map(int, a.frames.split(':'))
# paisagem: monitor 1920x1080; retrato: celular 360x540 em escala 3 = 1080x1620 (layout de celular de verdade)
vp, dsf = ({'width': 1920, 'height': 1080}, 1) if a.format == 'landscape' else ({'width': 360, 'height': 540}, 3)
CLOCK = (HERE / 'clock.js').read_text(); DIRECTOR = (HERE / 'director.js').read_text()
out = Path(a.out) if a.out else HERE / f'_{a.format}.mp4'
Path(a.dir).mkdir(exist_ok=True)

with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True, args=['--use-gl=swiftshader', '--ignore-gpu-blocklist', '--force-color-profile=srgb', '--disable-lcd-text'])
    ctx = b.new_context(viewport=vp, device_scale_factor=dsf)
    ctx.add_init_script(CLOCK)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: print('pageerror', str(e)[:400], flush=True))
    pg.on('console', lambda m: print('console.error', m.text[:300], flush=True) if m.type == 'error' else None)
    pg.goto(f'http://127.0.0.1:{a.port}/')
    for _ in range(240): pg.evaluate('__step()')           # carrega os modulos e a tela inicial
    pg.add_script_tag(content=DIRECTOR)
    ff = None
    if not a.sheet:
        w, h = vp['width'] * dsf, vp['height'] * dsf
        ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '60', '-i', '-', '-vf', f'scale={w}:{h}:flags=lanczos,format=yuv420p',
                               '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(out)], stdin=subprocess.PIPE)
    # Avanca do quadro 0 ate f0 sem fotografar (a cena precisa evoluir por todos os quadros anteriores)
    t0 = time.time()
    wanted = set(range(f0, f1, max(1, (f1 - f0) // a.sheet))) if a.sheet else None
    for f in range(0, f1):
        pg.evaluate('(f) => __frame(f)', f)
        if f < f0: continue
        if a.sheet:
            if f in wanted: pg.screenshot(path=f'{a.dir}/{a.format}_{f:04d}.png')
        else:
            ff.stdin.write(pg.screenshot(type='png'))
        if f % 120 == 0: print(f'{a.format} frame {f}/{f1} {time.time()-t0:.0f}s', flush=True)
    print('log:', pg.evaluate('JSON.stringify(window.__log)'))
    if ff: ff.stdin.close(); ff.wait()
    b.close()
print('ok', out if not a.sheet else a.dir)
