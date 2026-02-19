import type { RFNode, RFEdge } from '../store/flow-store';
import type { ValidationError } from '../types/flow';
import { findDisconnectedNodes } from './graph-utils';

type ValidationState = {
  nodes: RFNode[];
  edges: RFEdge[];
  startNodeId: string | null;
};

type ValidationRule = (state: ValidationState) => ValidationError[];

const uniqueNodeIds: ValidationRule = ({ nodes }) => {
  const seen = new Set<string>();
  const errors: ValidationError[] = [];
  for (const node of nodes) {
    if (seen.has(node.id)) {
      errors.push({
        type: 'error',
        nodeId: node.id,
        field: 'id',
        message: `Duplicate node ID "${node.id}"`,
      });
    }
    seen.add(node.id);
  }
  return errors;
};

const requiredDescriptions: ValidationRule = ({ nodes }) =>
  nodes
    .filter((n) => !n.data.description?.trim())
    .map((n) => ({
      type: 'error' as const,
      nodeId: n.id,
      field: 'description',
      message: `Node "${n.data.label}" is missing a description`,
    }));

const startNodeExists: ValidationRule = ({ nodes, startNodeId }) => {
  if (nodes.length === 0) return [];
  if (!startNodeId) {
    return [{ type: 'error', message: 'No start node designated' }];
  }
  if (!nodes.find((n) => n.id === startNodeId)) {
    return [{ type: 'error', message: `Start node "${startNodeId}" no longer exists` }];
  }
  return [];
};

const validEdgeTargets: ValidationRule = ({ nodes, edges }) => {
  const nodeIds = new Set(nodes.map((n) => n.id));
  return edges
    .filter((e) => !nodeIds.has(e.target))
    .map((e) => ({
      type: 'error' as const,
      edgeId: e.id,
      message: `Edge references non-existent node "${e.target}"`,
    }));
};

const disconnectedNodes: ValidationRule = ({ nodes, edges, startNodeId }) => {
  const disconnected = findDisconnectedNodes(nodes, edges, startNodeId);
  return [...disconnected].map((id) => {
    const node = nodes.find((n) => n.id === id);
    return {
      type: 'warning' as const,
      nodeId: id,
      message: `Node "${node?.data.label ?? id}" is not reachable from the start node`,
    };
  });
};

const ALL_RULES: ValidationRule[] = [
  uniqueNodeIds,
  requiredDescriptions,
  startNodeExists,
  validEdgeTargets,
  disconnectedNodes,
];

export function runValidation(state: ValidationState): ValidationError[] {
  return ALL_RULES.flatMap((rule) => rule(state));
}
