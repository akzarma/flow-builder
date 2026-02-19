import { useMemo } from 'react';
import { useFlowStore } from '../store/flow-store';
import { transformToExportSchema } from '../lib/export-utils';

export function useFlowExport(): string {
  const nodes = useFlowStore((s) => s.nodes);
  const edges = useFlowStore((s) => s.edges);
  const startNodeId = useFlowStore((s) => s.startNodeId);

  return useMemo(() => {
    const exportData = transformToExportSchema(nodes, edges, startNodeId);
    return JSON.stringify(exportData, null, 2);
  }, [nodes, edges, startNodeId]);
}
