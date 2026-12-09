/**
 * Ajuda do admin (rodada 19): "ajuda adm" no privado do bot lista todos os
 * comandos que só o admin (ADMIN_NUMBERS) pode usar. No grupo, o admin recebe
 * a lista no privado; quem não é admin não recebe a lista.
 */
export const ADMIN_HELP = /^(ajuda (adm|admin|do adm|do admin|administrador)|comandos (do )?(adm|admin)|admin ajuda|adm ajuda)$/;

export function adminHelpText(site: string): string {
  const url = site.replace(/\/$/, '');
  return [
    '🛠️ *Ajuda do admin* — comandos que só você usa',
    '',
    '*Grupo*',
    '• *ativar jogos* · *desativar jogos* — liga ou desliga o bot no grupo',
    '• *ativar impostor* — grupo só com o Impostor (temas gerais)',
    '• *virada de temporada* — fecha a temporada, guarda o campeão e zera o ranking',
    '',
    '*No privado do bot*',
    '• *grupos* — lista os grupos em que o bot está, numerados',
    '• *falar 2 texto* — o bot posta o texto no grupo 2, como mensagem dele (com 1 grupo só: *falar texto*)',
    '',
    '*Partidas* (em qualquer sala você age como anfitrião)',
    '• *começar* · *pular* · *próxima* · *encerrar* · *cancelar*',
    '• *bloquear próxima @pessoa* · *liberar próxima @pessoa* · *bloqueados*',
    '• *liberar top 100* — o grupo joga o Top 100 de novo hoje (vem outra lista)',
    '',
    '*Dados dos jogadores*',
    '• *corrigir <jogador> <dado> <valor>* — ex.: corrigir Rogério Ceni gols 131',
    '   dados: gols, jogos, assistências, valor atual, valor máximo, títulos, gols seleção, jogos seleção, gols copa, copas, gols champions, gols libertadores, gols brasileirão, altura, estreia',
    '• *corrigir <jogador> clube <clube> fonte <fonte>* — passagem que falta',
    '• *tm <jogador>: gols 439, jogos 717, assistências 252* — vários números de uma vez',
    '• *nome famoso <apelido> = <jogador>* — ex.: nome famoso Gabigol = Gabriel Barbosa',
    '• *ficha <jogador>* — mostra os números e de onde vêm (todos podem usar)',
    '',
    '*Melhores do Ano*',
    '• *ativar melhores do ano* · *desativar melhores do ano*',
    '• *classificar indicação <id> categoria <n>* · *indicações melhores do ano*',
    '• Votação na web: *iniciar votação* · *lembrete votação* · *encerrar votação*',
    '• Resultado: *revelar 3* · *revelar próxima* · *revelar todos* · *resultado votação*',
    '• Todos: *votação* manda o link',
    '',
    '*Avisos no privado*',
    '• *avisar todos 21:30 texto* — manda no privado de cada membro agora, 5 minutos antes e na hora (aceita 21h30, 21h, amanhã 21:30)',
    '• *cancelar aviso* — os próximos envios não saem',
    '   Sem texto e com Eleições ADM em andamento, o aviso é a votação. Sai devagar (2,5 a 6 s por pessoa) e no fim você recebe quantos receberam.',
    '   Quem não quiser: *parar avisos* no privado do bot. Use com moderação: muita denúncia de spam pode bloquear o número.',
    '',
    '*Eleições ADM* (só você sabe deste modo: não aparece no *ajuda* do grupo)',
    '• *ativar eleições adm* — abre as candidaturas, com a imagem das 3 chapas e as funções',
    '   Entretenimento (jogos, quiz, bolão, eventos) · Cartola (a liga do grupo) · Gestão do Grupo (convidar, ban, regras)',
    '• O grupo usa: *candidatar chapa entretenimento | cartola | gestão* · *desistir candidatura* · *candidatos*',
    '• *remover candidato cartola 2* — tira alguém do quadro (número da imagem)',
    '• *adicionar candidato gestão @pessoa* — põe alguém na chapa, também com as candidaturas encerradas (se eu não souber o nome: *adicionar candidato gestão @pessoa João*)',
    '• *encerrar candidatura* · *reabrir candidatura*',
    '• *iniciar votação adm* — cada um manda *votar* no grupo e responde a cédula no privado (voto secreto, um por pessoa)',
    '• *eleições* — quantos já votaram (sem parcial de votos)',
    '• *encerrar votação adm* — apura e posta os eleitos · *resultado eleições* mostra de novo',
    '• *cancelar eleições adm* — desfaz tudo',
    '   Chapa com 1 candidato: eleito por aclamação. Sem candidato: fica vaga. Empate: você decide.',
    '   Sem o "adm", *iniciar votação* e *encerrar votação* valem para a eleição só quando ela está nessa etapa.',
    '',
    '*Páginas* (pedem a ADMIN_KEY)',
    ...(url
      ? [`• Correções: ${url}/admin`, `• Jogadores: ${url}/admin/jogadores`, `• Fotos do Rosto Borrado: ${url}/admin/rostos`, `• Melhores do Ano: ${url}/admin/melhores-do-ano`]
      : ['• /admin · /admin/jogadores · /admin/rostos · /admin/melhores-do-ano']),
    '',
    'No privado: *ajuda adm* mostra esta lista de novo.',
  ].join('\n');
}
