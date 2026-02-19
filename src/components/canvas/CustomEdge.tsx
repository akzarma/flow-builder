import { memo, useState, useCallback, useEffect, useRef } from 'react';
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  type EdgeProps,
} from '@xyflow/react';
import type { FlowEdgeData } from '../../types/flow';

type CustomEdgeProps = EdgeProps & {
  data?: FlowEdgeData;
};

function CustomEdgeComponent({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
  markerEnd,
}: CustomEdgeProps) {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
  });

  const [expanded, setExpanded] = useState(false);
  const labelRef = useRef<HTMLDivElement>(null);

  const handleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setExpanded((prev) => !prev);
  }, []);

  // Close on outside click
  useEffect(() => {
    if (!expanded) return;
    const handler = (e: MouseEvent) => {
      if (labelRef.current && !labelRef.current.contains(e.target as Node)) {
        setExpanded(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [expanded]);

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          stroke: selected ? 'var(--color-edge-selected)' : 'var(--color-edge-default)',
          strokeWidth: selected ? 2.5 : 1.5,
        }}
      />
      {data?.condition && (
        <EdgeLabelRenderer>
          <div
            ref={labelRef}
            onClick={handleClick}
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              pointerEvents: 'all',
              zIndex: expanded ? 10 : 0,
            }}
            className={`nodrag nopan bg-card border border-border rounded-md px-2 py-0.5 text-xs text-muted-foreground shadow-sm cursor-pointer hover:border-node-selected hover:text-foreground transition-all ${
              expanded
                ? 'max-w-[280px] whitespace-normal break-words'
                : 'max-w-[160px] truncate'
            }`}
          >
            {data.condition}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

export const CustomEdge = memo(CustomEdgeComponent);
