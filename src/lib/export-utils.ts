import type { RFNode, RFEdge } from '../store/flow-store';
import type { ExportSchema, ExportNode } from '../types/flow';

export function transformToExportSchema(
  rfNodes: RFNode[],
  rfEdges: RFEdge[],
  startNodeId: string | null
): ExportSchema {
  const exportNodes: ExportNode[] = rfNodes.map((node) => {
    const outgoingEdges = rfEdges
      .filter((e) => e.source === node.id)
      .map((e) => ({
        to_node_id: e.target,
        condition: e.data?.condition ?? '',
        ...(e.data?.parameters && Object.keys(e.data.parameters).length > 0
          ? { parameters: e.data.parameters }
          : {}),
      }));

    return {
      id: node.id,
      ...(node.data.description?.trim() ? { description: node.data.description } : {}),
      ...(node.data.prompt?.trim() ? { prompt: node.data.prompt } : {}),
      edges: outgoingEdges,
    };
  });

  // Place start node first
  const sorted = startNodeId
    ? [
        ...exportNodes.filter((n) => n.id === startNodeId),
        ...exportNodes.filter((n) => n.id !== startNodeId),
      ]
    : exportNodes;

  return { start_node_id: startNodeId, nodes: sorted };
}
