import { cmName } from '../party/corpomole';
import { getRivalCm } from '../party/content/corpomole';
import { getPiorClub } from '../party/content/piortime';
import { PIOR_SLOTS, piorLineup } from '../party/piortime';
import { getMode, MODES } from '../game/modes';
import { getTeam } from '../game/teams';
import { firstName, formatNumber } from '../game/text';
import { SLOTS, type ImageSpec, type Pick } from '../game/types';
import { getConexoes } from '../party/content/conexoes';
import { helpText } from '../game/commands';
import { SEXTA_POSES_HELP } from '../game/sexta';
import { getTop100 } from '../party/content/top100';
import { cravadaThemesText } from '../party/content/cravada';
import { cravadaRevealText, cravadaRoundText } from '../party/cravada';
import { guerraMode, guerraValue } from '../party/guerra';
import { CHOICE_LABEL, CORRIDA_FINISH, corridaCat } from '../party/corrida';
import { teamScores } from '../party/duplas';
import { criterionLabel, parseCriterion } from '../party/gridCriteria';
import { aproveitamentoText } from '../game/season';
import { rankingPoints } from '../game/points';
import { pranchetaStandings, showLineup } from '../party/prancheta';
import { eleicaoText } from './eleicao';

const GAME_NAME_FOR_TEXT = 'Duelo de Craques';

/**
 * Plano B quando a imagem não sai (falha de envio de mídia no WhatsApp):
 * o essencial da imagem em texto, para a partida não travar.
 */
const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const pickText = (p: Pick | null | undefined) => (p ? `${p.name}${Number.isFinite(p.value) ? ` (${formatNumber(p.value)})` : ''}` : '—');

export function imageAsText(spec: ImageSpec): string | null {
  switch (spec.kind) {
    case 'retro':
      return [
        `🎬 Retrospectiva ${spec.year}: ${spec.name}`,
        `*${spec.title}*: ${spec.why}`,
        spec.stats.map((s) => `${s.value} ${s.label}`).join(' · '),
        ...spec.lines.map((l) => `${l.label}: ${l.value} (${l.note})`),
        spec.footer,
      ].join('\n');
    case 'cinturao':
      return [`🥇 Cinturão: ${spec.mode === 'vago' ? 'sem dono' : `${spec.holder}, há ${spec.days} dia(s), ${spec.defenses} defesa(s)`}`, spec.headline ?? '', ...spec.lines].filter(Boolean).join('\n');
    case 'cartaz':
      return [`*${spec.title}*`, spec.subtitle ?? '', ...spec.rows.map((r) => `${r.mark ? `${r.mark} ` : ''}${r.head}${r.value ? `: ${r.value}` : ''}${r.note ? ` (${r.note})` : ''}`), spec.footer ?? ''].filter(Boolean).join('\n');
    case 'help':
      return helpText(GAME_NAME_FOR_TEXT);
    case 'modes':
      return MODES.map((m) => `${m.number}. ${m.name} · ${m.tagline}`).join('\n');
    case 'season':
      return [
        `🏆 Fim da Temporada ${spec.season}: ${spec.rows[0]?.name ?? '—'} campeão!`,
        ...spec.rows.slice(0, 10).map((r, i) => `${i + 1}º ${r.name} · ${rankingPoints(r)} pts (${r.wins}V ${r.draws}E ${r.losses}D${r.penalty ? ` · −${r.penalty} de punição` : ''})`),
        ...spec.highlights.map((h) => `${h.label}: ${h.name} (${h.value})`),
      ].join('\n');
    case 'ranking':
      return spec.rows.length
        ? spec.rows.map((r, i) => `${i + (spec.start ?? 1)}º ${r.name} · ${rankingPoints(r)} pts${r.penalty ? ` (−${r.penalty} de punição)` : ''} · ${r.wins}V ${r.draws}E ${r.losses}D · ${aproveitamentoText(r)} de aproveitamento`).join('\n')
        : null;
    case 'kickoff':
    case 'pitch': {
      const s = spec.state;
      const mode = getMode(s.modeId);
      const lines = s.players.map((p, side) =>
        p ? `*${p.name}*: ${s.picks[side as 0 | 1].map((x, i) => `${SLOTS[i]} ${pickText(x)}`).join(' · ')}` : '',
      );
      return [mode ? `Tema: ${mode.name}` : '', ...lines].filter(Boolean).join('\n');
    }
    case 'partyLobby':
      return `Jogadores (${spec.state.players.length}): ${spec.state.players.map((p) => firstName(p.name)).join(', ')}`;
    case 'partyTable':
      return spec.state.players
        .map((p) => `*${firstName(p.name)}*: ${(spec.state.picks[p.jid] ?? []).map((x) => pickText(x)).join(' · ')}`)
        .join('\n');
    case 'top10Board':
      return spec.list.items
        .map((item, i) => {
          const who = spec.state.found[i];
          return `${item.rank}º ${who || spec.final ? item.name : '?'}${who ? ` (${firstName(who.name)})` : ''}`;
        })
        .join('\n');
    case 'lineupQuiz':
      return spec.lines.map((line) => line.join(' · ')).join('\n');
    case 'partyScore':
      return [...spec.state.players]
        .sort((a, b) => b.score - a.score)
        .map((p, i) => `${i + 1}º ${firstName(p.name)} — ${p.score}`)
        .join('\n');
    case 'intrusoBoard':
      return spec.state.options
        .map((name, i) => {
          const votes = spec.reveal ? spec.state.marks.filter((m) => m.index === i).map((m) => firstName(m.name)) : [];
          const tag = spec.reveal && i === spec.state.intruderIndex ? ' ← intruso' : '';
          return `*${LETTERS[i]}* ${name}${votes.length ? ` (${votes.join(', ')})` : ''}${tag}`;
        })
        .join('\n');
    case 'draftBoard':
      return [
        `Clube da rodada: ${getTeam(spec.state.clubs[spec.state.round])?.name ?? '—'}`,
        ...spec.state.players.map((p) => `*${firstName(p.name)}*: ${(spec.state.picks[p.jid] ?? []).map((x) => x?.name ?? '—').join(' · ')}`),
      ].join('\n');
    case 'flagQuiz':
      return 'A bandeira não carregou agora. O anfitrião pode mandar *próxima* para pular esta.';
    case 'conexoesBoard': {
      const puzzle = getConexoes(spec.state.order[spec.state.round]);
      const groups = puzzle?.groups ?? [];
      const solved = spec.state.solved.map((s) => `✅ ${groups[s.group]?.label}: ${groups[s.group]?.items.join(', ')}`);
      const solvedTiles = new Set(spec.state.solved.flatMap((s) => groups[s.group]?.items ?? []));
      const open = spec.state.tiles
        .map((t, i) => (solvedTiles.has(t) ? '' : `${i + 1}. ${t}`))
        .filter(Boolean);
      return [...solved, open.join('\n')].filter(Boolean).join('\n\n');
    }
    case 'top100Board': {
      const st = spec.state;
      const list = getTop100(st.listId);
      const lines = (list?.items ?? [])
        .map((it, i) => (st.found[i] ? `${it.rank}º ${it.name} (${firstName(st.found[i]!.name)})` : spec.final ? `${it.rank}º ${it.name}` : ''))
        .filter(Boolean);
      return [`*${list?.title ?? 'Top 100'}*`, ...lines].join('\n');
    }
    case 'gradeBoard': {
      const st = spec.state;
      const col = (raw: string) => criterionLabel(parseCriterion(raw, 'nation')).name;
      const row = (raw: string) => criterionLabel(parseCriterion(raw, 'club')).name;
      const head = `Colunas: ${st.cols.map((c, i) => `${i + 1} ${col(c)}`).join(' · ')}`;
      const rows = [0, 1, 2].map((r) => {
        const cells = [0, 1, 2].map((c) => {
          const cell = st.cells[r * 3 + c];
          return cell ? `${cell.name} (${firstName(st.players.find((p) => p.jid === cell.jid)?.name ?? '')})` : `${LETTERS[r]}${c + 1}`;
        });
        return `*${LETTERS[r]} ${row(st.rows[r])}*: ${cells.join(' | ')}`;
      });
      return [head, ...rows].join('\n');
    }
    case 'faceQuiz':
      return spec.answer ? `📸 Era *${spec.answer}*.` : '📸 A foto não chegou. O anfitrião pode mandar *pular*.';
    case 'cravadaRound':
      return cravadaRoundText(spec);
    case 'cravadaReveal':
      return cravadaRevealText(spec);
    case 'cravadaThemes':
      return cravadaThemesText();
    case 'votoAnuncio':
      return spec.phase === 'encerrada'
        ? `🏆 *${spec.name}*: votação encerrada. O resultado sai em breve.`
        : `🏆 *${spec.name}*: ${spec.phase === 'lembrete' ? `${spec.voters ?? 0} já votaram. ` : ''}${spec.categories} categorias${spec.deadline ? `, vote até ${spec.deadline}` : ''}.`;
    case 'votoCategoria':
      return [`🏆 *${spec.name}* (categoria ${spec.index} de ${spec.total})`, ...spec.rows.map((r, i) => `${i + 1}. ${r.name} — ${r.votes} voto${r.votes === 1 ? '' : 's'} (${r.pct}%)`)].join('\n');
    case 'votoResumo':
      return [`🏆 *${spec.edition}*: os vencedores`, ...spec.winners.map((w) => `• ${w.category}: *${w.name}*${w.tie ? ' (empate)' : ''}`)].join('\n');
    case 'duplasBoard': {
      const st = spec.state;
      const scores = teamScores(st);
      return st.teams
        .map((jids, t) => `*Dupla ${t + 1}*: ${jids.map((j) => firstName(st.players.find((p) => p.jid === j)?.name ?? '?')).join(' e ')} · ${scores[t]} rodada${scores[t] === 1 ? '' : 's'}`)
        .concat(spec.phase === 'rodada' || spec.phase === 'resultado' ? st.clues.map((c) => `D${c.team + 1}: ${c.text ?? '(sem dica)'}${c.guess ? ` → ${c.guess}` : ''}`) : [])
        .join('\n');
    }
    case 'corpomole': {
      const s = spec.state;
      const name = (j: string) => `${s.shirts[j]} ${cmName(s, j)}`;
      return [
        `*Corpo Mole* · Nós ${s.goals[0]} x ${s.goals[1]} ${getRivalCm(s.rival).name}`,
        spec.note ?? '',
        ...s.plays.filter((p) => p.goal !== null).map((p) => {
          const soft = p.picked.filter((j) => p.choices[j] === 'amarela');
          const end = p.kind === 'ataque' ? (p.goal ? 'gol nosso' : 'perdemos') : p.goal ? 'gol deles' : 'salvamos';
          return `${p.minute}' ${p.name}: ${end} (${p.picked.map(name).join(', ')})${spec.view === 'replay' && soft.length ? ` 🧳 amarelou: ${soft.map(name).join(', ')}` : ''}`;
        }),
      ].filter(Boolean).join('\n');
    }
    case 'pranchetaBoard': {
      const st = spec.state;
      const r = Math.max(0, st.round);
      const name = (jid: string) => firstName(st.players.find((p) => p.jid === jid)?.name ?? '?');
      if (spec.phase === 'revelacao' && st.log[r]) {
        return st.players
          .map((p) => {
            const x = st.log[r][p.jid];
            const l = st.lineups[p.jid]?.[r];
            return `*${name(p.jid)}* ${l ? showLineup(l) : '?'}: ${x.w}V ${x.d}E ${x.l}D, gols ${x.gf}:${x.ga}, +${x.pts} (total ${st.table[p.jid]?.pts ?? 0})`;
          })
          .join('\n');
      }
      return pranchetaStandings(st)
        .map((x, i) => `${i + 1}º *${name(x.jid)}*: ${x.line.pts} pts (${x.line.w}V ${x.line.d}E ${x.line.l}D, saldo ${x.line.gf - x.line.ga})`)
        .join('\n');
    }
    case 'corridaBoard': {
      const st = spec.state;
      const r = Math.max(0, st.round);
      const cat = st.cats[r] ? corridaCat(st, r) : null;
      const log = spec.phase === 'revelacao' ? st.log[r] : undefined;
      return st.players
        .filter((p) => p.jid in st.cars)
        .map((p) => {
          const e = log?.[p.jid];
          const what = e && cat ? ` — ${e.rank}º, ${cat.show(e.value)}, ${e.auto ? 'parado' : CHOICE_LABEL[e.choice]} ${e.move > 0 ? `+${e.move}` : e.move}` : '';
          const at = (st.pos[p.jid] ?? 0) >= CORRIDA_FINISH ? 'chegada' : `casa ${st.pos[p.jid] ?? 0}`;
          return `*${firstName(p.name)}* (${st.cars[p.jid].name}): ${at}${what}`;
        })
        .join('\n');
    }
    case 'guerraBoard': {
      const st = spec.state;
      const r = Math.max(0, st.round);
      const mode = st.themes[r] ? guerraMode(st, r) : null;
      return st.players
        .map((p) => {
          const club = getTeam(st.clubs[p.jid])?.name ?? '';
          const pick = st.picks[p.jid]?.[r];
          const what = spec.phase === 'revelacao' && mode ? ` — ${pick?.name ?? 'Sem resposta'} (${guerraValue(mode, pick?.value ?? null)})` : '';
          return `*${firstName(p.name)}* (${club})${what} · ${p.score} rodada${p.score === 1 ? '' : 's'}`;
        })
        .join('\n');
    }
    case 'maletaBoard':
      return spec.state.cases
        .map((c, i) => `${i + 1}: ${c.status === 'closed' && spec.state.opened !== i ? '🧳' : `${c.name}${c.status === 'discarded' ? ' (recusada)' : ''}`}`)
        .join(' · ');
    case 'maletaTeams':
      return spec.state.players
        .map((p) => `*${firstName(p.name)}*${spec.final ? ` — ${p.score} pts` : ''}: ${(spec.state.teams[p.jid] ?? []).map((x) => x?.name ?? '—').join(', ')}`)
        .join('\n');
    case 'trailBoard':
      return [`*${spec.name}*`, spec.path.map((c, i) => (spec.hitStep === i + 1 ? `*${c}*` : c)).join(' → ')].join('\n');
    case 'textBoard':
      return [`*${spec.title}*`, ...spec.rows.map((r) => [`*${r.head}*`, ...r.lines].join('\n'))].join('\n\n');
    case 'eleicao':
      return eleicaoText(spec);
    case 'sexta':
      return [`🤖 *Sexta-Feira:* ${spec.text}`, ...(spec.rows ?? []).map((r) => [`*${r.head}*`, ...r.lines].join('\n'))].join('\n\n');
    case 'sextaPoses':
      return `Poses da Sexta-Feira: ${SEXTA_POSES_HELP}.`;
    case 'piorRound': {
      const st = spec.state;
      return [`🗑️ *Pior ${getPiorClub(st.clubId)?.name ?? ''} do século · ${PIOR_SLOTS[st.round]?.label ?? ''}*`, ...st.offer.map((i, k) => `${k + 1}. ${st.pool[i].name}${st.pool[i].years ? ` (${st.pool[i].years})` : ''}${st.pool[i].note ? `: ${st.pool[i].note}` : ''}`)].join('\n');
    }
    case 'piorFinal':
      return [`🗑️ *O pior ${getPiorClub(spec.state.clubId)?.name ?? ''} do século XXI*`, ...piorLineup(spec.state)].join('\n');
    case 'bingoCard': {
      const rows = [0, 1, 2, 3].map((r) => spec.cells.slice(r * 4, r * 4 + 4).map((c) => `${c.mark ? '✅' : '⬜'} ${c.sub.split(' · ')[0]} ${c.name}${c.mark ? ` (${c.mark})` : ''}`).join('\n'));
      return [`🎱 *${spec.title}*`, spec.subtitle, ...rows, spec.footer].join('\n\n');
    }
    case 'bingoBall':
      return [`🎱 *Pedra ${spec.number}/${spec.total}: ${spec.name}*`, spec.footer, spec.recent?.length ? `Já saíram: ${spec.recent.join(', ')}` : '', spec.leaders.map((l) => `${l.name} ${l.marks}/16${l.near ? ' (por uma!)' : ''}`).join(' · ')].filter(Boolean).join('\n');
    case 'raraBoard': {
      const st = spec.state;
      const label = (cell: number) => `${['A', 'B', 'C'][Math.floor(cell / 3)]}${(cell % 3) + 1}: ${criterionLabel(parseCriterion(st.rows[Math.floor(cell / 3)], 'club')).name} × ${criterionLabel(parseCriterion(st.cols[cell % 3], 'nation')).name}`;
      if (!spec.final) return `💎 *Grade Rara · rodada ${st.round + 1}/${st.totalRounds}*\n${label(st.order[st.round])}`;
      return ['💎 *A Grade do Grupo*', ...st.order.map((c) => `${label(c)} → ${st.owners[c] ? `*${st.owners[c]!.name}* (${st.owners[c]!.who})` : 'ninguém'}`)].join('\n');
    }
    case 'raraReveal':
      return [`💎 *${spec.cell}*`, ...spec.groups.map((g) => `${g.ok ? '✅' : '❌'} *${g.name}* ×${g.count} (${g.who.join(', ')})${g.tag ? ` · ${g.tag}` : ''}${g.ok ? ` · +${g.pts}` : ''}`), spec.missed ? `Ninguém lembrou de: *${spec.missed}*` : ''].filter(Boolean).join('\n');
    case 'sextaExplica':
      return [`🤖 *Sexta explica: ${spec.explain.title}*`, spec.explain.text, ...spec.explain.steps.map((st, i) => `${i + 1}. *${st.head}*: ${st.line}`), ...spec.explain.tips.map((t) => `• *${t.head}*: ${t.line}`)].join('\n');
    default:
      return null;
  }
}
