import type { RFNode, RFEdge } from '../store/flow-store';
import type { ExportSchema } from '../types/flow';
import { generateEdgeId } from './id-generator';

const COLS = 3;
const SPACING_X = 320;
const SPACING_Y = 220;

export function parseAndValidateJson(jsonString: string): ExportSchema {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonString);
  } catch {
    throw new Error('Invalid JSON syntax');
  }

  const schema = parsed as ExportSchema;
  if (!schema.nodes || !Array.isArray(schema.nodes)) {
    throw new Error('Invalid schema: missing "nodes" array');
  }

  // Check for duplicate IDs
  const ids = schema.nodes.map((n) => n.id);
  const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (duplicates.length > 0) {
    throw new Error(`Duplicate node IDs: ${duplicates.join(', ')}`);
  }

  // Validate each node has an id
  for (const node of schema.nodes) {
    if (!node.id || typeof node.id !== 'string') {
      throw new Error('Each node must have a string "id" field');
    }
  }

  return schema;
}

export function importFromSchema(schema: ExportSchema): {
  nodes: RFNode[];
  edges: RFEdge[];
  startNodeId: string | null;
} {
  const nodes: RFNode[] = schema.nodes.map((n, i) => ({
    id: n.id,
    type: 'custom' as const,
    position: {
      x: (i % COLS) * SPACING_X + 50,
      y: Math.floor(i / COLS) * SPACING_Y + 50,
    },
    data: {
      label: n.id,
      description: n.description ?? '',
      prompt: n.prompt ?? '',
      isStart: n.id === schema.start_node_id,
      hasError: false,
      isDisconnected: false,
    },
  }));

  const edges: RFEdge[] = schema.nodes.flatMap((n) =>
    (n.edges ?? []).map((e) => ({
      id: generateEdgeId(),
      source: n.id,
      target: e.to_node_id,
      type: 'condition' as const,
      data: {
        condition: e.condition ?? '',
        parameters: e.parameters ?? {},
      },
    }))
  );

  return { nodes, edges, startNodeId: schema.start_node_id ?? null };
}
