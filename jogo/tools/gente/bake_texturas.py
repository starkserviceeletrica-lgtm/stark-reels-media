# Junta corpo, rosto, cabelo e acessórios de cada pessoa em um atlas 768x1152 (cor) + normais em dois tons de cinza empilhados.
# uso: python3 -I bake_texturas.py <pasta tex> <pasta out> [parte n]
import sys, json, os
from PIL import Image, ImageChops, ImageFilter, ImageStat, ImageOps
T, O = sys.argv[1], sys.argv[2]; part = [int(x) for x in sys.argv[3:5]] or [0, 1]; so = sys.argv[5].split(',') if len(sys.argv) > 5 else None; plan = json.load(open(O + '/plan.json')); W, H = 768, 1152
from PIL import ImageDraw, ImageFont
def fonte(t):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, t)
    return ImageFont.load_default()
def rotulo(im, box, txt, fg, bg, ang=0, borda=None):  # etiqueta nova por cima do texto antigo
    x0, y0, x1, y1 = box; w, h = x1 - x0, y1 - y0; k = 4; e = Image.new('RGBA', (w * k, h * k), bg + (255,)); d = ImageDraw.Draw(e); t = h * k
    while t > 6 and d.textlength(txt, font=fonte(t)) > w * k * .86: t -= 1
    t = min(t, int(h * k * .72)); d.text((w * k / 2, h * k / 2), txt, font=fonte(t), fill=fg + (255,), anchor='mm')
    if borda: d.rectangle((3, 3, w * k - 4, h * k - 4), outline=borda + (255,), width=5)
    e = e.rotate(ang, expand=False, resample=Image.BICUBIC).resize((w, h), Image.LANCZOS); im.paste(e.convert('RGBA'), (x0, y0))
def clona(im, box, dx, dy):  # cobre um emblema copiando o tecido ao lado
    p = im.crop((box[0] + dx, box[1] + dy, box[2] + dx, box[3] + dy)); m = Image.new('L', p.size, 0); ImageDraw.Draw(m).rectangle((3, 3, p.size[0] - 4, p.size[1] - 4), fill=255); im.paste(p, box[:2], m.filter(ImageFilter.GaussianBlur(2)))
def ajusta(pid, im):
    OU, PR, BR = (222, 180, 40), (24, 24, 27), (236, 238, 240)
    if pid == 'police-male-02': rotulo(im, (336, 200, 430, 238), 'CHOQUE', OU, PR, 180, OU); rotulo(im, (305, 329, 367, 357), 'CHOQUE', OU, PR, -3, OU)
    if pid == 'police-male-07': rotulo(im, (342, 205, 430, 241), 'POLÍCIA', BR, (16, 17, 26), 180); rotulo(im, (394, 434, 440, 458), 'POLÍCIA', BR, (16, 17, 26))
    if pid == 'military-male-02': clona(im, (102, 402, 158, 486), 0, 92); clona(im, (612, 404, 672, 486), 0, 92)
    if pid == 'police-male-01': clona(im, (84, 380, 142, 424), 0, 60); clona(im, (634, 380, 676, 426), 0, 60); rotulo(im, (640, 388, 670, 418), 'PM', BR, (28, 44, 96), 0, BR); rotulo(im, (96, 388, 126, 418), 'PM', BR, (28, 44, 96), 0, BR)
    if pid == 'security-male-01':
        for x in (118, 659): clona(im, (x - 24, 376, x + 24, 424), 0, 62); rotulo(im, (x - 16, 386, x + 16, 414), 'SEG', BR, (30, 30, 34), 0, BR)
        rotulo(im, (411, 345, 448, 361), 'SEGURANÇA', PR, BR)
    if pid == 'security-female-01': rotulo(im, (330, 176, 438, 208), 'SEGURANÇA', BR, (18, 18, 20), 180); rotulo(im, (290, 358, 336, 382), 'SEGURANÇA', BR, (18, 18, 20), -6); rotulo(im, (484, 910, 516, 932), 'SEG', BR, (14, 14, 16))
def skin(ref_img):  # cor típica de pele = mediana do rosto
    a = ref_img.convert('RGB').resize((64, 64)).crop((16, 12, 48, 50)).convert('YCbCr'); return ImageStat.Stat(a).median
tot = 0
for i, (pid, L) in enumerate(sorted(plan.items())):
    if i % part[1] != part[0] or (so and pid not in so): continue
    if not os.path.exists(f'{O}/{pid}.mesh'): continue
    col = Image.new('RGBA', (W, H), (120, 110, 100, 255)); nx = Image.new('L', (W, H), 128); ny = Image.new('L', (W, H), 128); ref = None
    for m in L:
        if m['k'] == 'head': ref = skin(Image.open(f"{T}/{pid}__{m['c']}.webp"))
    for m in L:
        x, y, w, h = m['r']; im = Image.open(f"{T}/{pid}__{m['c']}.webp"); 
        if m['k'] == 'op':
            im = im.convert('RGBA'); a = im.getchannel('A'); rgb = im.convert('RGB'); base = Image.composite(rgb, Image.new('RGB', im.size, (0, 0, 0)), a)
            # espalha a cor do cabelo para a parte transparente
            bl = base; ba = a
            for _ in range(5): bl = bl.filter(ImageFilter.GaussianBlur(14)); ba = ba.filter(ImageFilter.GaussianBlur(14))
            md = ImageStat.Stat(rgb, a.point(lambda v: 255 if v > 128 else 0)).mean if a.getextrema()[1] > 128 else (60, 50, 40)
            fill = Image.new('RGB', im.size, tuple(int(c) for c in md)); q = Image.composite(rgb, fill, a.point(lambda v: min(255, v * 2))); q = q.resize((w, h), Image.LANCZOS); a = a.resize((w, h), Image.BOX); q.putalpha(a); col.paste(q, (x, y)); continue
        q = im.convert('RGB').resize((w, h), Image.LANCZOS)
        if m['k'] == 'body':
            Y, Cb, Cr = im.convert('RGB').resize((w, h), Image.BOX).convert('YCbCr').split(); _, rb, rr = ref; d = ImageChops.add(Cb.point(lambda v: min(255, abs(v - rb) * 9)), Cr.point(lambda v: min(255, abs(v - rr) * 9))); mask = d.point(lambda v: 255 if v > 150 else 0 if v < 80 else int((v - 80) * 255 / 70)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1))
            # alfa do corpo: 255 = tecido (pode mudar de cor), 128 = pele
            mask = mask.point(lambda v: 160 + int(v * 95 / 255)); q.putalpha(mask)
        else: q.putalpha(255)
        col.paste(q, (x, y))
        if m['n'] >= 0:
            n = Image.open(f"{T}/{pid}__{m['n']}.webp").convert('RGB').resize((w, h), Image.BOX); r, g, _ = n.split(); nx.paste(r, (x, y)); ny.paste(g, (x, y))
    if '02' in pid or '07' in pid or '01' in pid: a_ = col.getchannel('A'); ajusta(pid, col); col.putalpha(a_)
    col.save(f'{O}/{pid}_c.webp', quality=80, method=5, alpha_quality=70, exact=True)
    s = Image.new('L', (512, 1536)); s.paste(nx.resize((512, 768), Image.BOX), (0, 0)); s.paste(ny.resize((512, 768), Image.BOX), (0, 768)); s.convert('RGB').save(f'{O}/{pid}_n.webp', quality=72, method=5)
    a, b = os.path.getsize(f'{O}/{pid}_c.webp'), os.path.getsize(f'{O}/{pid}_n.webp'); tot += a + b
print('ok', part, round(tot / 1e6, 2), 'MB')
