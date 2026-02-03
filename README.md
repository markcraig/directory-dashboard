## Directory Studio (example.com)

Single-page app built with **Vite + Svelte** that lets a directory engineer explore, search, validate, and edit entries from `example-com.json`.

### Running locally

1. `cd directory-dashboard`
2. Install dependencies with your preferred package manager, for example:

   ```bash
   pnpm install
   pnpm dev
   ```

   (Or `npm install && npm run dev`, `yarn install && yarn dev`.)

3. Open the printed `localhost` URL in a browser.

### Loading data

- Place the real `example-com.json` next to `index.html` (Vite public root) so it is served as `/example-com.json`.
- On load the app will try to auto-load `/example-com.json`.
- You can also **drag-and-drop / browse** a JSON file using **Load JSON**:
  - Accepts either a raw array or an object with a top-level `result` array.

### Features

- **Authentication**
  - Simple in-browser session auth, with demo accounts:
    - `admin` / `admin` – can edit, import/export JSON, and apply JSON patches.
    - `viewer` / `viewer` – read-only access to the directory.
  - Session is remembered in `localStorage` until you sign out.

- **Search & filter**
  - Full-text search over DN, `cn`, `uid`, and `mail`.
  - Quick filters by `objectClass` and common subtree scopes (People, Groups, whole tree).

- **Entry explorer**
  - Compact table showing:
    - Primary label (derived from `cn` / `uid` / `mail` / DN tail).
    - DN tail.
    - Key `objectClass` tag and class count.
  - Click a row to inspect full details.

- **Inspector & JSON editor**
  - Human-friendly view of common attributes (`cn`, `uid`, `mail`, `description`, `objectClass`).
  - Toggleable **raw JSON editor**:
    - For admins only: edit JSON and apply changes live to the selected entry.
    - Viewer role can still see JSON but cannot edit.

- **Diagnostics & audit**
  - Lightweight validation:
    - Detects duplicate `_id` (DN) values.
    - Flags entries missing `cn`.
  - Session-scoped audit log for:
    - Sign-in / sign-out events.
    - JSON imports and exports.
    - Per-entry JSON edits.

### What a directory developer can do with it

- Quickly **slice and dice** an exported directory tree from `example-com.json`.
- Identify obvious schema/consistency problems before pushing data back to a real directory.
- Experiment with entry edits using the JSON editor, then **export** back to JSON for use in tooling or tests.

