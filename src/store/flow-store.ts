import { create } from 'zustand';
import {
  type Node,
  type Edge,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
} from '@xyflow/react';
import type { FlowNodeData, FlowEdgeData } from '../types/flow';
import { generateNodeId, generateEdgeId } from '../lib/id-generator';

export type RFNode = Node<FlowNodeData, 'custom'>;
export type RFEdge = Edge<FlowEdgeData>;

interface FlowStore {
  nodes: RFNode[];
  edges: RFEdge[];
  selectedNodeId: string | null;
  startNodeId: string | null;

  // React Flow callbacks
  onNodesChange: OnNodesChange<RFNode>;
  onEdgesChange: OnEdgesChange<RFEdge>;
  onConnect: OnConnect;

  // Node actions
  addNode: (position?: { x: number; y: number }) => void;
  updateNodeData: (nodeId: string, data: Partial<FlowNodeData>) => void;
  updateNodeId: (oldId: string, newId: string) => boolean;
  deleteNode: (nodeId: string) => void;
  setStartNode: (nodeId: string) => void;

  // Edge actions
  addEdgeManually: (sourceId: string, targetId: string, condition?: string) => void;
  updateEdgeData: (edgeId: string, data: Partial<FlowEdgeData>) => void;
  updateEdgeTarget: (edgeId: string, newTargetId: string) => void;
  deleteEdge: (edgeId: string) => void;

  // Selection
  setSelectedNodeId: (nodeId: string | null) => void;

  // Bulk operations
  importFlow: (nodes: RFNode[], edges: RFEdge[], startNodeId: string | null) => void;
  clearCanvas: () => void;

  // React Flow delete handler
  deleteElements: (nodes: RFNode[], edges: RFEdge[]) => void;
}

// ── Default flow: AI customer support agent ─────────────────────────
const defaultNodes: RFNode[] = [
  {
    id: 'welcome',
    type: 'custom',
    position: { x: 400, y: 0 },
    data: {
      label: 'welcome',
      description: 'Greet the caller and identify intent',
      prompt: 'Hello! Welcome to Acme Support. How can I help you today? I can assist with billing, technical issues, or account management.',
      isStart: true,
      hasError: false,
      isDisconnected: false,
    },
  },
  {
    id: 'billing_inquiry',
    type: 'custom',
    position: { x: 50, y: 200 },
    data: {
      label: 'billing_inquiry',
      description: 'Handle billing and payment questions',
      prompt: 'I can help with billing. Could you tell me more — are you looking to check your balance, update payment method, or dispute a charge?',
      isStart: false,
      hasError: false,
      isDisconnected: false,
    },
  },
  {
    id: 'tech_support',
    type: 'custom',
    position: { x: 400, y: 200 },
    data: {
      label: 'tech_support',
      description: 'Diagnose and resolve technical issues',
      prompt: 'Let me help you troubleshoot. Can you describe the issue? For example: app crashes, login problems, slow performance, or connectivity issues.',
      isStart: false,
      hasError: false,
      isDisconnected: false,
    },
  },
  {
    id: 'account_mgmt',
    type: 'custom',
    position: { x: 750, y: 200 },
    data: {
      label: 'account_mgmt',
      description: 'Manage account settings and profile',
      prompt: 'Sure, I can help with your account. Would you like to update your profile, change your password, manage notifications, or delete your account?',
      isStart: false,
      hasError: false,
      isDisconnected: false,
    },
  },
  {
    id: 'escalate',
    type: 'custom',
    position: { x: 150, y: 430 },
    data: {
      label: 'escalate',
      description: 'Transfer to a human agent for complex cases',
      prompt: 'I understand this needs more attention. Let me connect you with a specialist. Please hold for a moment while I transfer you.',
      isStart: false,
      hasError: false,
      isDisconnected: false,
    },
  },
  {
    id: 'collect_feedback',
    type: 'custom',
    position: { x: 500, y: 430 },
    data: {
      label: 'collect_feedback',
      description: 'Gather customer satisfaction feedback',
      prompt: 'Before we wrap up — on a scale of 1 to 5, how satisfied are you with the support you received today?',
      isStart: false,
      hasError: false,
      isDisconnected: false,
    },
  },
  {
    id: 'farewell',
    type: 'custom',
    position: { x: 400, y: 640 },
    data: {
      label: 'farewell',
      description: 'End the conversation gracefully',
      prompt: 'Thank you for contacting Acme Support! If you need anything else, don\'t hesitate to reach out. Have a great day!',
      isStart: false,
      hasError: false,
      isDisconnected: false,
    },
  },
];

const defaultEdges: RFEdge[] = [
  { id: 'e-welcome-billing', source: 'welcome', target: 'billing_inquiry', type: 'condition', data: { condition: 'user mentions billing or payment', parameters: {} } },
  { id: 'e-welcome-tech', source: 'welcome', target: 'tech_support', type: 'condition', data: { condition: 'user reports a technical issue', parameters: {} } },
  { id: 'e-welcome-account', source: 'welcome', target: 'account_mgmt', type: 'condition', data: { condition: 'user asks about account settings', parameters: {} } },
  { id: 'e-billing-escalate', source: 'billing_inquiry', target: 'escalate', type: 'condition', data: { condition: 'issue is complex or unresolved', parameters: {} } },
  { id: 'e-billing-feedback', source: 'billing_inquiry', target: 'collect_feedback', type: 'condition', data: { condition: 'issue resolved successfully', parameters: {} } },
  { id: 'e-tech-escalate', source: 'tech_support', target: 'escalate', type: 'condition', data: { condition: 'troubleshooting fails after 2 attempts', parameters: {} } },
  { id: 'e-tech-feedback', source: 'tech_support', target: 'collect_feedback', type: 'condition', data: { condition: 'issue resolved successfully', parameters: {} } },
  { id: 'e-account-feedback', source: 'account_mgmt', target: 'collect_feedback', type: 'condition', data: { condition: 'changes completed', parameters: {} } },
  { id: 'e-escalate-farewell', source: 'escalate', target: 'farewell', type: 'condition', data: { condition: 'agent transfer complete', parameters: {} } },
  { id: 'e-feedback-farewell', source: 'collect_feedback', target: 'farewell', type: 'condition', data: { condition: 'feedback received', parameters: {} } },
];
// ─────────────────────────────────────────────────────────────────────

export const useFlowStore = create<FlowStore>((set, get) => ({
  nodes: defaultNodes,
  edges: defaultEdges,
  selectedNodeId: null,
  startNodeId: 'welcome',

  onNodesChange: (changes) => {
    set({ nodes: applyNodeChanges(changes, get().nodes) });
  },

  onEdgesChange: (changes) => {
    set({ edges: applyEdgeChanges(changes, get().edges) });
  },

  onConnect: (connection) => {
    const newEdge: RFEdge = {
      id: generateEdgeId(),
      source: connection.source,
      target: connection.target,
      type: 'condition',
      data: { condition: '', parameters: {} },
    };
    set({ edges: addEdge(newEdge, get().edges) });
  },

  addNode: (position) => {
    const id = generateNodeId();
    const { nodes, startNodeId } = get();
    const isFirst = nodes.length === 0;
    const newNode: RFNode = {
      id,
      type: 'custom',
      position: position ?? { x: 250 + nodes.length * 50, y: 150 + nodes.length * 50 },
      data: {
        label: id,
        description: '',
        prompt: '',
        isStart: isFirst,
        hasError: false,
        isDisconnected: false,
      },
    };
    set({
      nodes: [...nodes, newNode],
      startNodeId: isFirst ? id : startNodeId,
    });
  },

  updateNodeData: (nodeId, data) => {
    set({
      nodes: get().nodes.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, ...data } } : n
      ),
    });
  },

  updateNodeId: (oldId, newId) => {
    const trimmed = newId.trim();
    if (!trimmed || trimmed === oldId) return false;
    const { nodes, edges, startNodeId, selectedNodeId } = get();
    if (nodes.some((n) => n.id !== oldId && n.id === trimmed)) return false;

    set({
      nodes: nodes.map((n) =>
        n.id === oldId
          ? { ...n, id: trimmed, data: { ...n.data, label: trimmed } }
          : n
      ),
      edges: edges.map((e) => ({
        ...e,
        id: e.source === oldId || e.target === oldId ? generateEdgeId() : e.id,
        source: e.source === oldId ? trimmed : e.source,
        target: e.target === oldId ? trimmed : e.target,
      })),
      startNodeId: startNodeId === oldId ? trimmed : startNodeId,
      selectedNodeId: selectedNodeId === oldId ? trimmed : selectedNodeId,
    });
    return true;
  },

  deleteNode: (nodeId) => {
    const { nodes, edges, startNodeId, selectedNodeId } = get();
    set({
      nodes: nodes.filter((n) => n.id !== nodeId),
      edges: edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
      startNodeId: startNodeId === nodeId ? null : startNodeId,
      selectedNodeId: selectedNodeId === nodeId ? null : selectedNodeId,
    });
  },

  setStartNode: (nodeId) => {
    set({
      startNodeId: nodeId,
      nodes: get().nodes.map((n) => ({
        ...n,
        data: { ...n.data, isStart: n.id === nodeId },
      })),
    });
  },

  addEdgeManually: (sourceId, targetId, condition = '') => {
    const { edges } = get();
    // Don't create duplicate edges
    if (edges.some((e) => e.source === sourceId && e.target === targetId)) return;
    const newEdge: RFEdge = {
      id: generateEdgeId(),
      source: sourceId,
      target: targetId,
      type: 'condition',
      data: { condition, parameters: {} },
    };
    set({ edges: [...edges, newEdge] });
  },

  updateEdgeData: (edgeId, data) => {
    set({
      edges: get().edges.map((e) =>
        e.id === edgeId ? { ...e, data: { ...e.data!, ...data } } : e
      ),
    });
  },

  updateEdgeTarget: (edgeId, newTargetId) => {
    set({
      edges: get().edges.map((e) =>
        e.id === edgeId ? { ...e, target: newTargetId } : e
      ),
    });
  },

  deleteEdge: (edgeId) => {
    set({ edges: get().edges.filter((e) => e.id !== edgeId) });
  },

  setSelectedNodeId: (nodeId) => {
    set({ selectedNodeId: nodeId });
  },

  importFlow: (nodes, edges, startNodeId) => {
    set({ nodes, edges, startNodeId, selectedNodeId: null });
  },

  clearCanvas: () => {
    set({ nodes: [], edges: [], selectedNodeId: null, startNodeId: null });
  },

  deleteElements: (nodesToDelete, edgesToDelete) => {
    const { nodes, edges, startNodeId, selectedNodeId } = get();
    const nodeIds = new Set(nodesToDelete.map((n) => n.id));
    const edgeIds = new Set(edgesToDelete.map((e) => e.id));

    set({
      nodes: nodes.filter((n) => !nodeIds.has(n.id)),
      edges: edges.filter(
        (e) => !edgeIds.has(e.id) && !nodeIds.has(e.source) && !nodeIds.has(e.target)
      ),
      startNodeId: startNodeId && nodeIds.has(startNodeId) ? null : startNodeId,
      selectedNodeId: selectedNodeId && nodeIds.has(selectedNodeId) ? null : selectedNodeId,
    });
  },
}));
