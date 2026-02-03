<script lang="ts">
  import { filteredEntries, directoryState } from '@/lib/stores';
  import type { DirectoryEntry } from '@/lib/types';

  export let entries: DirectoryEntry[] = [];

  function select(id: string) {
    directoryState.update((state) => ({ ...state, selectedId: id }));
  }

  function summarizeDn(id: string): string {
    const parts = id.split('/');
    return parts[parts.length - 1] || id;
  }

  function primaryLabel(entry: DirectoryEntry): string {
    const cn = entry['cn'];
    const uid = entry['uid'];
    const mail = entry['mail'];

    const val = Array.isArray(cn)
      ? cn[0]
      : typeof cn === 'string'
        ? cn
        : Array.isArray(uid)
          ? uid[0]
          : typeof uid === 'string'
            ? uid
            : Array.isArray(mail)
              ? mail[0]
              : typeof mail === 'string'
                ? mail
                : null;

    return val ?? summarizeDn(entry._id);
  }

  function classTag(entry: DirectoryEntry): string {
    if (!Array.isArray(entry.objectClass) || !entry.objectClass.length) return '—';
    const oc = entry.objectClass.map((c) => c.toLowerCase());
    if (oc.includes('person') || oc.includes('inetorgperson')) return 'person';
    if (oc.some((c) => c.includes('group'))) return 'group';
    if (oc.includes('organizationalunit') || oc.includes('organizationalUnit'.toLowerCase()))
      return 'ou';
    return entry.objectClass[0];
  }

  $: visible = $filteredEntries;
  $: state = $directoryState;
</script>

<div class="column surface surface--main" style="padding: 10px">
  <div class="column">
    <div class="column-header">
      <div>
        <div class="column-header-title">Entries</div>
        <div class="column-header-subtitle">
          Showing {visible.length} of {entries.length} entries
        </div>
      </div>
    </div>

    <div class="column-body scroll-y">
      <table class="entries-table">
        <thead>
          <tr>
            <th style="width: 30%">Name</th>
            <th style="width: 30%">DN tail</th>
            <th style="width: 20%">objectClass</th>
            <th style="width: 20%">Attributes</th>
          </tr>
        </thead>
        <tbody>
          {#if !visible.length}
            <tr>
              <td colspan="4">
                <span class="muted">No entries match the current filters.</span>
              </td>
            </tr>
          {:else}
            {#each visible as entry (entry._id)}
              <tr
                class:is-selected={entry._id === state.selectedId}
                on:click={() => select(entry._id)}
              >
                <td>
                  <div>{primaryLabel(entry)}</div>
                  <div class="field-helper">
                    <code style="font-size: 10px; opacity: 0.8">{entry._id}</code>
                  </div>
                </td>
                <td>{summarizeDn(entry._id)}</td>
                <td>
                  <span class="tag-pill tag-pill--type">{classTag(entry)}</span>
                </td>
                <td>
                  <span class="tag-pill tag-pill--class">
                    {Array.isArray(entry.objectClass) ? entry.objectClass.length : 0} classes
                  </span>
                </td>
              </tr>
            {/each}
          {/if}
        </tbody>
      </table>
    </div>
  </div>
</div>

