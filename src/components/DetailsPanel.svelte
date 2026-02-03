<script lang="ts">
  import { selectedEntry, sessionUser, updateEntry, log } from '@/lib/stores';
  import type { DirectoryEntry } from '@/lib/types';

  let showRawJson = false;
  let jsonText = '';
  let jsonError = '';

  $: entry = $selectedEntry;
  $: user = $sessionUser;

  $: if (entry && showRawJson) {
    jsonText = JSON.stringify(entry, null, 2);
    jsonError = '';
  }

  const isAdmin = () => user?.role === 'admin';

  function handleApplyJson() {
    if (!entry || !isAdmin()) return;
    try {
      const parsed = JSON.parse(jsonText) as DirectoryEntry;
      if (!parsed._id) {
        jsonError = 'Entry must include an "_id"';
        return;
      }
      updateEntry(parsed);
      log(`updated ${parsed._id} via JSON editor`);
      jsonError = '';
    } catch (err) {
      console.error(err);
      jsonError = 'Invalid JSON';
    }
  }

  function friendlyList(val: unknown): string {
    if (Array.isArray(val)) {
      return val.join(', ');
    }
    return typeof val === 'string' ? val : JSON.stringify(val);
  }
</script>

<div class="column">
  <div class="column-header">
    <div>
      <div class="column-header-title">Inspector</div>
      <div class="column-header-subtitle">
        {#if entry}
          Inspect and tweak the selected entry
        {:else}
          Select an entry from the left
        {/if}
      </div>
    </div>
  </div>

  <div class="column-body">
    {#if !entry}
      <span class="muted">Nothing selected yet.</span>
    {:else}
      <div class="detail-panel">
        <div class="section-title-row">
          <div>
            <div class="section-title">Distinguished Name</div>
            <div class="detail-value">
              <code>{entry._id}</code>
            </div>
          </div>
          <div class="compact-badge-row">
            {#if entry._rev}
              <span class="badge">
                rev
                <code>{entry._rev}</code>
              </span>
            {/if}
            <span class="badge badge--accent">
              {Array.isArray(entry.objectClass) ? entry.objectClass.length : 0} classes
            </span>
          </div>
        </div>

        <div class="detail-grid">
          <div class="detail-field">
            <div class="detail-label">Primary name (cn)</div>
            <div class="detail-value">
              {#if entry.cn}
                {friendlyList(entry.cn)}
              {:else}
                <span class="muted">—</span>
              {/if}
            </div>
          </div>

          <div class="detail-field">
            <div class="detail-label">UID</div>
            <div class="detail-value">
              {#if entry.uid}
                {friendlyList(entry.uid)}
              {:else}
                <span class="muted">—</span>
              {/if}
            </div>
          </div>

          <div class="detail-field">
            <div class="detail-label">Mail</div>
            <div class="detail-value">
              {#if entry.mail}
                {friendlyList(entry.mail)}
              {:else}
                <span class="muted">—</span>
              {/if}
            </div>
          </div>

          <div class="detail-field">
            <div class="detail-label">objectClass</div>
            <div class="detail-multivalue">
              {#if Array.isArray(entry.objectClass)}
                {#each entry.objectClass as c}
                  <span class="tag-pill tag-pill--class">{c}</span>
                {/each}
              {:else}
                <span class="muted">—</span>
              {/if}
            </div>
          </div>
        </div>

        <div class="detail-field">
          <div class="detail-label">Description</div>
          <div class="detail-value">
            {#if entry.description}
              {friendlyList(entry.description)}
            {:else}
              <span class="muted">—</span>
            {/if}
          </div>
        </div>

        <div class="section-title-row" style="margin-top: 8px">
          <div class="section-title">Raw JSON</div>
          <div class="pill-toggle-row">
            <button
              type="button"
              class="pill-toggle {showRawJson ? 'is-active' : ''}"
              on:click={() => (showRawJson = !showRawJson)}
            >
              <span class="button-icon">{'{}'} </span>
              <span>{showRawJson ? 'Hide' : 'Show'} JSON</span>
            </button>
          </div>
        </div>

        {#if showRawJson}
          {#if isAdmin()}
            <textarea
              class="json-editor"
              bind:value={jsonText}
              spellcheck="false"
            />
            {#if jsonError}
              <div class="field-error">{jsonError}</div>
            {:else}
              <div class="field-helper">
                Editing live JSON. Press
                <span class="label-strong">Apply changes</span>
                to update this entry.
              </div>
            {/if}
            <div style="display: flex; gap: 8px; justify-content: flex-end; margin-top: 4px">
              <button type="button" class="button button--primary" on:click={handleApplyJson}>
                <span class="button-icon">💾</span>
                <span>Apply changes</span>
              </button>
            </div>
          {:else}
            <pre class="detail-json">{JSON.stringify(entry, null, 2)}</pre>
            <div class="field-helper">
              You are signed in as a viewer. Switch to admin to edit entries inline.
            </div>
          {/if}
        {/if}
      </div>
    {/if}
  </div>
</div>

