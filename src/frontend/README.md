# Frontend: UI Kit panel

Owner: Teammate B. This folder holds the panel inside Jira (`src/frontend/`) and its local fixtures.

## Files

- `index.jsx` — panel entry. Calls the tool resolvers, handles every state and both actions.
- `components/` — `HeaderBar`, `InsightCard`, `ItemList`, `ActionBar`, `StateViews`.
- `fixtures/` — local answers in the `shared.md` §5 return shape.
- `utils/client.js` — calls a tool by its tool key. Uses local fixtures while `USE_LOCAL_FIXTURES` is `true`.
- `utils/formatters.js` — age text, staleness, risk levels, truncation.

## Switch to the real backend

Set `USE_LOCAL_FIXTURES = false` in `utils/client.js`. The panel then calls
`invoke(toolKey, input)` with the same keys (`get-context`, `get-item-insight`,
`get-project-summary`, `refresh-insight`, `apply-change`).

The `apply-change` payload is `{ issueKey }` for now. Add the write-action fields when
`shared.md` defines them.

## See every state locally

Add `?state=<name>` to the panel URL while `USE_LOCAL_FIXTURES` is `true`:

- `warm` — normal cached answer
- `cold` — empty cache / first run
- `error` — `get-item-insight` returns `ok: false`
- `summary-error` — `get-project-summary` returns `ok: false` while the item insight loads
- `partial` — `partial: true`
- `stale` — `asOf` older than 24 hours
- `long` — 24 items and long text (panel caps at 20 and truncates)
- `thrown` — `invoke` throws a network error

## Browser preview without Forge

`preview/` is a small local harness. It stubs the UI Kit components the panel uses and renders the real panel with the fixtures. It is not part of the Forge app.

```bash
npm install --prefix /tmp/preview-deps react@18 react-dom@18 --no-audit --no-fund
mkdir -p /tmp/frontend-preview
cp src/frontend/preview/index.html /tmp/frontend-preview/index.html
NODE_PATH=/tmp/preview-deps/node_modules npx --yes esbuild@0.24.0 src/frontend/preview/main.jsx \
  --bundle --format=iife --jsx=transform --loader:.js=jsx --loader:.json=json \
  --alias:@forge/react=./src/frontend/preview/forge-react-stub.jsx \
  --alias:@forge/bridge=./src/frontend/preview/bridge-stub.js \
  --outfile=/tmp/frontend-preview/app.js
node src/frontend/preview/serve.js /tmp/frontend-preview 3000
```

Open `http://localhost:3000`. Use the state picker at the top (or `?state=long` and so on).
