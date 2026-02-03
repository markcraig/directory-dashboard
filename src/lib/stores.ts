import { writable, derived } from 'svelte/store';
import type { DirectoryEntry, DirectoryState, SessionUser } from './types';

export const directoryState = writable<DirectoryState>({
  entries: [],
  filtered: [],
  selectedId: undefined
});

export const searchQuery = writable('');
export const classFilter = writable<string | 'all'>('all');
export const dnScopeFilter = writable<string | 'all'>('all');

export const sessionUser = writable<SessionUser | null>(null);

export const stats = derived(directoryState, ($state) => {
  const total = $state.entries.length;
  const groups = $state.entries.filter((e) =>
    Array.isArray(e.objectClass) ? e.objectClass.some((c) => c.toLowerCase().includes('group')) : false
  ).length;
  const people = $state.entries.filter((e) =>
    Array.isArray(e.objectClass) ? e.objectClass.some((c) => c.toLowerCase().includes('person')) : false
  ).length;

  return {
    total,
    groups,
    people
  };
});

export const selectedEntry = derived(directoryState, ($state) => {
  if (!$state.selectedId) return null;
  return $state.entries.find((e) => e._id === $state.selectedId) ?? null;
});

export const filteredEntries = derived(
  [directoryState, searchQuery, classFilter, dnScopeFilter],
  ([$state, $query, $classFilter, $dnScope]) => {
    let items = $state.entries;

    if ($classFilter !== 'all') {
      items = items.filter((e) =>
        Array.isArray(e.objectClass)
          ? e.objectClass.map((c) => c.toLowerCase()).includes($classFilter.toLowerCase())
          : false
      );
    }

    if ($dnScope !== 'all') {
      items = items.filter((e) => e._id.toLowerCase().startsWith($dnScope.toLowerCase()));
    }

    if ($query.trim()) {
      const q = $query.toLowerCase();
      items = items.filter((e) => {
        if (e._id.toLowerCase().includes(q)) return true;
        if (Array.isArray(e.objectClass) && e.objectClass.some((c) => c.toLowerCase().includes(q))) {
          return true;
        }
        const cn = e['cn'];
        const desc = e['description'];
        const uid = e['uid'];
        const mail = e['mail'];

        const textValues: string[] = [];

        const add = (val: unknown) => {
          if (!val) return;
          if (Array.isArray(val)) {
            (val as unknown[]).forEach(add);
          } else if (typeof val === 'string') {
            textValues.push(val.toLowerCase());
          }
        };

        add(cn);
        add(desc);
        add(uid);
        add(mail);

        return textValues.some((v) => v.includes(q));
      });
    }

    return items.slice(0, 1000);
  }
);

export const auditLog = writable<
  {
    ts: string;
    message: string;
  }[]
>([]);

export function log(message: string) {
  const ts = new Date().toLocaleTimeString();
  auditLog.update((items) => [{ ts, message }, ...items].slice(0, 120));
}

export function setEntries(entries: DirectoryEntry[]) {
  directoryState.update((state) => ({
    ...state,
    entries,
    filtered: entries,
    selectedId: entries[0]?._id
  }));
}

export function updateEntry(updated: DirectoryEntry) {
  directoryState.update((state) => {
    const entries = state.entries.map((e) => (e._id === updated._id ? updated : e));
    return {
      ...state,
      entries,
      filtered: entries,
      selectedId: updated._id
    };
  });
}

export function bulkReplace(entries: DirectoryEntry[]) {
  directoryState.set({
    entries,
    filtered: entries,
    selectedId: entries[0]?._id
  });
}

