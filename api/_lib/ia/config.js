const { rest } = require('../supabase');
const { decifrar } = require('../segredo');

// Configuração única da IA (linha 'principal' de config_ia). O token só existe aqui, cifrado.
async function lerConfig() {
  const r = await rest('config_ia?id=eq.principal&select=provedor,token_cifrado,token_final,modelo_principal,modelo_fallback', { method: 'GET' });
  const l = await r.json();
  return l[0] || null;
}

function tokenSalvo(c) {
  try { return decifrar(c.token_cifrado); } catch (e) { return null; }
}

// Modelos de transcrição de áudio: um único lugar. Podem ser trocados por variável de ambiente.
const TRANSCRICAO = {
  principal: process.env.TRANSCRICAO_MODELO || 'gpt-4o-mini-transcribe',
  reserva: process.env.TRANSCRICAO_RESERVA || 'whisper-1',
  idioma: 'pt',
};

module.exports = { lerConfig, tokenSalvo, TRANSCRICAO };
