# Robô de WhatsApp da Stark Service

Atendimento automático com a API oficial da Meta + Gemini. Sem dependências (Node 20+).
Este repositório é PÚBLICO: as chaves ficam só nas variáveis de ambiente da hospedagem.

## Antes de ligar
1. Edite `prompt.js` e troque os colchetes (`[PREÇOS]`, `[TURMAS]`, `[ENDEREÇO]`, `[PAGAMENTO]`, `[HORÁRIO]`) pelos dados reais. Enquanto estiverem entre colchetes, o robô transfere para uma pessoa em vez de responder.
2. Teste a conversa sem WhatsApp: `GEMINI_API_KEY=... node teste-local.js`.

## Conta da Meta (uma vez)
1. Crie um app em developers.facebook.com (tipo Business) e adicione o produto **WhatsApp**.
2. Pegue o **Phone number ID** e gere um **token permanente** (usuário do sistema).
3. Em Configurações do app > Básico, copie o **App Secret**.
4. Confirme na documentação da Meta se o número da escola pode continuar no app do WhatsApp ou precisa ser um número separado.

## Hospedagem (grátis ou barata)
Qualquer serviço que rode Node (Render, Railway, Fly.io). Comando: `node server.js`.
Variáveis: veja `.env.example`. Comece com `MODO_TESTE=1` (não envia nada ao WhatsApp, só mostra no log).

## Ligar o webhook
Na Meta: WhatsApp > Configuração > Webhook. URL: `https://SEU-SITE/webhook`, token de verificação = `WHATSAPP_VERIFY_TOKEN`, assine o campo `messages`.
Depois do teste, troque `MODO_TESTE` para `0`.

## Como funciona
- Cliente escreve, o Gemini responde em JSON (mensagem, transferir, motivo, nome, interesse).
- Se `transferir`, o robô avisa o cliente, **para de responder aquele número por 12 h** (`HORAS_PAUSA`) e manda um resumo ao `NUMERO_DO_DONO`.
- A memória fica na RAM: ao reiniciar, as conversas recomeçam.
- Áudio, imagem e outros tipos: pede texto e oferece a equipe.
