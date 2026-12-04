"""Spec do vídeo 'Isso é um parquinho? (NR-35)' (IMG_6199.mov, 4K HDR, já cortado pelo dono). Gera nr35_parquinho.json.
Uso: python3 edicao/specs/gerar_nr35_parquinho.py transcricao.json"""
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__))
tr = json.load(open(sys.argv[1]))
KEYS = {"parquinho", "nr-35", "equipamento", "segurança", "metros", "altura", "stark", "service", "dois"}
ws = [w for s in tr for w in s["words"]]
merged = []
for w in ws:  # junta "NR" + "-35" e corrige "nova regulamentadora" -> "norma regulamentadora"
    txt = w["w"].strip()
    if txt.startswith("-35") and merged and merged[-1]["w"].strip() == "NR":
        merged[-1] = dict(merged[-1], w="NR-35" + txt[3:], e=w["e"]); continue
    if txt == "nova" and abs(w["s"] - 19.53) < .2: txt = "norma"
    merged.append(dict(w, w=txt))
words = []
for i, w in enumerate(merged):
    txt = w["w"].strip(",.?!")
    if not txt: continue
    nxt = merged[i + 1]["s"] if i + 1 < len(merged) else w["e"] + .4
    e = min(max(w["e"] + .12, w["s"] + .24), max(nxt, w["s"] + .18))
    words.append({"w": txt, "s": round(w["s"], 2), "e": round(e, 2), "key": txt.lower() in KEYS})

def mini(t, s="", acc=False, big=False):
    return (f'<div class="t{" big" if big else ""}">{"<span class=acc>" if acc else ""}{t}{"</span>" if acc else ""}</div>'
            + (f'<div class="s">{s}</div>' if s else ""))
els = [
 {"a": .9, "b": 3.9, "y": 250, "cls": "card", "fx": "flipX", "html":
  '<div class="ttl" style="font-size:72px">Um <span>parquinho</span>? 🤔</div>'},
 {"a": 7.05, "b": 10.9, "x": 40, "w": 430, "y": 800, "cls": "card mini accb", "fx": "pop", "bob": True, "ry": 16,
  "html": mini("NR-35", "trabalho em altura", acc=True, big=True)},
 {"a": 11.2, "b": 14.4, "x": 60, "w": 520, "y": 1040, "cls": "card mini accb", "fx": "pop", "bob": True, "ry": 14,
  "html": mini("⚠️ sem equipamento", acc=True)},
 {"a": 17.1, "b": 18.2, "x": 230, "w": 620, "y": 1040, "cls": "card mini", "fx": "flipY", "bob": True,
  "html": mini("✅ é pra sua segurança")},
 # explicação: cartão embaixo (peito/cinto) + régua de altura subindo até 2 m na lateral
 {"a": 18.35, "b": 24.1, "y": 1000, "cls": "card", "fx": "flipX", "html":
  '<div class="num"><b>NR-35</b>norma regulamentadora</div>'
  '<div class="row" data-t="21.0"><div class="ico acc">🛡</div><div>protege quem trabalha em altura</div></div>'
  '<div class="row" data-t="22.6"><div class="ico acc">↕</div><div>acima de <span class="acc">2 metros</span></div></div>'},
 {"a": 22.5, "b": 24.1, "x": 0, "w": 1080, "y": 0, "html":
  '<svg width="1080" height="1000" style="position:absolute;left:0;top:0;overflow:visible">'
  '<path class="route" data-a="22.6" data-b="23.3" d="M90 960 L90 600"/>'
  + ''.join(f'<path class="route" data-a="{22.6 + k*.12:.2f}" data-b="{22.7 + k*.12:.2f}" d="M90 {960 - k*60} L{120 if k % 2 else 135} {960 - k*60}"/>' for k in range(7))
  + '<text data-t="23.15" x="70" y="575" fill="#FFC21A" font-size="56" font-weight="800" style="paint-order:stroke;stroke:#000;stroke-width:8px">2 m</text></svg>'},
 {"a": 25.6, "b": 27.0, "x": 60, "w": 520, "y": 1040, "cls": "card mini accb", "fx": "pop", "bob": True, "ry": 14,
  "html": mini("⚠️ sem equipamento", acc=True)},
 {"a": 30.4, "b": 36.5, "y": 1000, "cls": "card", "fx": "flipX", "html":
  '<div class="num"><b>⚡</b>curso de NR-35</div>'
  '<div class="ttl" style="font-size:58px">Quer aprender<br>com <span>segurança</span>?</div>'
  '<div class="row" data-t="34.4"><img src="logo.png" style="height:64px"><div>vem pra <span class="acc">Stark Service</span></div></div>'},
]
sfx = [{"t": .9, "k": "whoosh", "g": .6}, {"t": 1.15, "k": "pop"},
       {"t": 7.1, "k": "ding"}, {"t": 11.25, "k": "pop", "g": .9}, {"t": 11.3, "k": "click"},
       {"t": 17.15, "k": "pop", "g": .8}, {"t": 18.35, "k": "whoosh", "g": .6}, {"t": 21.05, "k": "pop", "g": .7},
       {"t": 22.65, "k": "ding2"}, {"t": 25.65, "k": "pop", "g": .9}, {"t": 30.4, "k": "whoosh", "g": .6},
       {"t": 34.45, "k": "ding"}, {"t": 36.4, "k": "whoosh", "g": .8}, {"t": 36.75, "k": "ding2"}]
spec = {"capTop": 1330, "words": words, "els": els, "sfx": sfx,
        "end": {"t": 36.59, "extra": 3.0, "cta": "Fala com a gente<br>no <span>direct</span>",
                "sub": "Stark Service · Vitória de Santo Antão – PE"}}
json.dump(spec, open(os.path.join(here, "nr35_parquinho.json"), "w"), ensure_ascii=False, indent=1)
print(len(words), "palavras")
