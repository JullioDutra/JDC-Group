import type { EngineDeps } from '../game/engine';
import { normalize } from '../game/text';
import { isParty, type IncomingMessage, type MatchPlayer, type Outgoing, type PartyState, type SessionState } from '../game/types';
import { albumAfterMatch, handleAlbum } from './album';
import { beltAfterMatch, beltTick, giveBelt, handleBelt } from './cinturao';
import { billLine, handleBill, onBill, openBallot } from './cartaz';
import { handleReality, reality21, realityNightDone, realityPrivate, realitySunday, readReality } from './concentracao';
import { react, text, type ExtrasCtx, type GroupMsg } from './contexto';
import { converse, fridayResenha, quotesBot, vocative, welcomeBack } from './conversa';
import { fechoAdmin, fechoOnSwitch, fechoPrivate, fechoTick, handleFecho } from './fecho';
import { autoStart, type SendAs } from './jogos';
import { handleNight, liveNight, nightAfterMatch, nightTick, nightWatch, openNight } from './noite';
import { isPartyOver } from './partida';
import { rememberPerson, idsOf } from './pessoas';
import { RAIOX_COMMAND, raioX } from './raiox';
import { FEATURES, featureGroups, featuresCard, getFeature, groupFeatures, panelText, parseSwitch, setFeatures, type FeatureId } from './recursos';
import { clockIsFine, forgetClock, runClock, type Slot } from './relogio';
import { handleRetro } from './retro';
import { closeWeek, handleWeek, weekAfterMatch } from './semana';
import { handleTrainGroup, handleTrainPrivate, trainBoard, trainGuess, type PrivateCtx } from './treino';

/**
 * A porta de entrada das novidades do plano 65. Tudo aqui só existe em grupo
 * em que o admin ligou; erro numa novidade nunca derruba uma partida.
 */
type Row = { player: MatchPlayer; result: 'win' | 'draw' | 'loss' };

function ctxOf(deps: EngineDeps, groupJid: string, groupName: string | undefined, on: FeatureId[]): ExtrasCtx {
  const now = (deps.now ?? (() => new Date()))();
  return { store: deps.store, deps, now, nowMs: now.getTime(), rng: deps.rng ?? Math.random, groupJid, groupName: groupName ?? 'Grupo', on };
}

/** Só o que o grupo ligou entra no relógio. */
export function slotsOf(on: FeatureId[]): Slot[] {
  const every = [0, 1, 2, 3, 4, 5, 6];
  const all: Slot[] = [
    { key: 'sexta', feature: 'sexta', days: [5], hour: 18, minute: 0, run: fridayResenha },
    { key: 'semana', feature: 'semana', days: [0], hour: 20, minute: 0, run: closeWeek },
    { key: 'cartaz', feature: 'cartaz', days: [0], hour: 20, minute: 0, run: openBallot },
    { key: 'concentracao-dom', feature: 'concentracao', days: [0], hour: 20, minute: 0, run: realitySunday },
    { key: 'concentracao', feature: 'concentracao', days: every, hour: 21, minute: 0, run: reality21 },
    {
      key: 'noite', feature: 'noite', days: [1, 4], hour: 21, minute: 0,
      // Durante a Concentração, o treino dela já é a Noite do Jogo.
      run: async (ctx) => {
        const r = ctx.on.includes('concentracao') ? await readReality(ctx.store, ctx.groupJid) : null;
        if (r && (r.status === 'rolando' || r.status === 'final' || r.status === 'copinha')) return [];
        return openNight(ctx, { prefer: ctx.on.includes('cartaz') ? await onBill(ctx) : [] });
      },
    },
    { key: 'treino', feature: 'treino', days: every, hour: 21, minute: 30, optional: true, run: (ctx, day) => trainBoard(ctx, day, true) },
  ];
  return all.filter((s) => on.includes(s.feature));
}

const clock = (ctx: ExtrasCtx, from: 'tick' | 'message' | 'switch', at?: number) =>
  runClock(ctx, slotsOf(ctx.on), { from, at, busy: async () => Boolean(await liveNight(ctx.store, ctx.groupJid, ctx.nowMs)) });

// ---------- Liga e desliga ----------

/** Novidades que fazem sentido em grupo só de Impostor (as outras são de futebol ou abrem outros jogos). */
const IMPOSTOR_OK: FeatureId[] = ['sexta', 'semana', 'retro'];

async function applySwitch(deps: EngineDeps, group: { jid: string; name: string }, cmd: NonNullable<ReturnType<typeof parseSwitch>>, impostorOnly: boolean, suffix?: number): Promise<Outgoing[]> {
  if ('panel' in cmd) return [text(panelText(group.name, await groupFeatures(deps.store, group.jid), suffix))];
  const ids = impostorOnly && cmd.on ? cmd.ids.filter((id) => IMPOSTOR_OK.includes(id)) : cmd.ids;
  if (!ids.length) return [text('Este grupo é só do *Impostor*. Aqui dá para ligar: *conversa*, *semana* e *retrospectiva*. Para o resto, primeiro *ativar jogos*.')];
  const before = await groupFeatures(deps.store, group.jid);
  const on = await setFeatures(deps.store, group.jid, group.name, ids, cmd.on);
  const changed = ids.filter((id) => before.includes(id) !== cmd.on);
  forgetClock(deps.store, group.jid);
  const ctx = ctxOf(deps, group.jid, group.name, on);
  const names = (list: FeatureId[]) => list.map((id) => getFeature(id).name).join(', ');
  const lines = changed.length
    ? cmd.on
      ? [`🟢 Ligado em *${group.name}*: ${names(changed)}.`, ...changed.map((id) => `• *${getFeature(id).name}*: ${getFeature(id).what}. Sozinho: ${getFeature(id).alone}.`)]
      : [`⚪ Desligado em *${group.name}*: ${names(changed)}.`]
    : [`${names(ids)}: já estava ${cmd.on ? 'ligado' : 'desligado'}.`];
  if (cmd.on && changed.includes('concentracao')) lines.push('A Concentração só começa quando você mandar *abrir concentração* no grupo.');
  if (cmd.on && changed.includes('fecho')) lines.push('No meu privado, mande *fecho admin* para ver como criar a rodada.');
  lines.push('', `Painel: *extras${suffix ? ` ${suffix}` : ''}*`);
  const timers = [...(await clock(ctx, 'switch')), ...(cmd.on && changed.includes('fecho') ? await fechoOnSwitch(deps.store, group.jid, ctx.nowMs) : [])].filter((o) => o.type === 'schedule');
  // No privado, o grupo ainda não sabe: *apresentar extras* mostra lá.
  if (suffix && cmd.on && changed.length) lines.push('Para mostrar ao grupo, mande lá: *apresentar extras*');
  const card = !suffix && cmd.on ? featuresCard(changed, group.name, true) : null;
  return [text(lines.join('\n')), ...(card ? [card] : []), ...timers];
}

/** Comandos do admin no grupo que valem mesmo com tudo desligado (*ligar treino*, *extras*). */
export async function extrasSwitch(msg: IncomingMessage, deps: EngineDeps, admin: boolean, impostorOnly: () => Promise<boolean>): Promise<Outgoing[] | null> {
  const norm = normalize(msg.text);
  if (norm === 'apresentar extras' || norm === 'apresentar os extras' || (!admin && norm === 'extras')) {
    const card = featuresCard(await groupFeatures(deps.store, msg.groupJid), msg.groupName ?? 'Grupo', admin);
    return card ? [card] : admin ? [text('Nada ligado neste grupo ainda. Mande *extras* para ver o que dá para ligar.')] : null;
  }
  const cmd = parseSwitch(msg.text);
  if (!cmd || !admin || cmd.group !== undefined) return null;
  return applySwitch(deps, { jid: msg.groupJid, name: msg.groupName ?? 'Grupo' }, cmd, await impostorOnly());
}

// ---------- Grupo ----------

/** Comandos que valem com a bola rolando (o resto pode ser resposta de um jogo). */
const IN_PLAY = /^(desafiar (o )?cinturao|aceitar (o )?cinturao|cinturao|fica .+|treino|placar do treino)$/;
/** Com a sala aberta, estas palavras são da sala. */
const LOBBY_WORDS = /^(entrar|eu|eu jogo|quero jogar|[1-5])$/;

export async function extrasGroup(msg: IncomingMessage, deps: EngineDeps, admin: boolean, session: { state: SessionState } | null, send: SendAs): Promise<Outgoing[] | null> {
  const on = await groupFeatures(deps.store, msg.groupJid);
  if (!on.length) return null;
  const ctx: GroupMsg = { ...ctxOf(deps, msg.groupJid, msg.groupName, on), msg, norm: normalize(msg.text), admin };
  const open = session && !isPartyOver(session.state, ctx.nowMs) ? session.state : null;
  if (open && (open.status === 'LOBBY' ? LOBBY_WORDS.test(ctx.norm) : !IN_PLAY.test(ctx.norm))) return null;
  const has = (id: FeatureId) => on.includes(id);

  if (has('retro')) {
    const out = await handleRetro(ctx);
    if (out) return out;
  }
  if (has('cinturao')) {
    const out = await handleBelt(ctx, async (a, b, command) => {
      const started = await autoStart(send, { jid: ctx.groupJid, name: ctx.groupName }, [a, b], command, true);
      return { out: started, matchId: (await ctx.store.getActiveMatch(ctx.groupJid))?.id ?? null };
    });
    if (out) return out;
  }
  if (has('treino')) {
    const out = await handleTrainGroup(ctx);
    if (out) return out;
  }
  if (has('semana')) {
    const out = await handleWeek(ctx);
    if (out) return out;
  }
  if (has('cartaz')) {
    const out = await handleBill(ctx, send);
    if (out) return out;
  }
  if (has('concentracao')) {
    const out = await handleReality(ctx);
    if (out) return out;
  }
  if (has('noite') || has('concentracao')) {
    const out = await handleNight(ctx, send);
    if (out) return out;
  }
  if (has('fecho')) {
    const out = await handleFecho(ctx);
    if (out) return out;
  }
  if (has('album')) {
    const out = await handleAlbum(ctx);
    if (out) return out;
  }
  return null;
}

/** Linhas a mais na *ajuda* do grupo. */
export async function extrasHelp(deps: EngineDeps, groupJid: string): Promise<string> {
  const on = await groupFeatures(deps.store, groupJid);
  if (!on.length) return '';
  const nowMs = (deps.now ?? (() => new Date()))().getTime();
  const words: Partial<Record<FeatureId, string>> = {
    treino: '*treino*', cinturao: '*cinturão*', cartaz: '*em cartaz*', semana: '*semana*', concentracao: '*concentração*', fecho: '*fecho*', retro: '*minha retrospectiva*', album: '*abrir pacote*',
  };
  const list = on.map((id) => words[id]).filter(Boolean);
  return [
    on.includes('cartaz') ? await billLine(deps.store, groupJid, nowMs, deps.rng ?? Math.random) : '',
    list.length ? `🎛️ Neste grupo também tem: ${list.join(' · ')}.` : '',
    on.includes('sexta') ? '💬 Para falar com a Sexta: me marque ou mande *Sexta, ...*' : '',
  ].filter(Boolean).join('\n\n');
}

const QUESTION_REACTIONS = ['😂', '👏', '🔥', '🤔', '👀'];

/**
 * Depois que ninguém mais respondeu: é conversa com a Sexta? `called` = marcaram
 * o bot (e `said` já vem sem a marcação). null = não é com ela.
 */
export async function extrasTalk(msg: IncomingMessage, deps: EngineDeps, admin: boolean, called: boolean, said: string): Promise<Outgoing[] | null> {
  if (msg.private) return null;
  const on = await groupFeatures(deps.store, msg.groupJid);
  if (!on.includes('sexta')) return null;
  const ctx: GroupMsg = { ...ctxOf(deps, msg.groupJid, msg.groupName, on), msg, norm: normalize(said), admin };
  if (called) return converse(ctx, vocative(said) ?? said);
  // Responderam uma mensagem dela (imagem de jogo tem legenda; a dela, não).
  if (msg.quotedParticipant && (!msg.quotedText || /^\*Sexta:\*|Pergunta da Sexta/.test(msg.quotedText))) {
    const ids = await (deps.botIds?.().catch(() => [] as string[]) ?? []);
    if (quotesBot(msg, ids) && msg.text.trim()) {
      if (/Pergunta da Sexta/.test(msg.quotedText ?? '')) return [react(msg, QUESTION_REACTIONS[Math.floor(ctx.rng() * QUESTION_REACTIONS.length) % QUESTION_REACTIONS.length])];
      return converse(ctx, msg.text);
    }
  }
  const v = vocative(msg.text);
  return v === null ? null : converse(ctx, v);
}

/** Toda mensagem de grupo com novidade: relógio atrasado, partida da noite cancelada, quem voltou. */
export async function extrasAfterMessage(msg: IncomingMessage, deps: EngineDeps, answered: boolean): Promise<Outgoing[]> {
  if (msg.private) return [];
  const on = await groupFeatures(deps.store, msg.groupJid);
  if (!on.length || !(await deps.store.isGroupActive(msg.groupJid))) return [];
  const ctx = ctxOf(deps, msg.groupJid, msg.groupName, on);
  const out: Outgoing[] = [];
  try {
    if (!clockIsFine(deps.store, msg.groupJid, ctx.nowMs)) out.push(...(await clock(ctx, 'message')));
    if (!answered && on.includes('sexta')) out.push(...(await welcomeBack({ ...ctx, msg, norm: normalize(msg.text), admin: false })));
    if (on.some((id) => id === 'treino' || id === 'fecho' || id === 'concentracao')) await rememberPerson(deps.store, msg.groupJid, idsOf(msg), msg.senderName);
  } catch (error) {
    console.error('novidades do grupo falharam', error);
  }
  return out;
}

/** Partida encerrada (ou cancelada): semana, cinturão, noite, Concentração e álbum. */
export async function extrasAfterMatch(deps: EngineDeps, match: { id: string; groupJid: string; state: SessionState }, rows: Row[]): Promise<Outgoing[]> {
  const on = await groupFeatures(deps.store, match.groupJid);
  if (!on.length) return [];
  const name = (await featureGroups(deps.store))[match.groupJid]?.name;
  const ctx = ctxOf(deps, match.groupJid, name, on);
  const out: Outgoing[] = [];
  const safe = async (label: string, run: () => Promise<Outgoing[] | void>) => {
    try {
      out.push(...((await run()) ?? []));
    } catch (error) {
      console.error(`novidade ${label} falhou depois da partida`, error);
    }
  };
  const nights = on.includes('noite') || on.includes('concentracao');
  if (match.state.status === 'CANCELLED') {
    if (nights) await safe('noite', () => nightWatch(ctx));
    return out;
  }
  const game = isParty(match.state) ? match.state.game : 'duelo';
  if (on.includes('semana')) await safe('semana', async () => weekAfterMatch(ctx.store, ctx.groupJid, ctx.nowMs, rows, on.includes('cartaz') && (await onBill(ctx)).includes(game)));
  if (on.includes('cinturao')) await safe('cinturão', () => beltAfterMatch(ctx, match.id, rows));
  if (on.includes('album') && rows.length) await safe('álbum', () => albumAfterMatch(ctx, rows));
  if (nights && isParty(match.state)) {
    await safe('noite', async () => {
      const { out: said, finished } = await nightAfterMatch(ctx, match.id, match.state as PartyState);
      if (!finished || !on.includes('concentracao')) return said;
      const done = await realityNightDone(ctx, finished);
      if (done.champion && on.includes('cinturao')) await giveBelt(ctx, done.champion);
      return [...said, ...done.out];
    });
  }
  return out;
}

/** Alguém cancelou o 1x1 antes da primeira jogada: valendo o cinturão, é derrota de quem cancelou. */
export async function extrasQuit(deps: EngineDeps, match: { id: string; groupJid: string; state: SessionState }, quitter: MatchPlayer): Promise<Outgoing[]> {
  const on = await groupFeatures(deps.store, match.groupJid);
  if (!on.includes('cinturao')) return [];
  const players = [...match.state.players].flatMap((p) => (p ? [{ jid: p.jid, name: p.name }] : []));
  const rows: Row[] = players.map((player) => ({ player, result: player.jid === quitter.jid ? 'loss' : 'win' }));
  const name = (await featureGroups(deps.store))[match.groupJid]?.name;
  try {
    return await beltAfterMatch(ctxOf(deps, match.groupJid, name, on), match.id, rows);
  } catch (error) {
    console.error('cinturão falhou no cancelamento', error);
    return [];
  }
}

/** Agendamentos das novidades (`extras:...`). */
export async function extrasTick(groupJid: string, token: string, deps: EngineDeps, sendWith: (deps: EngineDeps) => SendAs): Promise<Outgoing[]> {
  const g = (await featureGroups(deps.store))[groupJid];
  if (!g?.on.length || !(await deps.store.isGroupActive(groupJid))) return [];
  const safeDeps: EngineDeps = { ...deps, canManageGroup: deps.canManageGroup ?? (() => false) };
  const ctx = ctxOf(safeDeps, groupJid, g.name, g.on);
  const [, kind, a, b] = token.split(':');
  if (kind === 'hora') return clock(ctx, 'tick', Number(a));
  if (kind === 'cinturao' && g.on.includes('cinturao')) return beltTick(ctx, Number(a));
  if (kind === 'noite' && (g.on.includes('noite') || g.on.includes('concentracao'))) return nightTick(ctx, Number(a), sendWith(safeDeps));
  if (kind === 'fecho' && g.on.includes('fecho')) return fechoTick(ctx, Number(a), Number(b));
  return [];
}

// ---------- Privado ----------

const privateCtx = (msg: IncomingMessage, deps: EngineDeps): PrivateCtx => ({ store: deps.store, msg, norm: normalize(msg.text), nowMs: (deps.now ?? (() => new Date()))().getTime(), rng: deps.rng ?? Math.random });

/** Privado: painel do admin, *raio-x*, *treino*, *fecho com*, voto da Concentração. null = não é com elas. */
export async function extrasPrivate(msg: IncomingMessage, deps: EngineDeps, admin: boolean, impostorOnly: (groupJid: string) => Promise<boolean>): Promise<Outgoing[] | null> {
  const ctx = privateCtx(msg, deps);
  if (admin) {
    if (RAIOX_COMMAND.test(ctx.norm)) return raioX(ctx.store, ctx.nowMs);
    const cmd = parseSwitch(msg.text);
    if (cmd) {
      let groups: Array<{ jid: string; name: string }> = [];
      try {
        groups = (await deps.listGroups?.()) ?? [];
      } catch (error) {
        console.error('listar grupos falhou', error);
      }
      if (!groups.length) return [text('Não consegui a lista de grupos agora. Mande o comando direto no grupo.')];
      const index = cmd.group !== undefined ? cmd.group - 1 : groups.length === 1 ? 0 : -1;
      if (!groups[index]) {
        const all = await featureGroups(deps.store);
        return [text(`🎛️ *Extras por grupo*\n${groups.map((g, i) => `${i + 1}. ${g.name}: ${all[g.jid]?.on.map((id) => getFeature(id).name).join(', ') || 'nada ligado'}`).join('\n')}\n\nPara ver ou mudar um: *extras 2* · *ligar treino 2* · *desligar tudo 2*.\nO que dá para ligar: ${FEATURES.map((f) => f.words[0]).join(', ')}.`)];
      }
      return applySwitch(deps, groups[index], cmd, await impostorOnly(groups[index].jid), index + 1);
    }
    const fecho = await fechoAdmin(ctx);
    if (fecho) return fecho;
  }
  return (await handleTrainPrivate(ctx)) ?? (await fechoPrivate(ctx)) ?? (await realityPrivate(ctx));
}

/** Último da fila no privado: um palpite solto pode ser a resposta do treino de hoje. */
export async function extrasPrivateGuess(msg: IncomingMessage, deps: EngineDeps): Promise<Outgoing[] | null> {
  return trainGuess(privateCtx(msg, deps));
}
