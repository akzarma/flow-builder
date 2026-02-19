import { useMemo, useState } from 'react';
import { useFlowStore } from '../../store/flow-store';
import { Trash2, ArrowRight, Plus, X } from 'lucide-react';

interface EdgeEditRowProps {
  edgeId: string;
}

export function EdgeEditRow({ edgeId }: EdgeEditRowProps) {
  const allEdges = useFlowStore((s) => s.edges);
  const nodes = useFlowStore((s) => s.nodes);
  const updateEdgeData = useFlowStore((s) => s.updateEdgeData);
  const updateEdgeTarget = useFlowStore((s) => s.updateEdgeTarget);
  const deleteEdge = useFlowStore((s) => s.deleteEdge);

  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');
  const [keyError, setKeyError] = useState<string | null>(null);

  const edge = useMemo(
    () => allEdges.find((e) => e.id === edgeId),
    [allEdges, edgeId]
  );

  const targetOptions = useMemo(
    () => (edge ? nodes.filter((n) => n.id !== edge.source) : []),
    [nodes, edge]
  );

  const parameters = edge?.data?.parameters ?? {};

  const handleAddParam = () => {
    const trimmedKey = newKey.trim();
    if (!trimmedKey) {
      setKeyError('Key is required');
      return;
    }
    if (trimmedKey in parameters) {
      setKeyError('Key already exists');
      return;
    }
    updateEdgeData(edgeId, {
      parameters: { ...parameters, [trimmedKey]: newValue },
    });
    setNewKey('');
    setNewValue('');
    setKeyError(null);
  };

  const handleRemoveParam = (key: string) => {
    const next = { ...parameters };
    delete next[key];
    updateEdgeData(edgeId, { parameters: next });
  };

  const handleUpdateParamValue = (key: string, value: string) => {
    updateEdgeData(edgeId, {
      parameters: { ...parameters, [key]: value },
    });
  };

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

      {/* Parameters (key-value pairs) */}
      {Object.keys(parameters).length > 0 && (
        <div className="space-y-1">
          {Object.entries(parameters).map(([key, value]) => (
            <div key={key} className="flex items-center gap-1">
              <span className="text-[10px] font-medium text-muted-foreground bg-background px-1.5 py-0.5 rounded border min-w-[60px] truncate">
                {key}
              </span>
              <input
                type="text"
                value={value}
                onChange={(e) => handleUpdateParamValue(key, e.target.value)}
                className="flex-1 px-1.5 py-0.5 text-[10px] rounded border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-node-selected"
              />
              <button
                onClick={() => handleRemoveParam(key)}
                className="p-0.5 rounded text-muted-foreground hover:text-destructive transition-colors"
                title={`Remove ${key}`}
              >
                <X size={10} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add parameter form */}
      <div className="flex items-center gap-1">
        <input
          type="text"
          value={newKey}
          onChange={(e) => { setNewKey(e.target.value); setKeyError(null); }}
          onKeyDown={(e) => { if (e.key === 'Enter') handleAddParam(); }}
          placeholder="key"
          className={`w-[70px] px-1.5 py-0.5 text-[10px] rounded border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-node-selected placeholder:text-muted-foreground/40 ${keyError ? 'border-destructive' : ''}`}
        />
        <input
          type="text"
          value={newValue}
          onChange={(e) => setNewValue(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleAddParam(); }}
          placeholder="value"
          className="flex-1 px-1.5 py-0.5 text-[10px] rounded border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-node-selected placeholder:text-muted-foreground/40"
        />
        <button
          onClick={handleAddParam}
          className="p-0.5 rounded text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          title="Add parameter"
        >
          <Plus size={10} />
        </button>
      </div>
      {keyError && (
        <p className="text-[10px] text-destructive">{keyError}</p>
      )}
    </div>
  );
}
