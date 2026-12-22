import { handleMessage, handleTick, type EngineDeps } from '../src/lib/game/engine';
import type { Outgoing } from '../src/lib/game/types';
import { MemoryStore } from '../src/lib/store/memory';
import { asText } from './helpers';

/**
 * Um grupo de mentira com relógio: as mensagens passam pelo motor de verdade e
 * os agendamentos do bot tocam na hora certa quando o tempo anda.
 */
export class Mundo {
  store = new MemoryStore();
  now: number;
  jobs: Array<{ at: number; group: string; token: string }> = [];
  /** Tudo o que saiu no grupo, com a hora. */
  log: Array<{ at: number; out: Outgoing[] }> = [];
  deps: EngineDeps;
  private n = 0;
  private seed: number;

  constructor(
    start: string,
    public group = '1@g.us',
    extra: Partial<EngineDeps> = {},
    seed = 7,
  ) {
    this.now = Date.parse(start);
    this.seed = seed;
    this.deps = {
      store: this.store,
      lookup: async () => null,
      now: () => new Date(this.now),
      rng: () => ((this.seed = (this.seed * 9301 + 49297) % 233280) / 233280),
      canManageGroup: (j) => j.startsWith('chefe'),
      listGroups: async () => [{ jid: this.group, name: 'Resenha FC' }],
      botIds: async () => ['5599000000000@s.whatsapp.net'],
      ...extra,
    };
  }

  private keep(out: Outgoing[], group: string): Outgoing[] {
    for (const o of out) if (o.type === 'schedule') this.jobs.push({ at: this.now + o.delaySeconds * 1000, group: o.groupJid ?? group, token: o.token });
    this.log.push({ at: this.now, out });
    return out;
  }

  async raw(who: string, text: string, more: Record<string, unknown> = {}): Promise<Outgoing[]> {
    this.now += 1000;
    this.n += 1;
    const name = who[0].toLocaleUpperCase('pt-BR') + who.slice(1);
    return this.keep(await handleMessage({ id: `m${this.n}`, groupJid: this.group, groupName: 'Resenha FC', senderJid: `${who}@s.whatsapp.net`, senderName: name, text, ...more }, this.deps), this.group);
  }

  async say(who: string, text: string, more: Record<string, unknown> = {}): Promise<string> {
    return asText(await this.raw(who, text, more));
  }

  /** Mensagem no privado do bot. */
  async dm(who: string, text: string): Promise<string> {
    return this.say(who, text, { private: true, groupJid: `${who}@s.whatsapp.net`, groupName: undefined });
  }

  /** Anda até a hora pedida, tocando cada agendamento na ordem. */
  async until(iso: string): Promise<string> {
    const end = Date.parse(iso);
    const said: string[] = [];
    for (let guard = 0; guard < 5000; guard++) {
      this.jobs.sort((a, b) => a.at - b.at);
      const next = this.jobs[0];
      if (!next || next.at > end) break;
      this.jobs.shift();
      this.now = Math.max(this.now, next.at);
      // Produção: o tick não sabe quem é admin.
      const { canManageGroup: _c, listGroups: _l, botIds: _b, ...tickDeps } = this.deps;
      const out = this.keep(await handleTick(next.group, next.token, tickDeps as EngineDeps), next.group);
      if (out.some((o) => o.type !== 'schedule')) said.push(asText(out.filter((o) => o.type !== 'schedule')));
    }
    this.now = Math.max(this.now, end);
    return said.join('\n---\n');
  }

  /** Resultado direto no ranking (para ter gente no ranking sem jogar). */
  async win(winner: string, loser: string, times = 1): Promise<void> {
    for (let i = 0; i < times; i++) {
      const p = (w: string) => ({ jid: `${w}@s.whatsapp.net`, name: w[0].toLocaleUpperCase('pt-BR') + w.slice(1) });
      await this.store.recordResult(this.group, [p(winner), p(loser)], 0);
    }
  }

  async active(): Promise<this> {
    await this.store.setGroupActive(this.group, 'Resenha FC', true);
    return this;
  }
}
