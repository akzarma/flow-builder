import { memo, useMemo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { FlowNodeData } from '../../types/flow';
import { useValidationStore } from '../../store/validation-store';
import { cn } from '../../lib/cn';

type CustomNodeProps = NodeProps & {
  data: FlowNodeData;
};

function CustomNodeComponent({ id, data, selected }: CustomNodeProps) {
  const errors = useValidationStore((s) => s.errors);

  const hasError = useMemo(
    () => errors.some((e) => e.type === 'error' && e.nodeId === id),
    [errors, id]
  );
  const isDisconnected = useMemo(
    () => errors.some((e) => e.type === 'warning' && e.nodeId === id && e.message.includes('not reachable')),
    [errors, id]
  );

  return (
    <div
      className={cn(
        'bg-card rounded-lg shadow-md border-2 border-border min-w-[180px] max-w-[240px] transition-all duration-150',
        selected && 'border-node-selected shadow-lg',
        hasError && !selected && 'border-destructive',
        isDisconnected && 'border-dashed opacity-60',
        data.isStart && 'ring-2 ring-node-start ring-offset-2'
      )}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-muted-foreground !border-2 !border-card"
      />
      <div className="px-3 py-2.5">
        <div className="flex items-center gap-1.5 mb-1">
          {data.isStart && (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase bg-success-light text-success tracking-wider">
              Start
            </span>
          )}
          <span className="font-medium text-sm text-foreground truncate">
            {data.label}
          </span>
        </div>
        {data.description && (
          <p className="text-xs text-muted-foreground truncate leading-relaxed">
            {data.description}
          </p>
        )}
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-3 !h-3 !bg-node-selected !border-2 !border-card"
      />
    </div>
  );
}

export const CustomNode = memo(CustomNodeComponent);
