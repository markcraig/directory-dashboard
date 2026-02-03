<script lang="ts">
  import AuthGate from './components/AuthGate.svelte';
  import Toolbar from './components/Toolbar.svelte';
  import EntriesTable from './components/EntriesTable.svelte';
  import DetailsPanel from './components/DetailsPanel.svelte';
  import DiagnosticsPanel from './components/DiagnosticsPanel.svelte';
  import { directoryState, setEntries, log } from './lib/stores';
  import type { DirectoryEntry } from './lib/types';

  async function tryLoadDefaultJson() {
    try {
      const res = await fetch('/example-com.json');
      if (!res.ok) {
        console.info('No example-com.json found in public root; waiting for manual upload.');
        return;
      }

      const data = await res.json();
      const result: DirectoryEntry[] = Array.isArray(data) ? data : data.result;
      if (!Array.isArray(result)) {
        console.warn('example-com.json did not contain a top-level array or result[]');
        return;
      }
      setEntries(result);
      log(`auto-loaded ${result.length} entries from /example-com.json`);
    } catch (err) {
      console.error('Failed to auto-load example-com.json', err);
    }
  }

  if (typeof window !== 'undefined') {
    tryLoadDefaultJson();
  }

  $: state = $directoryState;
</script>

<AuthGate>
  <Toolbar {entries}={state.entries}>
    <main class="surface surface--main">
      <EntriesTable entries={state.entries} />
      <div class="column" style="gap: 10px">
        <DetailsPanel />
        <DiagnosticsPanel />
      </div>
    </main>
  </Toolbar>
</AuthGate>

