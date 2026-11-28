import json, base64, sys, pathlib
root = pathlib.Path('/home/user/stark-reels-media')
logo = base64.b64encode((root/'kit/assets/logo.png').read_bytes()).decode()
P = [
 ("ORÇAMENTO PROFISSIONAL EM 2 MINUTOS",
  "Aja como um eletricista com 15 anos de experiência e monte um orçamento organizado para o serviço abaixo. Separe mão de obra e material, liste cada item com quantidade, diga o que está incluso e o que não está, o prazo de execução e a validade da proposta. Use linguagem simples para o cliente entender. Serviço: [descreva o serviço]. Valores: [coloque os seus preços]."),
 ("LISTA DE MATERIAL SEM ESQUECER NADA",
  "Aja como um eletricista experiente. Vou fazer este serviço: [ex.: instalar 3 tomadas novas na cozinha]. Monte uma lista de material completa, separada por categoria (cabos, eletrodutos, caixas, proteção, acabamento e consumíveis), com quantidade estimada e uma margem de sobra. Marque o que for estimativa e me diga quais medidas eu preciso confirmar no local."),
 ("EXPLIQUE O PROBLEMA PRO CLIENTE",
  "Explique para um cliente leigo, em até 5 frases e sem termos técnicos, por que [problema encontrado, ex.: a fiação do chuveiro é fina demais para a potência dele] é perigoso e por que o serviço que estou propondo resolve. Seja honesto: sem exagerar e sem assustar."),
 ("CHECKLIST DE SEGURANÇA ANTES DE COMEÇAR",
  "Monte um checklist de segurança para eu conferir antes de [serviço] numa instalação de baixa tensão: desligamento do circuito, bloqueio e sinalização, teste de ausência de tensão, EPIs e ferramentas. Formato de lista para marcar. Aponte quais itens eu devo conferir na NR-10 e na NBR 5410."),
 ("MENSAGEM DE WHATSAPP QUE FECHA SERVIÇO",
  "Escreva 3 versões curtas de mensagem de WhatsApp para eu responder um cliente que pediu orçamento de [serviço]. Tom educado e direto, sem parecer robô, terminando com uma pergunta que leve ao agendamento da visita."),
 ("ESTUDE QUALQUER ASSUNTO DA ELÉTRICA",
  "Aja como um professor de elétrica. Me explique [tema, ex.: a diferença entre DR e DPS] como se eu estivesse começando: uma comparação com o dia a dia, como funciona, onde é usado, o erro mais comum e 5 perguntas para eu testar se entendi. No fim, diga quais pontos eu devo confirmar na norma."),
 ("DIVULGUE SEU TRABALHO NO INSTAGRAM",
  "Aja como especialista em Instagram para prestadores de serviço. Sou eletricista em [sua cidade]. Me dê 10 ideias de Reels mostrando meu trabalho, cada uma com um gancho para os 2 primeiros segundos, o que filmar e uma legenda curta com chamada para orçamento."),
]
N = len(P) + 2
CSS = """
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1350px}
body{font-family:Inter,sans-serif;color:#f4f4f2;background:#151515;
 background-image:radial-gradient(1200px 900px at 50% 0%,#2a2a2a 0%,#151515 70%);position:relative;overflow:hidden}
.top{position:absolute;top:56px;left:76px;right:76px;display:flex;justify-content:space-between;align-items:center}
.top img{height:64px}
.pg{font-size:30px;color:#bdbdbd;font-weight:500;background:#262626;padding:8px 20px;border-radius:30px}
.wrap{position:absolute;left:76px;right:76px;top:220px;bottom:150px;display:flex;flex-direction:column;justify-content:center}
h1{font-family:'Inter Display',Inter;font-weight:900;font-size:76px;line-height:1.02;letter-spacing:-1.5px;text-transform:uppercase;text-shadow:0 3px 10px rgba(0,0,0,.6)}
.lab{color:#f5a623;font-weight:800;font-size:38px;margin:56px 0 18px}
.txt{font-size:40px;line-height:1.42;font-weight:500;color:#ececec}
.br{color:#f5a623}
.foot{position:absolute;bottom:60px;left:76px;right:76px;display:flex;justify-content:space-between;font-size:28px;color:#8a8a8a;font-weight:500}
.cover h1{font-size:118px;line-height:.98}
.cover .sub{font-size:46px;margin-top:48px;color:#d8d8d8;font-weight:500}
.tag{display:inline-block;background:#f5a623;color:#151515;font-weight:800;font-size:34px;padding:12px 26px;border-radius:10px;margin-bottom:40px;letter-spacing:.5px}
.bar{height:10px;width:180px;background:#f5a623;border-radius:6px;margin-top:56px}
.warn{background:#262626;border-left:10px solid #f5a623;border-radius:14px;padding:34px 38px;font-size:38px;line-height:1.4;margin-bottom:60px}
.cta{font-size:60px;font-weight:900;line-height:1.1;font-family:'Inter Display',Inter}
.cta b{color:#f5a623}
.cta2{font-size:38px;line-height:1.4;margin-top:30px;color:#d8d8d8}
"""
def page(i, body):
    return f"""<!doctype html><html><head><meta charset=utf-8><style>{CSS}</style></head><body>
<div class=top><img src="data:image/png;base64,{logo}"><span class=pg>{i}/{N}</span></div>
{body}
<div class=foot><span>@starkservice_cursos</span><span>{'arrasta pro lado →' if i<N else 'salva este post'}</span></div></body></html>"""
pages = [page(1, """<div class="wrap cover"><span class=tag style="align-self:flex-start">PARA ELETRICISTAS</span>
<h1>7 prompts de IA que todo eletricista deveria usar</h1>
<div class=sub>Copia, troca o que está entre [colchetes] e cola no ChatGPT, Gemini ou Claude. 👇</div><div class=bar></div></div>""")]
for k,(t,p) in enumerate(P):
    p = p.replace('[','<span class=br>[').replace(']',']</span>')
    pages.append(page(k+2, f"""<div class=wrap><h1>{k+1}. {t}</h1><div class=lab>PROMPT:</div><div class=txt>{p}</div></div>"""))
pages.append(page(N, """<div class=wrap><div class=warn>⚠️ A IA ajuda, mas não assina o serviço. Sempre meça no local, confira a norma e use EPI.</div>
<div class=cta>Quer aprender elétrica <b>na prática</b>, na bancada?</div>
<div class=cta2>Comenta <b style="color:#f5a623">ELÉTRICA</b> que a gente te chama no direct com tudo sobre o curso de Elétrica Predial da Stark Service, em Vitória de Santo Antão.</div></div>"""))
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
for i,h in enumerate(pages,1): (out/f'{i:02d}.html').write_text(h)
print(len(pages))
