import { useMemo, useState } from 'react';
import { useFlowStore } from '../../store/flow-store';
import { EdgeEditRow } from './EdgeEditRow';
import { Plus } from 'lucide-react';

interface EdgeListManagerProps {
  nodeId: string;
}

export function EdgeListManager({ nodeId }: EdgeListManagerProps) {
  const allEdges = useFlowStore((s) => s.edges);
  const nodes = useFlowStore((s) => s.nodes);
  const addEdgeManually = useFlowStore((s) => s.addEdgeManually);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTarget, setNewTarget] = useState('');

  const edges = useMemo(
    () => allEdges.filter((e) => e.source === nodeId),
    [allEdges, nodeId]
  );

  const otherNodes = useMemo(
    () => nodes.filter((n) => n.id !== nodeId),
    [nodes, nodeId]
  );

  const availableTargets = useMemo(() => {
    const connectedTargets = new Set(edges.map((e) => e.target));
    return otherNodes.filter((n) => !connectedTargets.has(n.id));
  }, [edges, otherNodes]);

  const handleAddEdge = () => {
    if (newTarget) {
      addEdgeManually(nodeId, newTarget);
      setNewTarget('');
      setShowAddForm(false);
    }
  };

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Outgoing Edges
        </h3>
        <span className="text-xs text-muted-foreground">{edges.length}</span>
      </div>

      {edges.length === 0 && !showAddForm && (
        <p className="text-xs text-muted-foreground/60 mb-3">
          No outgoing edges. Connect this node to others by dragging from the bottom handle or clicking "Add Edge" below.
        </p>
      )}

      <div className="space-y-2">
        {edges.map((edge) => (
          <EdgeEditRow key={edge.id} edgeId={edge.id} />
        ))}
      </div>

      {showAddForm && (
        <div className="mt-2 p-3 bg-muted rounded-md space-y-2">
          <label className="block text-xs font-medium text-muted-foreground">
            Target Node
          </label>
          <select
            value={newTarget}
            onChange={(e) => setNewTarget(e.target.value)}
            className="w-full px-3 py-1.5 text-sm rounded-md border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-node-selected"
          >
            <option value="">Select a node...</option>
            {availableTargets.map((n) => (
              <option key={n.id} value={n.id}>
                {n.data.label}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <button
              onClick={handleAddEdge}
              disabled={!newTarget}
              className="px-3 py-1 text-xs font-medium rounded-md bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
            >
              Add
            </button>
            <button
              onClick={() => {
                setShowAddForm(false);
                setNewTarget('');
              }}
              className="px-3 py-1 text-xs font-medium rounded-md text-muted-foreground hover:text-foreground transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {!showAddForm && availableTargets.length > 0 && (
        <button
          onClick={() => setShowAddForm(true)}
          className="mt-3 flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground rounded-md hover:bg-muted transition-colors w-full"
        >
          <Plus size={14} />
          Add Edge
        </button>
      )}
    </div>
  );
}
