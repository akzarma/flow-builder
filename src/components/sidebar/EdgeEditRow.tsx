import { useMemo } from 'react';
import { useFlowStore } from '../../store/flow-store';
import { Trash2, ArrowRight } from 'lucide-react';

interface EdgeEditRowProps {
  edgeId: string;
}

export function EdgeEditRow({ edgeId }: EdgeEditRowProps) {
  const allEdges = useFlowStore((s) => s.edges);
  const nodes = useFlowStore((s) => s.nodes);
  const updateEdgeData = useFlowStore((s) => s.updateEdgeData);
  const updateEdgeTarget = useFlowStore((s) => s.updateEdgeTarget);
  const deleteEdge = useFlowStore((s) => s.deleteEdge);

  const edge = useMemo(
    () => allEdges.find((e) => e.id === edgeId),
    [allEdges, edgeId]
  );

  const targetOptions = useMemo(
    () => (edge ? nodes.filter((n) => n.id !== edge.source) : []),
    [nodes, edge]
  );

  if (!edge) return null;

  return (
    <div className="p-2.5 bg-muted/50 rounded-md border border-border/50 space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <ArrowRight size={12} />
          <select
            value={edge.target}
            onChange={(e) => updateEdgeTarget(edgeId, e.target.value)}
            className="bg-transparent text-foreground text-xs font-medium focus:outline-none cursor-pointer"
          >
            {targetOptions.map((n) => (
              <option key={n.id} value={n.id}>
                {n.data.label}
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={() => deleteEdge(edgeId)}
          className="p-1 rounded text-muted-foreground hover:text-destructive hover:bg-error-light transition-colors"
          title="Remove edge"
        >
          <Trash2 size={12} />
        </button>
      </div>
      <input
        type="text"
        value={edge.data?.condition ?? ''}
        onChange={(e) => updateEdgeData(edgeId, { condition: e.target.value })}
        placeholder="Condition (e.g., 'if user says yes')"
        className="w-full px-2 py-1 text-xs rounded border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-node-selected placeholder:text-muted-foreground/40"
      />
    </div>
  );
}
