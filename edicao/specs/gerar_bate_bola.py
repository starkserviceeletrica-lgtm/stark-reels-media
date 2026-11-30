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

TOP, LOW = 235, 900
q = lambda n, txt: f'<div class="num"><b>{n}</b>pergunta</div><div class="q">{txt}</div>'
els = [
 {"a": .2, "b": 4.1, "y": TOP, "cls": "card", "html":
  '<div class="num"><b>⚡</b>3 perguntas em 1 minuto</div><div class="ttl"><span>Bate-bola</span> com Fabiano</div>'},
 {"a": 4.2, "b": 15.6, "y": TOP, "cls": "card tight", "html": q("01", "Tô começando na elétrica. Qual o melhor curso pra começar?")},
 {"a": 8.0, "b": 15.6, "y": LOW, "cls": "card", "html":
  '<div class="num"><b>✓</b>resposta</div>'
  '<div class="chips"><span class="chip acc" data-t="8.1">Elétrica Predial</span></div>'
  '<div class="row" data-t="10.0"><div class="ico acc">1</div><div>curso base, de entrada</div></div>'
  '<div class="sub" data-t="12.8">dá base pra diversos outros cursos</div>'},
 {"a": 15.8, "b": 38.2, "y": TOP, "cls": "card tight", "html": q("02", "Já tenho Predial. Qual o próximo curso?")},
 {"a": 19.0, "b": 38.2, "y": LOW, "cls": "card", "html":
  '<div class="num"><b>✓</b>depois do Predial</div><div class="chips">'
  '<span class="chip acc" data-t="22.3">Comandos Elétricos</span>'
  '<span class="chip" data-t="28.6">Automação Residencial</span>'
  '<span class="chip" data-t="30.9">Segurança Eletrônica</span>'
  '<span class="chip" data-t="32.7">Refrigeração</span></div>'
  '<div class="sub" data-t="24.2">Comandos: a parte de indústria, mais técnica</div>'},
 {"a": 38.4, "b": 54.1, "y": TOP, "cls": "card tight", "html": q("03", "Quero entrar na indústria. Qual curso fazer?")},
 {"a": 41.6, "b": 54.1, "y": LOW, "cls": "card", "html":
  '<div class="num"><b>✓</b>caminho da indústria</div>'
  '<div class="chips"><span class="chip" data-t="43.8">1º Comandos Elétricos</span></div>'
  '<div class="sub" data-t="45.9">↓ a parte mais avançada</div>'
  '<div class="chips"><span class="chip acc" data-t="48.6">2º Automação Industrial</span></div>'},
]
spec = {"capTop": 1290, "words": words, "els": els,
        "end": {"t": 55.77, "extra": 3.0, "cta": "Fala com a gente<br>no <span>direct</span>",
                "sub": "Stark Service · Vitória de Santo Antão – PE"}}
json.dump(spec, open(os.path.join(here, "bate_bola.json"), "w"), ensure_ascii=False, indent=1)
print(len(words), "palavras")
