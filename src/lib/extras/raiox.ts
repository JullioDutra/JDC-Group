import type { Outgoing } from '../game/types';
import type { Store, UsageWeek } from '../store/types';
import { text } from './contexto';
import { DAY, dayKey, ddmm, weekStart } from './tempo';

/** Raio-x (plano 64.2): o uso do bot por semana, só para o admin, no privado. Nenhum nome de pessoa. */
export const RAIOX_COMMAND = /^(raio ?x|raio x do grupo|raio x dos grupos)$/;

/** Leitura em uma frase, comparando a última semana cheia com a melhor. */
export function reading(weeks: UsageWeek[], currentWeek: string): string {
  const full = weeks.filter((w) => w.week < currentWeek);
  if (full.length < 2) return 'Ainda falta semana cheia para comparar.';
  const last = full.at(-1)!;
  const best = full.reduce((a, w) => (w.people > a.people ? w : a));
  const total = last.finished + last.cancelled;
  if (total >= 5 && last.cancelled / total > 0.35) return 'Muita sala abre e não enche: o problema é horário. A *Noite do Jogo* ajuda aqui.';
  if (best.people && last.people <= best.people * 0.6 && last.finished >= best.finished * 0.6) return 'Ficou a turma fiel: joga bastante, mas com pouca gente. Falta motivo para quem saiu.';
  if (best.finished && last.finished <= best.finished * 0.6 && last.people <= best.people * 0.6) return 'Caiu tudo junto: sinal de cansaço de novidade. Menos lançamento, mais hora marcada.';
  return 'Está perto da melhor semana. Agora é manter.';
}

export async function raioX(store: Store, nowMs: number): Promise<Outgoing[]> {
  const today = dayKey(nowMs);
  const rows = await store.usageByWeek(new Date(nowMs - 56 * DAY).toISOString());
  if (!rows.length) return [text('🩻 *Raio-x*: nenhuma partida nas últimas 8 semanas.')];
  const groups = [...new Set(rows.map((r) => r.group))];
  const blocks = groups.map((g) => {
    const weeks = rows.filter((r) => r.group === g);
    const lines = weeks.map((w) => `${ddmm(w.week)}${w.week === weekStart(today) ? ' (em curso)' : ''}: ${w.finished} partidas · ${w.people} pessoas · ${w.days}/7 dias · ${w.cancelled} canceladas`);
    return [`*${g}*`, ...lines, `➡️ ${reading(weeks, weekStart(today))}`].join('\n');
  });
  return [text(['🩻 *Raio-x das últimas 8 semanas* (a data é a segunda-feira)', ...blocks].join('\n\n'))];
}
