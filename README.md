# Visual Flow Builder

A single-page app for visually constructing node-based conversation flows and exporting them as JSON. Built with React, TypeScript, and React Flow.

**Live demo:** [flow-builder-nu.vercel.app](https://flow-builder-nu.vercel.app)

## Screenshots

### Flow Canvas
![Flow Canvas](docs/canvas.png)

### Node Properties & Edge Management
![Node Sidebar](docs/sidebar.png)

### Live JSON Preview
![JSON Preview](docs/json-preview.png)

## Features

- **Canvas** — Drag-and-drop nodes, pan/zoom, draw edges between handles
- **Custom nodes** — Cards with name, description, START badge, error/disconnected visual states
- **Edge conditions** — Each edge has a condition label; click to expand full text
- **Edge parameters** — Add/edit/remove key-value parameters on edges
- **Node sidebar** — Edit ID (unique), description, prompt, start toggle, manage outgoing edges
- **Live JSON preview** — Collapsible panel with syntax-highlighted export schema
- **Validation** — Inline errors, collapsible banner, disconnected node detection via BFS
- **Undo/Redo** — Full state history (Ctrl+Z / Ctrl+Shift+Z)
- **Save/Load** — Persist to localStorage (Ctrl+S), auto-restores on reload
- **Import/Export** — Paste JSON or upload file; download or copy to clipboard
- **Keyboard shortcuts** — Delete selected elements, Ctrl+S to save, Ctrl+Shift+S to export

## Tech Stack

| Category | Choice |
|---|---|
| Framework | React 19 + TypeScript |
| Build | Vite 6 |
| Graph | @xyflow/react v12 |
| State | Zustand + zundo (undo/redo) |
| Styling | Tailwind CSS v4 |
| JSON viewer | CodeMirror |
| Icons | Lucide React |

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). To build for production:

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
  store/          # Zustand stores (flow + validation)
  components/
    canvas/       # ReactFlow wrapper, CustomNode, CustomEdge
    sidebar/      # Node properties form, edge list manager
    toolbar/      # Top bar (add node, undo/redo, save, import)
    preview/      # Collapsible JSON preview (CodeMirror)
    validation/   # Error/warning banner
  hooks/          # Validation runner, keyboard shortcuts, export derivation
  lib/            # Pure utilities (validation rules, BFS, export/import transforms)
  types/          # TypeScript interfaces
```

## Design Decisions

- **Two Zustand stores** — Flow and validation are separated to prevent circular update loops
- **React 19 selector safety** — All derived state uses `useMemo` instead of inline `.filter()/.find()` in Zustand selectors to avoid `useSyncExternalStore` infinite loops
- **Validation is pure + debounced** — Rules are composable pure functions, run on a 300ms debounce
- **Export JSON excludes positions** — Positions are visual metadata; import auto-arranges in a grid
- **Single localStorage save slot** — One project at a time, always overwrites on save
