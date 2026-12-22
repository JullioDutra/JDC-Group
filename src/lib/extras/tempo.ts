/**
 * Horário de Brasília (UTC-3, sem horário de verão desde 2019) para tudo o
 * que tem dia e hora marcada no plano 65: dias como "AAAA-MM-DD".
 */
const OFFSET = -3 * 3600_000;
export const MINUTE = 60_000;
export const HOUR = 3600_000;
export const DAY = 24 * HOUR;

const pad = (n: number) => String(n).padStart(2, '0');

/** Dia de Brasília do instante: "2026-12-30". */
export const dayKey = (ms: number): string => new Date(ms + OFFSET).toISOString().slice(0, 10);

/** Instante (ms) de um dia e hora de Brasília. */
export function brMs(day: string, hour = 0, minute = 0): number {
  const [y, m, d] = day.split('-').map(Number);
  return Date.UTC(y, m - 1, d, hour, minute) - OFFSET;
}

export const addDays = (day: string, n: number): string => dayKey(brMs(day, 12) + n * DAY);

/** Dias de `a` até `b` (b depois de a = positivo). */
export const daysBetween = (a: string, b: string): number => Math.round((brMs(b, 12) - brMs(a, 12)) / DAY);

/** 0 = domingo, 1 = segunda ... 6 = sábado. */
export const weekday = (day: string): number => new Date(`${day}T12:00:00Z`).getUTCDay();

/** Segunda-feira da semana do dia (a semana vai de segunda a domingo). */
export const weekStart = (day: string): string => addDays(day, -((weekday(day) + 6) % 7));

/** "30/12" */
export const ddmm = (day: string): string => `${day.slice(8, 10)}/${day.slice(5, 7)}`;

/** "21:30" */
export const hhmm = (ms: number): string => {
  const d = new Date(ms + OFFSET);
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
};

/** Hora do dia (0 a 23) em Brasília. */
export const brHour = (ms: number): number => new Date(ms + OFFSET).getUTCHours();

export const WEEKDAYS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

/** "31/12", "31/12/2026" ou "2026-12-31" → dia. Sem ano: o próximo que ainda não passou. */
export function parseDay(raw: string, nowMs: number): string | null {
  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const br = raw.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2}|\d{4}))?$/);
  if (!iso && !br) return null;
  const today = dayKey(nowMs);
  const d = iso ? Number(iso[3]) : Number(br![1]);
  const m = iso ? Number(iso[2]) : Number(br![2]);
  let y = iso ? Number(iso[1]) : br![3] ? Number(br![3].length === 2 ? `20${br![3]}` : br![3]) : Number(today.slice(0, 4));
  if (m < 1 || m > 12 || d < 1 || d > new Date(Date.UTC(y, m, 0)).getUTCDate()) return null;
  let day = `${y}-${pad(m)}-${pad(d)}`;
  if (br && !br[3] && day < today) day = `${(y += 1)}-${pad(m)}-${pad(d)}`;
  return day;
}
