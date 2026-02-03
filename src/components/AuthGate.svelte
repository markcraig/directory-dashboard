<script lang="ts">
  import { sessionUser, log } from '@/lib/stores';
  import type { Role, SessionUser } from '@/lib/types';
  import { get } from 'svelte/store';

  let username = '';
  let password = '';
  let error = '';

  const DEMO_USERS: Record<string, { password: string; role: Role }> = {
    admin: { password: 'admin', role: 'admin' },
    viewer: { password: 'viewer', role: 'viewer' }
  };

  function handleLogin(e: Event) {
    e.preventDefault();
    error = '';

    const trimmedUser = username.trim();
    if (!trimmedUser || !password) {
      error = 'Enter username and password.';
      return;
    }

    const record = DEMO_USERS[trimmedUser];
    if (!record || record.password !== password) {
      error = 'Invalid credentials (try admin/admin or viewer/viewer).';
      return;
    }

    const user: SessionUser = { username: trimmedUser, role: record.role };
    sessionUser.set(user);
    localStorage.setItem('directory-dashboard:user', JSON.stringify(user));
    log(`signed in as ${user.username} (${user.role})`);
  }

  function restoreUser() {
    try {
      const raw = localStorage.getItem('directory-dashboard:user');
      if (!raw) return;
      const parsed = JSON.parse(raw) as SessionUser;
      if (parsed?.username && (parsed.role === 'admin' || parsed.role === 'viewer')) {
        sessionUser.set(parsed);
      }
    } catch {
      // ignore
    }
  }

  if (typeof window !== 'undefined') {
    restoreUser();
  }

  $: user = $sessionUser;
</script>

{#if !user}
  <div class="auth-card">
    <div class="auth-header">
      <div class="auth-title">
        <h2>Sign in to Directory Studio</h2>
        <span>Use demo accounts or plug this into your own auth later.</span>
      </div>
      <div class="auth-badge">Session-only demo auth</div>
    </div>

    <form class="auth-form" on:submit|preventDefault={handleLogin}>
      <div class="field">
        <label for="username">Username</label>
        <input
          id="username"
          bind:value={username}
          autocomplete="username"
          placeholder="admin or viewer"
          required
        />
      </div>

      <div class="field">
        <label for="password">Password</label>
        <input
          id="password"
          type="password"
          bind:value={password}
          autocomplete="current-password"
          placeholder="••••••"
          required
        />
        <div class="field-helper">Demo credentials: <code>admin/admin</code> or <code>viewer/viewer</code>.</div>
      </div>

      {#if error}
        <div class="field-error">{error}</div>
      {/if}

      <button type="submit" class="button button--primary" style="width: 100%; justify-content: center">
        <span class="button-icon">🔐</span>
        <span>Enter console</span>
      </button>
    </form>

    <div class="auth-footer">
      <div>
        <div>Admin can edit, import/export, and run bulk updates.</div>
        <div>Viewer has read-only access.</div>
      </div>
      <div>
        <div class="pill-role">
          <span>admin</span>
          <code>admin/admin</code>
        </div>
        <div class="pill-role" style="margin-top: 4px">
          <span>viewer</span>
          <code>viewer/viewer</code>
        </div>
      </div>
    </div>
  </div>
{:else}
  <slot />
{/if}

