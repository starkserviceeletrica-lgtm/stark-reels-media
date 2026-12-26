// Estado compartilhado do jogo. Cada módulo se pendura aqui.
export const G = { t: 0, dt: 0, hora: 15.2, dia: 1, clima: 0, on: {}, set: {}, est: {} };
export const ev = (n, ...a) => { for (const f of G.on[n] || []) f(...a); };
export const on = (n, f) => { (G.on[n] = G.on[n] || []).push(f); };
export const fmt$ = v => 'R$ ' + Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
