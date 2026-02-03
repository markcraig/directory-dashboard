<script lang="ts">
  import { directoryState, auditLog } from '@/lib/stores';
  import type { DirectoryState } from '@/lib/types';

  // Provide a safe initial value so `collectIssues` never sees `undefined`
  let state: DirectoryState = {
    entries: [],
    filtered: [],
    selectedId: undefined
  };

  $: state = $directoryState;

  function collectIssues() {
    const issues: { level: 'warning' | 'error'; message: string }[] = [];
    const seenIds = new Set<string>();
    const duplicates: string[] = [];

    for (const e of state.entries) {
      if (seenIds.has(e._id)) {
        duplicates.push(e._id);
      }
      seenIds.add(e._id);
    }

    if (duplicates.length) {
      issues.push({
        level: 'error',
        message: `Found ${duplicates.length} duplicate DNs.`
      });
    }

    const missingCn = state.entries.filter((e) => !e['cn']).length;
    if (missingCn) {
      issues.push({
        level: 'warning',
        message: `${missingCn} entries without a cn attribute.`
      });
    }

    return issues;
  }

  $: issues = collectIssues();
</script>

<div class="column">
  <div class="column-header">
    <div>
      <div class="column-header-title">Diagnostics</div>
      <div class="column-header-subtitle">
        Lightweight sanity checks & change log
      </div>
    </div>
  </div>

  <div class="column-body">
    <div class="detail-panel">
      <div class="section-title-row">
        <div class="section-title">Validation</div>
        <div class="section-meta">
          {issues.length ? `${issues.length} potential issues` : 'No obvious issues detected'}
        </div>
      </div>

      <div class="compact-badge-row" style="margin-bottom: 6px">
        {#if !state.entries.length}
          <span class="badge">Load a JSON file to run validation.</span>
        {:else if !issues.length}
          <span class="badge badge--accent">Looks healthy for {state.entries.length} entries.</span>
        {:else}
          {#each issues as issue}
            {#if issue.level === 'error'}
              <span class="chip-danger">{issue.message}</span>
            {:else}
              <span class="chip-warning">{issue.message}</span>
            {/if}
          {/each}
        {/if}
      </div>

      <div class="section-title-row" style="margin-top: 4px">
        <div class="section-title">Audit (this session)</div>
      </div>

      <div class="audit-log">
        {#if !$auditLog.length}
          <div class="muted">Actions in this session will appear here.</div>
        {:else}
          {#each $auditLog as item (item.ts + item.message)}
            <div class="audit-entry">
              <span><small>{item.ts}</small></span>
              <span>{item.message}</span>
            </div>
          {/each}
        {/if}
      </div>
    </div>
  </div>
</div>

