import { useMemo, useCallback, useRef, useState } from 'react';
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

const MINIMAP_HIDE_DELAY = 2000;

export function FlowCanvas() {
  const nodes = useFlowStore((s) => s.nodes);
  const edges = useFlowStore((s) => s.edges);
  const onNodesChange = useFlowStore((s) => s.onNodesChange);
  const onEdgesChange = useFlowStore((s) => s.onEdgesChange);
  const onConnect = useFlowStore((s) => s.onConnect);
  const setSelectedNodeId = useFlowStore((s) => s.setSelectedNodeId);
  const deleteElements = useFlowStore((s) => s.deleteElements);

  const [minimapVisible, setMinimapVisible] = useState(false);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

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

  const handleMoveStart = useCallback(() => {
    clearTimeout(hideTimerRef.current);
    setMinimapVisible(true);
  }, []);

  const handleMoveEnd = useCallback(() => {
    clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      setMinimapVisible(false);
    }, MINIMAP_HIDE_DELAY);
  }, []);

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
        onMoveStart={handleMoveStart}
        onMoveEnd={handleMoveEnd}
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
          style={{
            opacity: minimapVisible ? 1 : 0,
            transition: 'opacity 0.3s ease-in-out',
            pointerEvents: minimapVisible ? 'auto' : 'none',
          }}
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
