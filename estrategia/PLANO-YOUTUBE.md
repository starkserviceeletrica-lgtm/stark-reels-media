# Plano do canal da Stark Service no YouTube

Feito em 28/11/2026 com os 8 prompts do carrossel do @fabianocarvalhojr, aplicados à Stark.
Base: números reais do Instagram dos últimos 28 dias (Windsor). Onde está escrito **estimativa**, é estimativa.
Nada aqui inventa preço, vaga ou data da escola.

## 0. O que os números já provam (Instagram, 28 dias)

| Vídeo | Views | Salvos | Compart. |
|---|---|---|---|
| QDC monofásico 3D (tutorial passo a passo) | 32.919 | 760 | 256 |
| Ar-condicionado não cria frio (refrigeração 3D) | 1.630 | 10 | 4 |
| Caminho até a escola (moto) | 1.360 | 0 | 3 |
| NR-35 a partir de 2 m | 1.337 | 19 | 5 |
| NR-10 por que existe | 1.178 | 7 | 6 |
| Black Friday | 1.077 | 0 | 3 |
| Low poly, só "mostrando" (energia, tomada 3D, segurança, automação) | 250 a 380 | 0 a 2 | 0 a 1 |

Conclusão: o público quer **aprender a fazer** (salvar para usar depois). É exatamente o que o YouTube recompensa,
porque busca e tempo de exibição valem mais que alcance de um dia.

## 1. Nicho (prompt 1)

Ranking dos 5 nichos possíveis, por potencial de crescimento e de receita para a Stark:

1. **Elétrica residencial passo a passo** (montar quadro, DR, DPS, tomada, chuveiro, disjuntor que desarma). Busca alta e constante o ano todo, conteúdo que não envelhece, e já provou no QDC. Receita: leva aluno para Elétrica Predial e Comandos.
2. **Ar-condicionado e refrigeração na prática** (pinga água, não gela, instalação de split). Busca muito sazonal (verão), boa para Shorts.
3. **NR-10 e NR-35 explicadas** (o que cai na prova, EPI, procedimentos). Público de empresa; bom para vender curso e apostila.
4. Comandos elétricos (partida direta, contator, relé térmico). Menor busca, mas pouca concorrência boa em português com 3D.
5. Automação e segurança eletrônica. Já foi testado no Instagram e rendeu pouco; fica para depois.

**Identidade do canal:** "Stark Service: elétrica na bancada". Tutoriais 3D realistas e aulas gravadas na bancada da escola, sempre com o passo a passo na ordem que o profissional faz, o erro mais comum e o teste final.
**Público-alvo:** homens de 18 a 45 anos de Pernambuco e do Nordeste que querem uma profissão, ajudantes de eletricista e quem faz "bico" e quer se formalizar. Público secundário: dono de casa que quer entender o próprio quadro.
**Pilares:** (1) Como fazer, (2) Erro que dá choque ou incêndio, (3) Norma explicada simples, (4) Bastidores da escola e dos alunos.

## 2. Sistema operacional do canal (prompt 2)

- **Formatos:** Shorts (os Reels 3D, reaproveitados de graça) + 1 vídeo longo por semana de 6 a 12 min (aula na bancada ou 3D estendido).
- **Retenção:** gancho de 2 s (erro, perigo ou promessa), mostrar o resultado final no começo, 3 a 6 passos numerados na tela, "o segredo" perto do fim, chamada curta.
- **Requisitos de monetização do YouTube** (confirmar na página oficial do Programa de Parcerias antes de contar com isso, porque mudam): hoje são inscritos + horas de exibição de vídeos longos ou visualizações de Shorts em 90 dias.
- **Marcos (estimativa):** 100 inscritos no mês 1, 500 no mês 2, 1.000 no mês 3 a 4, puxado por Shorts reaproveitados.

## 3. Plano de 90 dias (prompt 3)

| Semanas | Foco | Tarefas |
|---|---|---|
| 1 e 2 | Montar a casa | Criar canal com a logo e o banner, descrição com cidade e cursos, link do WhatsApp/Instagram. Subir os 10 Reels que já existem como Shorts (começar pelo QDC, NR-35, refrigeração, NR-10). |
| 3 e 4 | 1º vídeo longo | "Como montar um quadro de distribuição monofásico do zero" (versão longa do QDC, gravada na bancada ou 3D estendido). Título com a busca, thumbnail com o quadro montado. |
| 5 a 8 | Ritmo | 1 longo por semana + 1 Short por dia (o Reel do dia). Responder todos os comentários nas primeiras 24 h. |
| 9 a 12 | Ajuste | Ver no YouTube Studio quais Shorts levaram inscritos e transformar os 3 melhores em vídeo longo. Fazer playlist por curso. |

**Hábito diário (15 min):** subir o Short do dia, responder comentários e anotar 1 pergunta de aluno como ideia de vídeo.

## 4. Ideias de vídeo que prendem (prompt 4), ranqueadas

1. **Como montar um quadro monofásico do zero** (longo). Gancho: "Todo eletricista precisa saber montar isso." Já provado.
2. **Disjuntor desarmando? Nunca troque por um maior.** Gancho de erro + perigo.
3. **Como instalar o DR e testar no botão TEST.**
4. **Chuveiro queimando o fio: a bitola certa.**
5. **Ar-condicionado pingando: 3 causas e como resolver.** (verão)
6. **Instalação de split passo a passo** (longo, na bancada de refrigeração).
7. **NR-10 em 5 minutos: o que todo eletricista precisa saber.**
8. **NR-35: o que você precisa antes de subir na escada.**
9. **Partida direta com contator e relé térmico** (comandos).
10. **Os 5 erros de eletricista iniciante que a gente mais corrige na escola.**

Roteiro do nº 1: abre no quadro pronto ("é isso que você vai montar") → material na bancada → trilho DIN → disjuntor geral → DR → DPS → disjuntores dos circuitos → barramentos de neutro e terra → cabos e identificação → erro mais comum (borne frouxo) → teste final → chamada ("aprende isso na bancada: link na descrição").
O roteiro técnico passa pelo dono antes de gravar, como sempre.

## 5. Produção com IA (prompt 5)

O fluxo já existe no repositório e serve para os dois canais:
roteiro (Claude) → aprovação do dono → voz Orus (`kit/gen_audio.py`) → cena 3D (`kit/scenes3d/`) → render (`kit/render3d.js`) → legenda.
Para o YouTube só se acrescentam: versão 16:9 do longo, thumbnail (1280×720, texto de até 4 palavras + a peça em close), título com a palavra que a pessoa busca e descrição com capítulos.
Reaproveitamento: cada vídeo longo vira de 3 a 5 Shorts/Reels, e cada Reel vira um carrossel no estilo dos "prompts".

## 6. Crescimento e descoberta (prompt 6)

- No YouTube, a **busca** é a porta de entrada: títulos como "como montar quadro de distribuição", "disjuntor desarmando", "ar-condicionado pingando".
- O que mais pesa: taxa de cliques da thumbnail, tempo assistido e espectador que volta.
- Teste: trocar a thumbnail de um vídeo que tem impressões mas poucos cliques depois de 7 dias.
- Converter em inscrito: pedir no momento útil ("se esse passo te ajudou, se inscreve que semana que vem é o DR").

## 7. Monetização (prompt 7), na ordem

1. **Agora:** o canal vende os **cursos presenciais** em Vitória de Santo Antão. Link do WhatsApp/direct na descrição e no comentário fixado. Esse é o dinheiro principal, antes mesmo do AdSense.
2. **Agora:** apostilas (já vendidas no direct, ex.: NR-35) como produto digital com link.
3. **Com ~1.000 inscritos:** Programa de Parcerias do YouTube (anúncios). Receita pequena no começo (**estimativa**).
4. **Depois:** afiliado de ferramentas e EPI (só o que a escola usa e recomenda), parceria com loja de material elétrico da cidade.
5. **Mais tarde:** curso online gravado para quem é de fora da região.

## 8. Análise e otimização (prompt 8)

**Revisão semanal (segunda, 15 min):** os 3 vídeos/Shorts com mais inscritos ganhos, os 3 com menor retenção nos primeiros 30 s, e quantas mensagens chegaram citando o YouTube.
**Revisão mensal:** CTR médio das thumbnails, minutos assistidos, inscritos por vídeo, matrículas que vieram do YouTube (perguntar "como conheceu a Stark?" na matrícula).
**KPIs:** retenção aos 30 s, CTR, inscritos/mês, mensagens/mês, matrículas/mês.
Enquanto o canal não tem dados, usar o Instagram como laboratório: o que passa de 1.000 views lá vira vídeo longo no YouTube.

## O que precisa do dono

- Criar o canal (ou dizer se já existe) e conectar ao Windsor para eu acompanhar os números.
- Aprovar o 1º vídeo longo (QDC) e decidir: gravado na bancada real ou 3D estendido.
- Confirmar o link de contato que vai na descrição.
