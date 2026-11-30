"""Spec do vídeo 'Bate-bola com Fabiano: 3 perguntas em 1 minuto' (IMG_7693.MOV). Gera bate_bola.json ao lado.
Uso: python3 edicao/specs/gerar_bate_bola.py transcricao.json"""
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__))
tr = json.load(open(sys.argv[1]))
KEYS = {"bate", "bola", "predial", "elétrica", "comandos", "elétricos", "automação", "residencial", "segurança",
        "eletrônica", "refrigeração", "industrial", "indústria", "stark", "base", "avançada"}
FIX = {"pre": "Predial", "-ideal": None}  # o Whisper ouviu "pre-ideal" onde ele diz "predial"
ws = [w for s in tr for w in s["words"]]
words = []
for i, w in enumerate(ws):
    raw = w["w"].strip()
    if raw in FIX:
        if FIX[raw] is None: continue
        raw = FIX[raw]
    txt = raw.strip(",.?!")
    if not txt: continue
    nxt = ws[i + 1]["s"] if i + 1 < len(ws) else w["e"] + .4
    e = min(max(w["e"] + .12, w["s"] + .22), max(nxt, w["s"] + .18))
    words.append({"w": txt, "s": round(w["s"], 2), "e": round(e, 2), "key": txt.lower() in KEYS})

TOP = 235
q = lambda n, txt: f'<div class="num"><b>{n}</b>pergunta</div><div class="q">{txt}</div>'
def mini(t, s="", acc=False, big=False):
    return (f'<div class="t{" big" if big else ""}">{"<span class=acc>" if acc else ""}{t}{"</span>" if acc else ""}</div>'
            + (f'<div class="s">{s}</div>' if s else ""))
# itens 3D flutuando dos lados do Fabiano (fx: flipX = cai de cima, flipY = gira de lado, pop = estoura)
els = [
 {"a": .2, "b": 4.1, "y": TOP, "cls": "card", "fx": "flipX", "html":
  '<div class="num"><b>⚡</b>3 perguntas em 1 minuto</div><div class="ttl"><span>Bate-bola</span> com Fabiano</div>'},
 {"a": 4.2, "b": 15.6, "y": TOP, "cls": "card tight", "fx": "flipX", "html": q("01", "Tô começando na elétrica. Qual o melhor curso pra começar?")},
 # resposta 1
 {"a": 8.1, "b": 15.6, "x": 545, "w": 490, "y": 880, "cls": "card mini accb", "fx": "pop", "bob": True, "ry": -16, "html": mini("Elétrica Predial", "o curso base", acc=True, big=True)},
 {"a": 10.0, "b": 15.6, "x": 40, "w": 420, "y": 960, "cls": "card mini", "fx": "flipY", "from": -90, "bob": True, "phase": 1, "ry": 16, "html": mini("curso de início")},
 {"a": 11.8, "b": 15.6, "x": 600, "w": 430, "y": 1110, "cls": "card mini", "fx": "flipY", "bob": True, "phase": 2, "ry": -16, "html": mini("porta de entrada")},
 {"a": 12.8, "b": 15.6, "x": 50, "w": 460, "y": 1110, "cls": "card mini", "fx": "flipY", "from": -90, "bob": True, "phase": 3, "ry": 16, "html": mini("base pra outros cursos")},
 {"a": 15.8, "b": 38.2, "y": TOP, "cls": "card tight", "fx": "flipX", "html": q("02", "Já tenho Predial. Qual o próximo curso?")},
 {"a": 38.4, "b": 54.1, "y": TOP, "cls": "card tight", "fx": "flipX", "html": q("03", "Quero entrar na indústria. Qual curso fazer?")},
 # resposta 3: um de cada lado, ligados por uma seta
 {"a": 43.8, "b": 54.1, "x": 30, "w": 470, "y": 870, "cls": "card mini", "fx": "flipY", "from": -90, "bob": True, "ry": 18, "html": mini("Comandos Elétricos", "1º passo")},
 {"a": 45.9, "b": 54.1, "x": 0, "w": 1080, "y": 0, "html":
  '<svg width="1080" height="1300" style="position:absolute;left:0;top:0;overflow:visible">'
  '<path class="route" data-a="45.9" data-b="47.4" d="M300 1000 C 330 1090, 560 1010, 740 1052"/>'
  '<path class="route" data-a="47.2" data-b="47.6" d="M716 1030 L748 1054 L714 1074"/>'
  '<text data-t="46.3" x="290" y="1112" fill="#fff" font-size="30" font-weight="700" style="paint-order:stroke;stroke:#000;stroke-width:6px">mais avançado</text></svg>'},
 {"a": 48.6, "b": 54.1, "x": 555, "w": 500, "y": 1060, "cls": "card mini accb", "fx": "pop", "bob": True, "phase": 2, "ry": -18, "html": mini("Automação Industrial", "2º passo", acc=True)},
]
# resposta 2: os cursos giram em volta do Fabiano (anel 3D)
orbits = [{"a": 19.0, "b": 38.2, "cx": 540, "cy": 1010, "rx": 250, "ry": 140, "period": 12, "items": [
  {"t": 22.3, "html": "Comandos Elétricos<small>indústria, mais técnica</small>"},
  {"t": 28.6, "html": "Automação Residencial"},
  {"t": 30.9, "html": "Segurança Eletrônica"},
  {"t": 32.7, "html": "Refrigeração"}]}]
# efeitos sonoros: whoosh + pop quando entra cartão, "bing" quando aparece curso
sfx = [{"t": .1, "k": "whoosh", "g": .7}, {"t": .45, "k": "ding"}]
for e in els:
    if "tight" in e.get("cls", ""): sfx += [{"t": e["a"], "k": "whoosh", "g": .6}, {"t": e["a"] + .2, "k": "pop"}]
    elif "mini" in e.get("cls", ""): sfx.append({"t": e["a"] + .05, "k": "ding" if "accb" in e["cls"] else "pop", "g": .9})
for i, it in enumerate(orbits[0]["items"]): sfx.append({"t": it["t"] + .05, "k": "ding" if i % 2 == 0 else "ding2", "g": .8})
sfx += [{"t": 45.9, "k": "whoosh", "g": .6}, {"t": 55.55, "k": "whoosh", "g": .8}, {"t": 55.9, "k": "ding2"}]
spec = {"capTop": 1290, "words": words, "els": els, "orbits": orbits, "sfx": sfx,
        "end": {"t": 55.77, "extra": 3.0, "cta": "Fala com a gente<br>no <span>direct</span>",
                "sub": "Stark Service · Vitória de Santo Antão – PE"}}
json.dump(spec, open(os.path.join(here, "bate_bola.json"), "w"), ensure_ascii=False, indent=1)
print(len(words), "palavras")
