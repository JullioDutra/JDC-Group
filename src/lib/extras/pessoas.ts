import { sameMember } from '../game/blocks';
import type { IncomingMessage } from '../game/types';
import type { Store } from '../store/types';
import { readState, updateState } from './estado';
import { featureGroups, type FeatureId } from './recursos';

/**
 * Quem é quem: no grupo a pessoa pode aparecer com um id (@lid) e no privado
 * com outro (o número). Guardamos os ids que já vieram juntos, para o que ela
 * faz no privado valer no grupo certo.
 */
export interface Person {
  /** Id usado no grupo (o mesmo do ranking). */
  id: string;
  ids: string[];
  name: string;
  groups: string[];
}

interface People {
  people: Person[];
}

const KEY = 'extras-pessoas';

export const idsOf = (msg: Pick<IncomingMessage, 'senderJid' | 'senderAliases'>): string[] => [msg.senderJid, ...(msg.senderAliases ?? [])];

const isMe = (p: Person, ids: string[]) => p.ids.some((id) => sameMember(ids, id));

export async function findPerson(store: Store, ids: string[]): Promise<Person | null> {
  return (await readState<People>(store, KEY))?.people.find((p) => isMe(p, ids)) ?? null;
}

/** Guarda (ou atualiza) quem falou no grupo. Só grava quando há algo novo. */
export async function rememberPerson(store: Store, groupJid: string, ids: string[], name: string): Promise<Person> {
  const known = await findPerson(store, ids);
  if (known && known.groups.includes(groupJid) && known.name === name && ids.every((id) => known.ids.includes(id))) return known;
  return updateState<People, Person>(store, KEY, () => ({ people: [] }), (s) => {
    let p = s.people.find((x) => isMe(x, ids));
    if (!p) {
      p = { id: ids[0], ids: [], name, groups: [] };
      s.people.push(p);
    }
    p.ids = [...new Set([...p.ids, ...ids])];
    if (name) p.name = name;
    if (!p.groups.includes(groupJid)) p.groups.push(groupJid);
    return p;
  });
}

export interface Member {
  id: string;
  name: string;
  group: { jid: string; name: string };
}

/**
 * Privado: em quais grupos com a novidade ligada esta pessoa está? Vale quem
 * já falou com o bot no grupo ou está no ranking dele.
 */
export async function memberships(store: Store, ids: string[], feature: FeatureId, senderName: string): Promise<Member[]> {
  const groups = Object.entries(await featureGroups(store)).filter(([, g]) => g.on.includes(feature));
  if (!groups.length) return [];
  const person = await findPerson(store, ids);
  const out: Member[] = [];
  for (const [jid, g] of groups) {
    if (person?.groups.includes(jid)) {
      out.push({ id: person.id, name: person.name || senderName, group: { jid, name: g.name } });
      continue;
    }
    const all = [...ids, ...(person?.ids ?? [])];
    const row = (await store.getRanking(jid, 1000).catch(() => [])).find((r) => sameMember(all, r.jid));
    if (row) out.push({ id: row.jid, name: row.name, group: { jid, name: g.name } });
  }
  return out;
}
