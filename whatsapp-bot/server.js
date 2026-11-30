// Robô de WhatsApp da Stark Service: API oficial da Meta + Gemini. Sem dependências (Node 20+).
// Todas as chaves vêm de variáveis de ambiente. Nunca coloque chaves neste arquivo.
import http from "node:http";
import crypto from "node:crypto";
import { SYSTEM_PROMPT } from "./prompt.js";

const E = process.env;
const PORT = E.PORT || 3000;
const MODELO = E.GEMINI_MODEL || "gemini-3.5-flash";
const MODO_TESTE = E.MODO_TESTE === "1";          // 1 = não envia nada ao WhatsApp, só mostra no log
const DONO = (E.NUMERO_DO_DONO || "").replace(/\D/g, ""); // recebe aviso quando houver transferência
const HORAS_PAUSA = Number(E.HORAS_PAUSA || 12);
const GEMINI_URL = E.GEMINI_URL || "https://generativelanguage.googleapis.com";

const historico = new Map(); // numero -> [{role, parts}]
const pausados = new Map();  // numero -> timestamp até quando fica sem resposta automática
const vistos = new Set();    // ids de mensagens já tratadas (a Meta reenvia)

export async function perguntarGemini(numero, texto) {
  const h = historico.get(numero) || [];
  h.push({ role: "user", parts: [{ text: texto }] });
  while (h.length > 20) h.shift();
  const r = await fetch(`${GEMINI_URL}/v1beta/models/${MODELO}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": E.GEMINI_API_KEY || "x" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: h,
      generationConfig: { responseMimeType: "application/json", temperature: 0.4 },
    }),
  });
  if (!r.ok) throw new Error(`Gemini ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const j = await r.json();
  const bruto = j.candidates?.[0]?.content?.parts?.map(p => p.text).join("") || "";
  let out;
  try { out = JSON.parse(bruto); } catch { out = { mensagem: bruto.trim(), transferir: false }; }
  if (!out.mensagem) out = { mensagem: "Um instante, vou chamar alguém da equipe para te ajudar.", transferir: true, motivo: "resposta vazia" };
  h.push({ role: "model", parts: [{ text: JSON.stringify(out) }] });
  historico.set(numero, h);
  return out;
}

async function enviar(para, texto) {
  if (MODO_TESTE) return console.log(`[TESTE] -> ${para}: ${texto}`);
  const r = await fetch(`https://graph.facebook.com/v21.0/${E.WHATSAPP_PHONE_ID}/messages`, {
    method: "POST",
    headers: { authorization: `Bearer ${E.WHATSAPP_TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", to: para, type: "text", text: { body: texto } }),
  });
  if (!r.ok) console.error("Falha ao enviar:", r.status, (await r.text()).slice(0, 200));
}

async function tratar(msg) {
  const de = msg.from;
  if (vistos.has(msg.id)) return;
  vistos.add(msg.id); if (vistos.size > 5000) vistos.clear();
  if (pausados.get(de) > Date.now()) return; // equipe já assumiu essa conversa
  if (msg.type !== "text") {
    return enviar(de, "Por aqui eu entendo só mensagens de texto. Pode escrever sua dúvida? Se preferir, uma pessoa da equipe te responde.");
  }
  try {
    const r = await perguntarGemini(de, msg.text.body);
    await enviar(de, r.mensagem);
    if (r.transferir) {
      pausados.set(de, Date.now() + HORAS_PAUSA * 3600e3);
      console.log(`TRANSFERIR ${de} | ${r.motivo} | nome=${r.nome} interesse=${r.interesse}`);
      if (DONO) await enviar(DONO, `Atendimento para você: +${de}\nMotivo: ${r.motivo || "-"}\nNome: ${r.nome || "-"}\nInteresse: ${r.interesse || "-"}`);
    }
  } catch (e) {
    console.error(e.message);
    await enviar(de, "Tive um problema aqui. Uma pessoa da equipe vai te responder em breve.");
  }
}

function assinaturaOk(corpo, cab) {
  if (!E.WHATSAPP_APP_SECRET) return MODO_TESTE;
  const esperado = "sha256=" + crypto.createHmac("sha256", E.WHATSAPP_APP_SECRET).update(corpo).digest("hex");
  const a = Buffer.from(esperado), b = Buffer.from(cab || "");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

if (process.argv[1].endsWith("server.js")) {
  http.createServer(async (req, res) => {
    const u = new URL(req.url, "http://x");
    if (req.method === "GET" && u.pathname === "/webhook") { // verificação da Meta
      if (u.searchParams.get("hub.verify_token") === E.WHATSAPP_VERIFY_TOKEN && E.WHATSAPP_VERIFY_TOKEN)
        return res.end(u.searchParams.get("hub.challenge"));
      res.statusCode = 403; return res.end();
    }
    if (req.method === "POST" && u.pathname === "/webhook") {
      const partes = []; for await (const c of req) partes.push(c);
      const corpo = Buffer.concat(partes);
      if (!assinaturaOk(corpo, req.headers["x-hub-signature-256"])) { res.statusCode = 401; return res.end(); }
      res.end("ok"); // responde logo; a Meta reenvia se demorar
      try {
        for (const en of JSON.parse(corpo).entry || []) for (const ch of en.changes || [])
          for (const m of ch.value?.messages || []) tratar(m);
      } catch (e) { console.error("payload inválido", e.message); }
      return;
    }
    res.end("Stark bot no ar");
  }).listen(PORT, () => console.log(`Robô ouvindo na porta ${PORT}${MODO_TESTE ? " (MODO TESTE)" : ""}`));
}
