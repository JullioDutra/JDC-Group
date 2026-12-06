import type { QuestionMaker } from '../party/common';
import { extractJson, hasMaritacaKey, maritacaJson } from './maritaca';

const PROMPT = `Você cria perguntas para o jogo "Impostor Interrogatório", entre amigos num grupo de WhatsApp.
Todos sabem um segredo (um jogador, um clube, um filme...), menos o impostor, que só sabe o tema.
Crie 3 perguntas curtas sobre o segredo. Quem conhece responde fácil; quem não conhece precisa blefar.
Misture fato e opinião ou previsão. Exemplos: "Quantas Bolas de Ouro esse jogador terá até 2030?",
"Em que clube ele vai estar em 2030?", "De 0 a 10, quanto esse clube sofre com o rival?".
Regras:
- Nunca escreva o nome do segredo, apelidos, nem o clube, país ou time que entregaria a resposta.
- Chame o segredo pelo tipo (ex.: "esse jogador", "esse filme").
- A resposta deve ser curta: um número, uma palavra ou uma frase pequena.
- Até 90 caracteres por pergunta, em português do Brasil, terminando com "?".
Responda SOMENTE com JSON: {"perguntas": ["...", "...", "..."]}`;

/** 3 perguntas sob medida para o segredo (Maritaca). Lança erro em falha; o jogo usa a reserva. */
export const maritacaQuestions: QuestionMaker = async ({ name, theme, label }) => {
  const content = await maritacaJson(PROMPT, `Segredo: ${name}\nTema: ${theme}\nChame o segredo de: "${label}"`, 220);
  const raw = extractJson(content) as { perguntas?: unknown };
  return Array.isArray(raw.perguntas) ? raw.perguntas.filter((q): q is string => typeof q === 'string') : [];
};

export function defaultQuestionMaker(): QuestionMaker | undefined {
  return hasMaritacaKey() ? maritacaQuestions : undefined;
}
