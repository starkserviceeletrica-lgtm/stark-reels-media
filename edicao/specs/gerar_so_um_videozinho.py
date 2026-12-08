"""Spec do vídeo 'É só um videozinho?' (C2309.MP4, Sony 4K SDR vertical). Gera so_um_videozinho.json.
O vídeo é cortado no início (OFF segundos): começa na contagem "3, 2, 1, vai!".
Uso: python3 edicao/specs/gerar_so_um_videozinho.py transcricao.json
Render: render_overlay_hdr.py so_um_videozinho.json C2309.MP4 saida.mp4 --ss 6.0 --sfx sfx.wav --crf 16 --preset slow"""
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__))
OFF = 6.0
tr = json.load(open(sys.argv[1]))
T = lambda t: round(t - OFF, 2)
KEYS = {"videozinho", "igual"}
ws = [w for s in tr for w in s["words"] if w["s"] > 9.0]  # a contagem vira número gigante, não legenda
words = []
for i, w in enumerate(ws):
    txt = w["w"].strip().strip(",.?!")
    if not txt: continue
    nxt = ws[i + 1]["s"] if i + 1 < len(ws) else w["e"] + .4
    e = min(max(w["e"] + .12, w["s"] + .24), max(nxt, w["s"] + .18))
    words.append({"w": txt + ("?" if w["w"].strip().endswith("?") else ""), "s": T(w["s"]), "e": T(e), "key": txt.lower() in KEYS})

big = lambda t, acc=False: (f'<div class="hook" style="font-size:{260 if acc else 340}px;line-height:1;'
                            f'color:{"var(--acc)" if acc else "#fff"};-webkit-text-stroke:4px rgba(0,0,0,.5)">{t}</div>')
els = [
 # REC piscando enquanto conta
 {"a": T(6.0), "b": T(9.4), "x": 40, "w": 260, "y": 250, "html":
  '<div class="pill" style="color:#fff;border-color:rgba(255,255,255,.7);box-shadow:none">'
  '<span class="blink" style="color:#ff3b30">●</span> REC</div>'},
 {"a": T(6.18), "b": T(6.72), "x": 0, "w": 1080, "y": 640, "fx": "pop", "html": big("3")},
 {"a": T(6.72), "b": T(7.3), "x": 0, "w": 1080, "y": 640, "fx": "pop", "html": big("2")},
 {"a": T(7.3), "b": T(8.26), "x": 0, "w": 1080, "y": 640, "fx": "pop", "html": big("1")},
 {"a": T(8.28), "b": T(9.3), "x": 0, "w": 1080, "y": 680, "fx": "pop", "html": big("VAI!", acc=True)},
 # a frase que todo mundo fala
 {"a": T(10.7), "b": T(14.2), "y": 240, "cls": "card", "fx": "flipX", "html":
  '<div class="num"><b>💬</b>todo mundo fala</div><div class="ttl">“É só um <span>videozinho</span>”</div>'},
 # resposta: o que ninguém vê
 {"a": T(14.35), "b": T(16.8), "y": 240, "cls": "card", "fx": "flipX", "html":
  '<div class="num"><b>🎬</b>o que ninguém vê</div><div class="ttl">Não é <span>só</span> um videozinho.</div>'},
]
# as etapas por trás do vídeo pipocando dos dois lados do rosto
chips = ["roteiro", "luz", "enquadramento", "cortes", "som", "cor", "legenda", "animação"]
for k, c in enumerate(chips):
    left = k % 2 == 0; row = k // 2
    els.append({"a": T(12.9 + k * .28), "b": T(16.8), "x": 30 if left else 690, "w": 360, "y": 500 + row * 170,
                "fx": "pop", "bob": True, "phase": k, "ry": 14 if left else -14,
                "html": f'<div style="text-align:{"left" if left else "right"}"><span class="chip{" acc" if k in (0, 7) else ""}" '
                        f'style="font-size:52px;padding:14px 30px;background:rgba(12,12,16,.8)">{c}</span></div>'})
sfx = [{"t": T(6.22), "k": "click", "g": 1}, {"t": T(6.74), "k": "click", "g": 1}, {"t": T(7.32), "k": "click", "g": 1},
       {"t": T(8.3), "k": "ding"}, {"t": T(8.3), "k": "whoosh", "g": .7},
       {"t": T(10.7), "k": "whoosh", "g": .6}, {"t": T(10.9), "k": "pop"},
       {"t": T(14.35), "k": "whoosh", "g": .6}, {"t": T(14.55), "k": "ding2"}]
sfx += [{"t": T(12.95 + k * .28), "k": "pop" if k % 2 else "ding2", "g": .55} for k in range(len(chips))]
# marca d'água e final animado com a logo da PREC (agência e produtora do vídeo)
END = T(16.75)
sfx += [{"t": END, "k": "whoosh", "g": .8}, {"t": END + .55, "k": "click", "g": 1}, {"t": END + .97, "k": "ding"}]
spec = {"capTop": 1400, "wm": "logo_prec.png", "wmW": 230, "words": words, "els": els, "sfx": sfx,
        "end": {"t": END, "extra": 3.2, "anim": "prec"}}
json.dump(spec, open(os.path.join(here, "so_um_videozinho.json"), "w"), ensure_ascii=False, indent=1)
print(len(words), "palavras", len(els), "elementos")
