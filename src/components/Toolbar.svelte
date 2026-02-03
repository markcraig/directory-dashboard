<script lang="ts">
  import { searchQuery, classFilter, dnScopeFilter, stats, sessionUser, log } from '@/lib/stores';
  import type { DirectoryEntry } from '@/lib/types';
  import { get } from 'svelte/store';

  export let entries: DirectoryEntry[] = [];

  let uploadInput: HTMLInputElement | null = null;

  const scopes = [
    { id: 'all', label: 'Entire tree' },
    { id: 'dc=com/dc=example/ou=People', label: 'People' },
    { id: 'dc=com/dc=example/ou=Groups', label: 'Groups' }
  ];

  const classOptions = ['all', 'person', 'groupOfUniqueNames', 'organizationalUnit', 'inetOrgPerson'];

  function onUploadClick() {
    uploadInput?.click();
  }

  function handleFileChange(e: Event) {
    const file = (e.currentTarget as HTMLInputElement).files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const result = Array.isArray(parsed) ? parsed : parsed.result;
        if (!Array.isArray(result)) {
          alert('Expected either an array or an object with a "result" array.');
          return;
        }
        const mapped: DirectoryEntry[] = result.map((entry: any) => entry as DirectoryEntry);
        const { setEntries } = requireStores();
        setEntries(mapped);
        log(`loaded ${mapped.length} entries from ${file.name}`);
      } catch (err) {
        console.error(err);
        alert('Failed to parse JSON file.');
      }
    };
    reader.readAsText(file);
  }

  function requireStores() {
    // Lazy import to avoid cycles when bundling
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require('@/lib/stores') as typeof import('@/lib/stores');
    return { setEntries: mod.setEntries };
  }

  function handleExport() {
    const payload = JSON.stringify({ result: entries }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'example-com-export.json';
    a.click();
    URL.revokeObjectURL(url);
    log(`exported ${entries.length} entries to JSON`);
  }

  function handleSignOut() {
    sessionUser.set(null);
    localStorage.removeItem('directory-dashboard:user');
    log('signed out');
  }

  $: s = $stats;
  $: user = $sessionUser;
</script>

<div class="app-shell">
  <header class="surface surface--toolbar">
    <div class="toolbar-row">
      <div class="app-title">
        <div class="app-logo">
          <span>D</span>
        </div>
        <div class="app-heading">
          <h1>Directory Studio</h1>
          <span>example.com explorer & editor</span>
        </div>
      </div>

      <div class="chips-row">
        <div class="badge badge--accent">
          <span>↳</span>
          <span>{s.total} entries</span>
        </div>
        <div class="badge">
          <span>👥 {s.people} people</span>
        </div>
        <div class="badge">
          <span>🧩 {s.groups} groups</span>
        </div>
      </div>
    </div>

    <div class="toolbar-row">
      <div class="search-input" style="flex: 1 1 auto">
        <span class="button-icon">🔍</span>
        <input
          placeholder="Search by DN, cn, uid, or email…"
          bind:value={$searchQuery}
        />
      </div>

      <div class="toolbar-separator" />

      <div class="chips-row">
        <select bind:value={$classFilter} class="pill">
          {#each classOptions as opt}
            <option value={opt}>
              {opt === 'all' ? 'Any objectClass' : opt}
            </option>
          {/each}
        </select>

        <select bind:value={$dnScopeFilter} class="pill">
          {#each scopes as scope}
            <option value={scope.id}>{scope.label}</option>
          {/each}
        </select>

        <button type="button" class="button button--ghost" on:click={onUploadClick}>
          <span class="button-icon">📂</span>
          <span>Load JSON</span>
        </button>

        <button
          type="button"
          class="button button--ghost"
          on:click={handleExport}
          disabled={!entries.length}
        >
          <span class="button-icon">⬇️</span>
          <span>Export</span>
        </button>

        {#if user}
          <button type="button" class="button" on:click={handleSignOut}>
            <span class="button-icon">🚪</span>
            <span>Sign out ({user.username})</span>
          </button>
        {/if}
      </div>
    </div>

    <input
      bind:this={uploadInput}
      type="file"
      accept="application/json"
      on:change={handleFileChange}
      style="display: none"
    />
  </header>

  <slot />
</div>

