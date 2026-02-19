import { useMemo, useCallback } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  type NodeTypes,
  type EdgeTypes,
} from '@xyflow/react';
import { useFlowStore, type RFNode, type RFEdge } from '../../store/flow-store';
import { CustomNode } from './CustomNode';
import { CustomEdge } from './CustomEdge';

export function FlowCanvas() {
  const nodes = useFlowStore((s) => s.nodes);
  const edges = useFlowStore((s) => s.edges);
  const onNodesChange = useFlowStore((s) => s.onNodesChange);
  const onEdgesChange = useFlowStore((s) => s.onEdgesChange);
  const onConnect = useFlowStore((s) => s.onConnect);
  const setSelectedNodeId = useFlowStore((s) => s.setSelectedNodeId);
  const deleteElements = useFlowStore((s) => s.deleteElements);

  const nodeTypes: NodeTypes = useMemo(() => ({ custom: CustomNode }), []);
  const edgeTypes: EdgeTypes = useMemo(() => ({ condition: CustomEdge }), []);

  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: RFNode) => {
      setSelectedNodeId(node.id);
    },
    [setSelectedNodeId]
  );

  const handlePaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, [setSelectedNodeId]);

  const handleDelete = useCallback(
    ({ nodes: deletedNodes, edges: deletedEdges }: { nodes: RFNode[]; edges: RFEdge[] }) => {
      deleteElements(deletedNodes, deletedEdges);
    },
    [deleteElements]
  );

  return (
    <div className="h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={handleNodeClick}
        onPaneClick={handlePaneClick}
        onDelete={handleDelete}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        defaultEdgeOptions={{
          type: 'condition',
          animated: false,
        }}
        fitView
        fitViewOptions={{ padding: 0.3, maxZoom: 1 }}
        deleteKeyCode={['Delete', 'Backspace']}
        className="bg-canvas"
      >
        <Background variant={BackgroundVariant.Dots} color="var(--color-canvas-dot)" gap={20} size={1} />
        <Controls className="!rounded-lg !border !border-border !shadow-sm" />
        <MiniMap
          className="!rounded-lg !border !border-border !shadow-sm"
          nodeColor={(n) => {
            if (n.data?.isStart) return 'var(--color-node-start)';
            return 'var(--color-node-selected)';
          }}
          maskColor="rgba(0, 0, 0, 0.08)"
        />
      </ReactFlow>
    </div>
  );
}
