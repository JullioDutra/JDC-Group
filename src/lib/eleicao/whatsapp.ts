import { digitsOf as idDigits, sameMember, targetsOf } from '../game/blocks';
import { firstName, normalize } from '../game/text';
import { isParty, type IncomingMessage, type Outgoing } from '../game/types';
import type { Store } from '../store/types';
import {
  CHAPAS, MAX_CANDIDATES, apurar, ballotChapas, ballotEdition, candidatar, chapaOf, choicesOf, desistir, eleicaoKey, eleicaoSpec,
  isLive, newEleicao, parseChapa, parseVote, splitChapa, voterHash, voterKey, type ChapaResult, type Eleicao,
} from './logic';

/**
 * Eleições ADM no WhatsApp (plano 47). Só o admin do bot sabe do modo: fica
 * fora do "ajuda" e das novidades. Antes de "ativar eleições adm", nenhum
 * comando daqui responde (null = segue para o resto do bot).
 */

const text = (t: string): Outgoing => ({ type: 'text', text: t });
const react = (msg: IncomingMessage, emoji: string): Outgoing => ({ type: 'react', messageId: msg.id, senderJid: msg.senderJid, emoji });

const ACTIVATE = /^(?:ativar|abrir|iniciar|comecar) (?:as |a )?(?:eleicoes|eleicao)(?: (?:adm|adms|admin|da adm|dos adms|do grupo))?$/;
const CANCEL = /^cancelar (?:as |a )?(?:eleicoes|eleicao)(?: (?:adm|adms|admin))?$/;
const CANDIDATE = /^(?:me )?(?:candidatar|candidatura|candidato|candidata|me candidato)(?: me)?(?: (.+))?$/;
const WITHDRAW = /^(?:desistir|retirar|cancelar|tirar)(?: (?:a|da|minha))? candidatura$|^sair da chapa$/;
const STATUS = /^(?:eleicao|eleicoes|eleicao adm|eleicoes adm|candidatos|chapas|candidatos da eleicao|participacao eleicao|parcial eleicao|parcial eleicoes)$/;
const CLOSE_CAND = /^(?:encerrar|fechar) (?:as |a )?(?:candidaturas|candidatura|inscricoes|inscricao)$/;
const REOPEN_CAND = /^reabrir (?:as |a )?(?:candidaturas|candidatura|inscricoes)$/;
const REMOVE = /^(?:remover|tirar) candidat[oa] (.+?) (\d{1,2})$/;
const ADD = /^(?:adicionar|incluir|colocar|botar|por) (?:o |a )?candidat[oa](?: .*)?$/;
// "iniciar votação" e "encerrar votação" são também dos Melhores do Ano: sem o "adm", só valem na etapa certa da eleição.
const START_VOTE = /^(?:iniciar|abrir|comecar) (?:a )?votacao( adm| da eleicao| das eleicoes| eleicao| eleicoes)?$/;
const CLOSE_VOTE = /^(?:encerrar|fechar) (?:a )?votacao( adm| da eleicao| das eleicoes| eleicao| eleicoes)?$/;
const RESULT = /^(?:resultado|resultados) (?:da |das )?(?:eleicao|eleicoes)(?: adm)?$/;
const VOTE_GROUP = /^(?:votar|quero votar|cedula|minha cedula|votar eleicao|votar adm)$/;
const VOTE_PRIVATE_ASK = /^(?:votar|cedula|minha cedula|eleicao|eleicoes)$/;

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

async function load(store: Store, groupJid: string): Promise<Eleicao | null> {
  return ((await store.getImportState(eleicaoKey(groupJid)).catch(() => null)) as Eleicao | null) ?? null;
}

interface Step<T> {
  /** A eleição nova (sem ela, nada é gravado). */
  next?: Eleicao;
  /** Resposta quando nada é gravado (erro ou aviso). */
  out?: Outgoing[];
  data?: T;
}

/**
 * Lê, muda e grava só se ninguém gravou no meio (senão relê e refaz do zero).
 * saved = a eleição gravada (null se nada mudou); data vem da tentativa que valeu.
 */
async function update<T = undefined>(store: Store, groupJid: string, fn: (e: Eleicao | null) => Step<T>): Promise<{ saved: Eleicao | null; out: Outgoing[]; data?: T }> {
  for (let attempt = 0; attempt < 12; attempt++) {
    const current = await load(store, groupJid);
    const step = fn(current ? structuredClone(current) : null);
    if (!step.next) return { saved: null, out: step.out ?? [], data: step.data };
    step.next.rev = (current?.rev ?? 0) + 1;
    if (await store.saveImportStateIfRev(eleicaoKey(groupJid), step.next, current?.rev ?? null)) return { saved: step.next, out: step.out ?? [], data: step.data };
    // Muita gente ao mesmo tempo: espera um pouco (sorteado) para não colidir de novo.
    await new Promise((r) => setTimeout(r, Math.random() * 15 * (attempt + 1)));
  }
  return { saved: null, out: [text('Não consegui anotar agora. Manda de novo.')] };
}

// ----- Legendas -----

function aberturaCaption(): string {
  return [
    '🗳️ *Eleições ADM* abertas!',
    '',
    'O grupo vai escolher quem ajuda a cuidar dele, em 3 chapas:',
    ...CHAPAS.map((c) => `• *${c.name}*: ${c.summary}`),
    '',
    `Para se candidatar: ${CHAPAS.map((c) => `*candidatar chapa ${c.cmd}*`).join(', ').replace(/, ([^,]*)$/, ' ou $1')}.`,
    'Uma chapa por pessoa. *candidatos* mostra quem já entrou.',
  ].join('\n');
}

function fechadaLines(e: Eleicao): string[] {
  return CHAPAS.map((c) => {
    const list = e.candidates[c.id];
    if (list.length === 0) return `• *${c.name}*: sem candidato (fica vaga)`;
    if (list.length === 1) return `• *${c.name}*: só ${list[0].name} (eleito por aclamação)`;
    return `• *${c.name}*: ${plural(list.length, 'candidato', 'candidatos')} (${list.map((x) => firstName(x.name)).join(', ')})`;
  });
}

function voteHowTo(e: Eleicao): string {
  const chapas = ballotChapas(e);
  const example = chapas.map((_, i) => String((i % 2) + 1)).join(' ');
  return chapas.length === 1
    ? `Responda com o número do seu candidato na chapa *${chapas[0].name}* (ex.: *${example}*). 0 = branco.`
    : `Responda com ${chapas.length} números, um por chapa, nesta ordem: ${chapas.map((c) => `*${c.name}*`).join(', ')}. Ex.: *${example}*. 0 = branco.`;
}

function cedulaText(e: Eleicao): string {
  const lines = ballotChapas(e).map((c, i) => `${i + 1}ª ${c.name}: ${e.candidates[c.id].map((x, k) => `${k + 1}. ${x.name}`).join(' · ')}`);
  return ['🗳️ *Sua cédula das Eleições ADM* (voto secreto)', '', ...lines, '', voteHowTo(e), 'Um voto por pessoa, sem troca.'].join('\n');
}

function resultCaption(e: Eleicao, results: ChapaResult[], voters: number): string {
  const lines = results.map((r) => {
    if (r.status === 'vaga') return `• *${r.chapa.name}*: vaga (sem candidato)`;
    if (r.status === 'aclamacao') return `• *${r.chapa.name}*: ${r.winners[0].name} (aclamação)`;
    if (!r.winners.length) return `• *${r.chapa.name}*: ninguém recebeu voto`;
    const top = r.rows[0];
    if (r.tie) return `• *${r.chapa.name}*: empate entre ${r.winners.map((w) => w.name).join(' e ')} (${plural(top.votes, 'voto', 'votos')} cada). O admin decide.`;
    return `• *${r.chapa.name}*: ${r.winners[0].name} (${plural(top.votes, 'voto', 'votos')}, ${top.pct.toLocaleString('pt-BR')}%)`;
  });
  return ['🏆 *Resultado das Eleições ADM*', '', ...lines, '', `${plural(voters, 'pessoa votou', 'pessoas votaram')}.`].join('\n');
}

const countVoters = async (store: Store, e: Eleicao) => (await store.listBallots(ballotEdition(e)).catch(() => [])).filter((b) => !b.voided).length;

/** A imagem da etapa atual (comando "eleições"/"candidatos"). */
async function statusOutgoing(store: Store, e: Eleicao): Promise<Outgoing[]> {
  if (e.phase === 'candidatura') {
    const n = CHAPAS.reduce((a, c) => a + e.candidates[c.id].length, 0);
    return [{ type: 'image', image: eleicaoSpec(e, 'candidatos'), caption: `🗳️ *Eleições ADM*: candidaturas abertas (${plural(n, 'candidato', 'candidatos')}).\nPara entrar: *candidatar chapa ${CHAPAS.map((c) => c.cmd).join(' | ')}*.` }];
  }
  if (e.phase === 'fechada') {
    return [{ type: 'image', image: eleicaoSpec(e, 'fechada'), caption: ['🔒 *Eleições ADM*: candidaturas encerradas.', ...fechadaLines(e), '', 'A votação começa quando o admin mandar.'].join('\n') }];
  }
  if (e.phase === 'votacao') {
    const voters = await countVoters(store, e);
    return [{ type: 'image', image: eleicaoSpec(e, 'parcial', { voters }), caption: `🗳️ ${plural(voters, 'pessoa já votou', 'pessoas já votaram')}. Ainda não votou? Mande *votar* aqui no grupo.` }];
  }
  const ballots = await store.listBallots(ballotEdition(e)).catch(() => []);
  const results = apurar(e, ballots);
  const voters = ballots.filter((b) => !b.voided).length;
  return [{ type: 'image', image: eleicaoSpec(e, 'resultado', { results, voters }), caption: resultCaption(e, results, voters) }];
}

/** Encerra e apura (também quando nenhuma chapa tem disputa). */
async function finish(store: Store, groupJid: string, nowMs: number, from: Eleicao['phase'][]): Promise<Outgoing[]> {
  const r = await update(store, groupJid, (e) =>
    isLive(e) && from.includes(e.phase) ? { next: { ...e, phase: 'encerrada', endedAt: nowMs } } : { out: [text('Não há votação das Eleições ADM aberta neste grupo.')] },
  );
  return r.saved ? statusOutgoing(store, r.saved) : r.out;
}

/** Comandos no grupo. null = não é das Eleições ADM (ou não há eleição): segue o resto do bot. */
export async function handleEleicao(msg: IncomingMessage, store: Store, admin: boolean, now: Date): Promise<Outgoing[] | null> {
  const norm = normalize(msg.text);
  const known =
    ACTIVATE.test(norm) || CANCEL.test(norm) || CANDIDATE.test(norm) || WITHDRAW.test(norm) || STATUS.test(norm) || CLOSE_CAND.test(norm) ||
    REOPEN_CAND.test(norm) || REMOVE.test(norm) || ADD.test(norm) || START_VOTE.test(norm) || CLOSE_VOTE.test(norm) || RESULT.test(norm) || VOTE_GROUP.test(norm);
  if (!known) return null;
  const nowMs = now.getTime();
  const ids = [msg.senderJid, ...(msg.senderAliases ?? [])];
  const g = msg.groupJid;

  // Abertura: só o admin. Para os outros, o comando nem existe (o modo é segredo do admin).
  if (ACTIVATE.test(norm)) {
    if (!admin) return null;
    const r = await update<Eleicao>(store, g, (e) => (isLive(e) ? { data: e } : { next: newEleicao(g, msg.groupName, msg.senderJid, nowMs, e) }));
    if (r.data) {
      const status = await statusOutgoing(store, r.data);
      return [...status, text('Já há Eleições ADM em andamento neste grupo. Para recomeçar do zero: *cancelar eleições adm*.')];
    }
    if (!r.saved) return r.out;
    return [{ type: 'image', image: eleicaoSpec(r.saved, 'abertura'), caption: aberturaCaption() }];
  }

  const e = await load(store, g);
  // Sem eleição no grupo: nenhum outro comando daqui responde.
  if (!e || e.phase === 'cancelada') return null;

  if (CANCEL.test(norm)) {
    if (!admin) return null;
    if (!isLive(e)) return [text('As Eleições ADM deste grupo já terminaram.')];
    const r = await update(store, g, (cur) => (isLive(cur) ? { next: { ...cur, phase: 'cancelada', endedAt: nowMs } } : { out: [text('Não há Eleições ADM em andamento.')] }));
    return r.saved ? [text('🗳️ Eleições ADM canceladas. Para começar de novo: *ativar eleições adm*.')] : r.out;
  }

  if (STATUS.test(norm) || RESULT.test(norm)) {
    if (RESULT.test(norm) && e.phase !== 'encerrada') return [text('O resultado sai quando o admin encerrar a votação.')];
    return statusOutgoing(store, e);
  }

  // ----- Candidaturas -----
  if (WITHDRAW.test(norm)) {
    if (e.phase !== 'candidatura') return [text('As candidaturas já foram encerradas.')];
    const r = await update<{ name: string; chapa: string }>(store, g, (cur) => {
      if (!cur || cur.phase !== 'candidatura') return { out: [text('As candidaturas já foram encerradas.')] };
      const removed = desistir(cur, ids);
      if (!removed) return { out: [text('Você não está em nenhuma chapa.')] };
      return { next: cur, data: { name: removed.name, chapa: chapaOf(removed.chapa).name } };
    });
    if (!r.saved || !r.data) return r.out;
    return [{ type: 'image', image: eleicaoSpec(r.saved, 'candidatos'), caption: `↩️ *${firstName(r.data.name)}* saiu da chapa *${r.data.chapa}*.` }];
  }

  if (CANDIDATE.test(norm) && !/^candidatos/.test(norm)) {
    const rest = norm.match(CANDIDATE)![1] ?? '';
    if (e.phase !== 'candidatura') return isLive(e) ? [text('As candidaturas já foram encerradas.')] : null;
    const chapa = parseChapa(rest);
    if (!chapa) {
      return [text(`Qual chapa? ${CHAPAS.map((c) => `*candidatar chapa ${c.cmd}* (${c.summary})`).join(', ')}.`)];
    }
    const r = await update<ReturnType<typeof candidatar>>(store, g, (cur) => {
      if (!cur || cur.phase !== 'candidatura') return { out: [text('As candidaturas já foram encerradas.')] };
      const result = candidatar(cur, chapa.id, { jid: msg.senderJid, ids, name: msg.senderName.trim() || 'Sem nome', at: nowMs });
      if (result.kind === 'ja') return { out: [text(`Você já está na chapa *${chapa.name}*.`)] };
      if (result.kind === 'cheia') return { out: [text(`A chapa *${chapa.name}* já tem ${MAX_CANDIDATES} candidatos.`)] };
      return { next: cur, data: result };
    });
    if (!r.saved || !r.data) return r.out;
    const who = firstName(msg.senderName) || 'Você';
    const caption =
      r.data.kind === 'trocou'
        ? `🔁 *${who}* trocou de chapa: agora é candidato na *${chapa.name}* (saiu de ${chapaOf(r.data.from).name}).`
        : `✅ *${who}* é candidato na chapa *${chapa.name}* (${chapa.summary}).`;
    return [{ type: 'image', image: eleicaoSpec(r.saved, 'candidatos', { highlight: msg.senderJid }), caption }];
  }

  // ----- Comandos do admin -----
  const adminOnly = CLOSE_CAND.test(norm) || REOPEN_CAND.test(norm) || REMOVE.test(norm) || ADD.test(norm);
  if (adminOnly && !admin) return [text('Só o admin do bot pode fazer isso nas Eleições ADM.')];

  if (CLOSE_CAND.test(norm)) {
    const r = await update(store, g, (cur) =>
      cur?.phase === 'candidatura'
        ? { next: { ...cur, phase: 'fechada', closedAt: nowMs } }
        : { out: [text(cur?.phase === 'fechada' ? 'As candidaturas já estão encerradas.' : 'Não há candidaturas abertas.')] },
    );
    if (!r.saved) return r.out;
    const closed = r.saved;
    const next = ballotChapas(closed).length
      ? 'Quando quiser, o admin manda *iniciar votação*.'
      : 'Nenhuma chapa tem 2 ou mais candidatos: no *iniciar votação* o resultado sai direto (aclamação).';
    return [{ type: 'image', image: eleicaoSpec(closed, 'fechada'), caption: ['🔒 *Candidaturas encerradas!*', '', ...fechadaLines(closed), '', next, 'Para voltar atrás: *reabrir candidatura*.'].join('\n') }];
  }

  if (REOPEN_CAND.test(norm)) {
    const r = await update(store, g, (cur) =>
      cur?.phase === 'fechada' ? { next: { ...cur, phase: 'candidatura' } } : { out: [text('Só dá para reabrir as candidaturas antes de a votação começar.')] },
    );
    if (!r.saved) return r.out;
    return [{ type: 'image', image: eleicaoSpec(r.saved, 'candidatos'), caption: '🔓 Candidaturas reabertas! Para entrar: *candidatar chapa <nome>*.' }];
  }

  if (REMOVE.test(norm)) {
    const [, chapaRaw, numRaw] = norm.match(REMOVE)!;
    const chapa = parseChapa(chapaRaw);
    if (!chapa) return [text('Diga a chapa e o número do quadro. Ex.: *remover candidato cartola 2*.')];
    const r = await update<string>(store, g, (cur) => {
      if (!cur || (cur.phase !== 'candidatura' && cur.phase !== 'fechada')) return { out: [text('Com a votação aberta, os candidatos não mudam mais.')] };
      const list = cur.candidates[chapa.id];
      const i = Number(numRaw) - 1;
      if (i < 0 || i >= list.length) return { out: [text(`A chapa *${chapa.name}* tem ${plural(list.length, 'candidato', 'candidatos')}.`)] };
      return { next: cur, data: list.splice(i, 1)[0].name };
    });
    if (!r.saved) return r.out;
    return [{ type: 'image', image: eleicaoSpec(r.saved, r.saved.phase === 'fechada' ? 'fechada' : 'candidatos'), caption: `🗑️ ${r.data} saiu da chapa *${chapa.name}*.` }];
  }

  if (ADD.test(norm)) return addCandidate(msg, store, e, nowMs);

  // "iniciar votação": com o "adm", sempre da eleição; sem, só quando as candidaturas estão encerradas.
  const start = norm.match(START_VOTE);
  if (start) {
    const explicit = Boolean(start[1]);
    if (!explicit && e.phase !== 'fechada') return null;
    if (!admin) return explicit ? [text('Só o admin do bot inicia a votação.')] : null;
    if (e.phase === 'candidatura') return [text('Encerre as candidaturas antes: *encerrar candidatura*.')];
    if (e.phase !== 'fechada') return [text(e.phase === 'votacao' ? 'A votação já está aberta.' : 'As Eleições ADM deste grupo já terminaram.')];
    if (!ballotChapas(e).length) return finish(store, g, nowMs, ['fechada']);
    const r = await update(store, g, (cur) => (cur?.phase === 'fechada' ? { next: { ...cur, phase: 'votacao', votingAt: nowMs } } : { out: [text('A votação já foi iniciada.')] }));
    if (!r.saved) return r.out;
    const o = r.saved;
    return [
      {
        type: 'image',
        image: eleicaoSpec(o, 'cedula', { note: 'grupo' }),
        caption: [
          '🗳️ *Votação aberta!* O voto é secreto.',
          '',
          '1. Mande *votar* aqui no grupo.',
          '2. Eu te mando a cédula no privado.',
          `3. ${voteHowTo(o)}`,
          '',
          'Um voto por pessoa. *eleições* mostra quantos já votaram.',
        ].join('\n'),
      },
    ];
  }

  const close = norm.match(CLOSE_VOTE);
  if (close) {
    const explicit = Boolean(close[1]);
    if (!explicit && e.phase !== 'votacao') return null;
    if (!admin) return explicit ? [text('Só o admin do bot encerra a votação.')] : null;
    if (e.phase !== 'votacao') return [text(e.phase === 'encerrada' ? 'A votação já foi encerrada. *resultado eleições* mostra de novo.' : 'A votação ainda não começou.')];
    return finish(store, g, nowMs, ['votacao']);
  }

  // "votar" no grupo: a cédula vai no privado.
  if (VOTE_GROUP.test(norm)) {
    if (e.phase !== 'votacao') return null;
    // "votar" sozinho é também o comando do anfitrião do Impostor para abrir a votação da rodada.
    if (norm === 'votar') {
      const s = await store.getActiveMatch(g).catch(() => null);
      if (s && isParty(s.state) && s.state.status !== 'FINISHED' && s.state.status !== 'CANCELLED' && sameMember(ids, s.state.host.jid)) return null;
    }
    const key = voterKey(ids);
    const hash = voterHash(e, key);
    const ballots = await store.listBallots(ballotEdition(e)).catch(() => []);
    if (ballots.some((b) => b.email === hash)) return [react(msg, '✅'), { type: 'dm', to: msg.senderJid, name: firstName(msg.senderName), text: 'Você já votou nas Eleições ADM. Obrigado!' }];
    // Quem pediu a cédula no grupo fica marcado: é assim que o privado sabe de que grupo é o voto.
    // Só o necessário para achar a eleição; o nome e a hora não ficam guardados.
    const record: EleitorRecord = { groupJid: g, electionId: e.id, voter: key };
    await Promise.all(ids.map((id) => store.setImportState(eleitorKey(id), record)));
    return [
      react(msg, '📩'),
      {
        type: 'dm',
        to: msg.senderJid,
        name: firstName(msg.senderName),
        text: cedulaText(e),
        image: eleicaoSpec(e, 'cedula'),
        failNote: `📭 Não consegui te mandar a cédula no privado, *${firstName(msg.senderName)}*. Mande *oi* para o bot no privado e depois *votar* aqui de novo.`,
      },
    ];
  }
  return null;
}

const ADD_HOWTO = 'Ex.: *adicionar candidato cartola @pessoa* (com o nome no fim, se eu não souber: *adicionar candidato cartola @pessoa João*).';

/**
 * "adicionar candidato <chapa> @pessoa [nome]" (só o admin): põe alguém na chapa,
 * também com as candidaturas encerradas. A pessoa vem do @, da mensagem
 * respondida ou do número digitado; o nome, do fim da mensagem ou do ranking.
 */
async function addCandidate(msg: IncomingMessage, store: Store, e: Eleicao, nowMs: number): Promise<Outgoing[]> {
  if (e.phase !== 'candidatura' && e.phase !== 'fechada') {
    return [text(e.phase === 'votacao' ? 'Com a votação aberta, os candidatos não mudam mais.' : 'As Eleições ADM deste grupo já terminaram.')];
  }
  // A pessoa: o @ (se houver, vale só ele), senão a mensagem respondida, senão o número digitado.
  const mentioned = [...new Set(msg.mentions ?? [])];
  const typedNumbers = mentioned.length || msg.quotedParticipant ? [] : targetsOf(msg);
  if (mentioned.length > 1 || typedNumbers.length > 1) return [text(`Uma pessoa por vez. ${ADD_HOWTO}`)];
  const jid = mentioned[0] ?? msg.quotedParticipant ?? (typedNumbers[0] ? `${typedNumbers[0]}@s.whatsapp.net` : null);
  if (!jid) return [text(`Marque a pessoa com @ (ou responda uma mensagem dela). ${ADD_HOWTO}`)];
  const d = idDigits(jid);
  // Tira o comando; o que vem antes do @ é a chapa, o que vem depois do último @ é o nome.
  const raw = msg.text.trim().replace(/^\S+\s+(?:[oa]\s+)?candidat[oa]\b\s*/i, '');
  const clean = (t: string) => t.replace(/@\S+/g, ' ').replace(/\+?\d[\d\s-]{7,}\d/g, ' ').replace(/\s+/g, ' ').trim();
  const at = raw.search(/@\S/);
  const before = clean(at >= 0 ? raw.slice(0, at) : raw);
  const after = at >= 0 ? clean(raw.replace(/^[\s\S]*@\S+/, '')) : '';
  let split = splitChapa(before);
  let typed = after || split?.rest || '';
  // Também vale a chapa depois do @: "adicionar candidato @pessoa cartola João".
  if (!split && after) {
    split = splitChapa(after);
    typed = split?.rest ?? '';
  }
  if (!split) return [text(`Qual chapa? ${ADD_HOWTO} Chapas: entretenimento, cartola ou gestão.`)];
  const chapa = split.chapa;

  const typedName = typed.replace(/^[\s:,;.-]+|[\s:,;.-]+$/g, '').slice(0, 40).trim();
  const ranked = typedName ? null : (await store.getRanking(e.groupJid, 1000).catch(() => [])).find((r) => idDigits(r.jid) === d)?.name;
  const known = Object.values(e.candidates).flat().find((c) => sameMember([jid], c.jid) || c.ids.some((id) => sameMember([jid], id)))?.name;
  const name = (/\p{L}/u.test(typedName) ? typedName : '') || ranked || known;
  if (!name) return [text(`Não sei o nome dessa pessoa. Mande com o nome no fim: *adicionar candidato ${chapa.cmd} @pessoa João*.`)];

  const r = await update<ReturnType<typeof candidatar>>(store, e.groupJid, (cur) => {
    if (!cur || (cur.phase !== 'candidatura' && cur.phase !== 'fechada')) return { out: [text('Com a votação aberta, os candidatos não mudam mais.')] };
    const result = candidatar(cur, chapa.id, { jid, ids: [jid], name, at: nowMs });
    if (result.kind === 'ja') return { out: [text(`*${name}* já está na chapa *${chapa.name}*.`)] };
    if (result.kind === 'cheia') return { out: [text(`A chapa *${chapa.name}* já tem ${MAX_CANDIDATES} candidatos.`)] };
    return { next: cur, data: result };
  });
  if (!r.saved || !r.data) return r.out;
  const caption =
    r.data.kind === 'trocou'
      ? `🔁 *${name}* foi para a chapa *${chapa.name}* (saiu de ${chapaOf(r.data.from).name}).`
      : `➕ *${name}* entrou na chapa *${chapa.name}* (${chapa.summary}).`;
  return [{ type: 'image', image: eleicaoSpec(r.saved, r.saved.phase === 'fechada' ? 'fechada' : 'candidatos', { highlight: jid }), caption }];
}

const digitsOf = (id: string) => id.split('@')[0].split(':')[0].replace(/\D/g, '');
const eleitorKey = (id: string) => `eleitor:${digitsOf(id) || id}`;

interface EleitorRecord {
  groupJid: string;
  electionId: string;
  voter: string;
}

/**
 * Privado: a resposta da cédula. null = a pessoa não tem cédula aberta (ou a
 * mensagem não é voto e ela já votou): segue para os outros jogos.
 */
export async function handleEleicaoPrivate(msg: IncomingMessage, store: Store): Promise<Outgoing[] | null> {
  const norm = normalize(msg.text);
  const ids = [msg.senderJid, ...(msg.senderAliases ?? [])];
  const asks = VOTE_PRIVATE_ASK.test(norm);
  const looksLikeVote = /^(?:(?:meu )?(?:voto|votar|votos) )?[\d ,.;/-]+$/.test(msg.text.trim().toLowerCase());
  if (!asks && !looksLikeVote) return null;

  let record: EleitorRecord | null = null;
  for (const id of ids) {
    record = (await store.getImportState(eleitorKey(id)).catch(() => null)) as EleitorRecord | null;
    if (record) break;
  }
  // Sem cédula pedida no grupo: nada a fazer aqui (o modo é segredo até o admin abrir).
  if (!record) return null;
  const e = await load(store, record.groupJid);
  if (!e || e.id !== record.electionId || e.phase !== 'votacao') {
    return asks ? [text(e?.phase === 'encerrada' && e.id === record.electionId ? 'A votação das Eleições ADM já foi encerrada.' : 'Não há votação aberta para você agora.')] : null;
  }
  const hash = voterHash(e, record.voter);
  const ballots = await store.listBallots(ballotEdition(e)).catch(() => []);
  if (ballots.some((b) => b.email === hash)) return asks ? [text('Você já votou nas Eleições ADM. Obrigado!')] : null;
  if (asks && !looksLikeVote) return [{ type: 'image', image: eleicaoSpec(e, 'cedula'), caption: cedulaText(e) }];

  const parsed = parseVote(msg.text, e);
  if (!parsed) return null;
  if ('error' in parsed) return [text(parsed.error)];
  const choices = choicesOf(e, parsed.numbers);
  // O voto fica sem nome: só a marca cifrada, que barra o 2º voto no próprio banco.
  const saved = await store.addBallot({ editionId: ballotEdition(e), name: 'eleitor', email: hash, choices, ipHash: null, device: 'whatsapp' });
  if (saved === 'duplicate') return [text('Você já votou nas Eleições ADM. Obrigado!')];
  const resumo = ballotChapas(e)
    .map((c) => `• *${c.name}*: ${choices[c.id] === null ? 'branco' : e.candidates[c.id].find((x) => x.jid === choices[c.id])?.name ?? 'branco'}`)
    .join('\n');
  return [
    {
      type: 'image',
      image: eleicaoSpec(e, 'confirmado', { choices }),
      caption: `✅ *Voto confirmado!* Obrigado.\n${resumo}\n\nO resultado sai no grupo quando o admin encerrar a votação.`,
    },
  ];
}
