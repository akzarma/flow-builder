# Visual Flow Builder

A single-page application for visually constructing node-based flows and exporting them as JSON. Built as a frontend assignment for Bolna.

**Live demo:** _(deployment URL will be added after deploy)_

---

## Features

- **Canvas** — Drag-and-drop nodes on an infinite canvas with pan/zoom. Powered by React Flow.
- **Custom nodes** — Cards with name, description preview, start badge, and visual error/disconnected states.
- **Edge connections** — Draw edges between nodes by dragging from handles, or add them via the sidebar. Each edge can have a condition label.
- **Node sidebar** — Click a node to edit its ID (with uniqueness check), description, prompt, start-node toggle, and outgoing edges.
- **Live JSON preview** — Real-time export schema displayed with syntax highlighting (CodeMirror).
- **Validation** — Inline field errors, a collapsible error/warning banner, and visual indicators on nodes. Rules: unique IDs, required descriptions, start node must exist, valid edge targets, disconnected node detection (BFS).
- **Import/Export** — Paste or upload JSON to reconstruct a flow. Export as `.json` file or copy to clipboard.
- **Keyboard shortcuts** — `Delete`/`Backspace` to remove selected elements, `Ctrl+S`/`Cmd+S` to download JSON.

## Tech Stack

| Category | Choice |
|----------|--------|
| Framework | React 19 + TypeScript |
| Build tool | Vite 6 |
| Graph library | `@xyflow/react` v12 (React Flow) |
| State management | Zustand |
| Styling | Tailwind CSS v4 |
| JSON viewer | `@uiw/react-codemirror` + `@codemirror/lang-json` |
| Icons | Lucide React |
| IDs | nanoid |

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── types/flow.ts              # TypeScript interfaces for nodes, edges, export schema
├── store/
│   ├── flow-store.ts          # Primary Zustand store (nodes, edges, all mutations)
│   └── validation-store.ts    # Validation errors (separate to avoid circular updates)
├── lib/
│   ├── cn.ts                  # clsx + tailwind-merge utility
│   ├── id-generator.ts        # nanoid wrappers
│   ├── graph-utils.ts         # BFS for disconnected node detection
│   ├── validation-rules.ts    # Pure validation functions
│   ├── export-utils.ts        # Store state → export JSON schema
│   └── import-utils.ts        # JSON → React Flow nodes/edges
├── hooks/
│   ├── use-flow-export.ts     # Derives export JSON from store
│   ├── use-validation.ts      # Runs rules on 300ms debounce
│   └── use-keyboard-shortcuts.ts
├── components/
│   ├── canvas/
│   │   ├── FlowCanvas.tsx     # React Flow wrapper with background, controls, minimap
│   │   ├── CustomNode.tsx     # Node card component
│   │   └── CustomEdge.tsx     # Edge with condition label
│   ├── sidebar/
│   │   ├── NodeSidebar.tsx    # Panel container
│   │   ├── NodeDetailsForm.tsx # ID, description, prompt, start toggle
│   │   ├── EdgeListManager.tsx # Outgoing edge list
│   │   └── EdgeEditRow.tsx    # Single edge: target + condition
│   ├── toolbar/
│   │   ├── Toolbar.tsx        # Top bar with actions
│   │   └── ImportDialog.tsx   # Import JSON modal
│   ├── preview/
│   │   └── JsonPreview.tsx    # CodeMirror read-only panel
│   └── validation/
│       └── ValidationBanner.tsx # Collapsible error/warning bar
├── App.tsx                    # Top-level layout
├── main.tsx                   # Entry point
└── index.css                  # Tailwind v4 theme + React Flow overrides
```

## Export JSON Schema

```json
{
  "start_node_id": "greeting",
  "nodes": [
    {
      "id": "greeting",
      "description": "Greet the user",
      "prompt": "Hello! How can I help you today?",
      "edges": [
        {
          "to_node_id": "question",
          "condition": "always"
        }
      ]
    },
    {
      "id": "question",
      "description": "Ask follow-up",
      "prompt": "What would you like to know more about?",
      "edges": []
    }
  ]
}
```

## Design Decisions

1. **Two Zustand stores** — Flow state and validation state are separated to prevent circular update loops. Validation observes flow state via a debounced `useEffect`, never writes back to flow state.

2. **React 19 + Zustand selector compatibility** — React 19's strict `useSyncExternalStore` behavior means selectors that return new references (`.filter()`, `.find()`, `.map()`) on every call cause infinite re-render loops. All derived data is computed outside selectors using `useMemo`.

3. **Validation is pure + debounced** — Validation rules are pure functions that take `{nodes, edges, startNodeId}` and return `ValidationError[]`. They run on a 300ms debounce to avoid jank during drag operations.

4. **Export JSON has no positions** — Node positions are visual metadata, not part of the semantic flow. On import, nodes are arranged in a 3-column grid layout automatically.

5. **Node ID rename cascades atomically** — Renaming a node ID updates the node, all edge `source`/`target` references, `startNodeId`, and `selectedNodeId` in a single `set()` call.

6. **Prompt field is optional** — Shown as a textarea in the sidebar but not enforced by validation, since not all nodes need a prompt.

7. **Light mode only** — Keeps the styling simple and focused. Color tokens are defined as CSS custom properties in `@theme` for easy future extension.
