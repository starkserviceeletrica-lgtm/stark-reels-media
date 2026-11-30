// Conversa de teste direto com o Gemini, sem WhatsApp. Uso: node teste-local.js
import { perguntarGemini } from "./server.js";
for (const t of ["oi", "quais cursos vocês têm?", "quanto custa o de NR-10?", "queria saber de automação, me chamo Carlos"]) {
  const r = await perguntarGemini("5581900000000", t);
  console.log(`\nCliente: ${t}\nRobô: ${r.mensagem}\n  transferir=${r.transferir} motivo=${r.motivo||""} nome=${r.nome||""} interesse=${r.interesse||""}`);
}
