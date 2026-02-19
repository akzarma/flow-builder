import { useState, useEffect, useCallback, useMemo } from 'react';
import { useFlowStore } from '../../store/flow-store';
import { useValidationStore, getFieldError } from '../../store/validation-store';
import { cn } from '../../lib/cn';

interface NodeDetailsFormProps {
  nodeId: string;
}

export function NodeDetailsForm({ nodeId }: NodeDetailsFormProps) {
  const nodes = useFlowStore((s) => s.nodes);
  const node = useMemo(() => nodes.find((n) => n.id === nodeId), [nodes, nodeId]);
  const updateNodeData = useFlowStore((s) => s.updateNodeData);
  const updateNodeId = useFlowStore((s) => s.updateNodeId);
  const startNodeId = useFlowStore((s) => s.startNodeId);
  const setStartNode = useFlowStore((s) => s.setStartNode);
  const errors = useValidationStore((s) => s.errors);

  const [localId, setLocalId] = useState(nodeId);
  const [idError, setIdError] = useState<string | null>(null);

  useEffect(() => {
    setLocalId(nodeId);
    setIdError(null);
  }, [nodeId]);

  const handleIdBlur = useCallback(() => {
    if (localId === nodeId) return;
    const success = updateNodeId(nodeId, localId);
    if (!success) {
      setIdError('ID already exists or is invalid');
      setLocalId(nodeId);
    } else {
      setIdError(null);
    }
  }, [localId, nodeId, updateNodeId]);

  if (!node) return null;

  const descError = getFieldError(errors, nodeId, 'description');

  return (
    <div className="p-4 space-y-4">
      {/* Node ID */}
      <div>
        <label className="block text-xs font-medium text-muted-foreground mb-1.5">
          Node ID
        </label>
        <input
          type="text"
          value={localId}
          onChange={(e) => setLocalId(e.target.value)}
          onBlur={handleIdBlur}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleIdBlur();
          }}
          className={cn(
            'w-full px-3 py-2 text-sm rounded-md border bg-background text-foreground',
            'focus:outline-none focus:ring-2 focus:ring-node-selected focus:border-transparent',
            'transition-colors',
            idError && 'border-destructive'
          )}
        />
        {idError && (
          <p className="text-xs text-destructive mt-1">{idError}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <label className="block text-xs font-medium text-muted-foreground mb-1.5">
          Description <span className="text-destructive">*</span>
        </label>
        <textarea
          value={node.data.description}
          onChange={(e) => updateNodeData(nodeId, { description: e.target.value })}
          placeholder="Describe what this node does..."
          rows={3}
          className={cn(
            'w-full px-3 py-2 text-sm rounded-md border bg-background text-foreground resize-none',
            'focus:outline-none focus:ring-2 focus:ring-node-selected focus:border-transparent',
            'transition-colors placeholder:text-muted-foreground/50',
            descError && 'border-destructive'
          )}
        />
        {descError && (
          <p className="text-xs text-destructive mt-1">{descError.message}</p>
        )}
      </div>

      {/* Prompt */}
      <div>
        <label className="block text-xs font-medium text-muted-foreground mb-1.5">
          Prompt
        </label>
        <textarea
          value={node.data.prompt}
          onChange={(e) => updateNodeData(nodeId, { prompt: e.target.value })}
          placeholder="Enter the prompt for this node..."
          rows={4}
          className={cn(
            'w-full px-3 py-2 text-sm rounded-md border bg-background text-foreground resize-none',
            'focus:outline-none focus:ring-2 focus:ring-node-selected focus:border-transparent',
            'transition-colors placeholder:text-muted-foreground/50'
          )}
        />
      </div>

      {/* Start Node Toggle */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setStartNode(nodeId)}
          disabled={startNodeId === nodeId}
          className={cn(
            'flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
            startNodeId === nodeId
              ? 'bg-success-light text-success cursor-default'
              : 'bg-muted text-muted-foreground hover:bg-accent hover:text-foreground'
          )}
        >
          <span
            className={cn(
              'w-2 h-2 rounded-full',
              startNodeId === nodeId ? 'bg-success' : 'bg-muted-foreground'
            )}
          />
          {startNodeId === nodeId ? 'Start Node' : 'Set as Start Node'}
        </button>
      </div>
    </div>
  );
}
