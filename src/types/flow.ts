// Internal React Flow node data
export interface FlowNodeData {
  label: string;
  description: string;
  prompt: string;
  isStart: boolean;
  hasError: boolean;
  isDisconnected: boolean;
  [key: string]: unknown;
}

// Internal React Flow edge data
export interface FlowEdgeData {
  condition: string;
  parameters: Record<string, string>;
  [key: string]: unknown;
}

// Export schema types (what gets exported as JSON)
export interface ExportEdge {
  to_node_id: string;
  condition: string;
  parameters?: Record<string, string>;
}

export interface ExportNode {
  id: string;
  description?: string;
  prompt?: string;
  edges: ExportEdge[];
}

export interface ExportSchema {
  start_node_id: string | null;
  nodes: ExportNode[];
}

// Validation types
export interface ValidationError {
  type: 'error' | 'warning';
  nodeId?: string;
  edgeId?: string;
  field?: string;
  message: string;
}
