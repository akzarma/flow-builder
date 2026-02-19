import { create } from 'zustand';
import { temporal } from 'zundo';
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

  // Persistence
  saveToLocalStorage: () => void;
  loadFromLocalStorage: () => boolean;
}

// ── Default flow: Bolna Voice AI — E-commerce Order & Support Agent ──
const defaultNodes: RFNode[] = [
  {
    id: 'greet_caller',
    type: 'custom',
    position: { x: 520, y: 0 },
    data: {
      label: 'greet_caller',
      description: 'Answer inbound call and detect language preference',
      prompt: 'Namaste! Welcome to ShopEasy. Main aapki Hindi ya English mein madad kar sakti hoon. How can I help you today — order tracking, returns, or something else?',
      isStart: true,
      hasError: false,
      isDisconnected: false,
    },
  },
  {
    id: 'order_lookup',
    type: 'custom',
    position: { x: 0, y: 250 },
    data: {
      label: 'order_lookup',
      description: 'Fetch order status via API using order ID or phone number',
      prompt: 'Sure, let me look that up. Could you share your order ID or the phone number you placed the order with?',
      isStart: false,
      hasError: false,
      isDisconnected: false,
    },
  },
  {
    id: 'return_request',
    type: 'custom',
    position: { x: 520, y: 250 },
    data: {
      label: 'return_request',
      description: 'Process return or exchange request with reason capture',
      prompt: 'I can help with a return. Could you tell me the item and the reason — is it damaged, wrong item, or you changed your mind?',
      isStart: false,
      hasError: false,
      isDisconnected: false,
    },
  },
  {
    id: 'cod_confirmation',
    type: 'custom',
    position: { x: 1050, y: 250 },
    data: {
      label: 'cod_confirmation',
      description: 'Confirm COD order to reduce RTO and fake orders',
      prompt: 'Hi! I\'m calling from ShopEasy to confirm your recent order of {{item_name}} worth {{amount}}. Can you confirm you\'d like to proceed with Cash on Delivery?',
      isStart: false,
      hasError: false,
      isDisconnected: false,
    },
  },
  {
    id: 'escalate_to_human',
    type: 'custom',
    position: { x: -80, y: 520 },
    data: {
      label: 'escalate_to_human',
      description: 'Transfer call to human agent with full context',
      prompt: 'I want to make sure this is handled properly. Let me transfer you to a specialist who can help further. I\'ll share all the details so you don\'t have to repeat yourself.',
      isStart: false,
      hasError: false,
      isDisconnected: false,
    },
  },
  {
    id: 'check_inventory',
    type: 'custom',
    position: { x: 520, y: 520 },
    data: {
      label: 'check_inventory',
      description: 'Call inventory API to check replacement availability',
      prompt: 'Let me check if we have the replacement in stock. One moment please...',
      isStart: false,
      hasError: false,
      isDisconnected: false,
    },
  },
  {
    id: 'schedule_callback',
    type: 'custom',
    position: { x: 1050, y: 520 },
    data: {
      label: 'schedule_callback',
      description: 'Schedule a follow-up callback if customer is busy',
      prompt: 'No worries! When would be a good time to call you back? I can schedule a callback at your convenience.',
      isStart: false,
      hasError: false,
      isDisconnected: false,
    },
  },
  {
    id: 'collect_csat',
    type: 'custom',
    position: { x: 300, y: 790 },
    data: {
      label: 'collect_csat',
      description: 'Gather customer satisfaction score and feedback',
      prompt: 'Thank you! Before we go — on a scale of 1 to 5, how would you rate this experience? Your feedback helps us improve.',
      isStart: false,
      hasError: false,
      isDisconnected: false,
    },
  },
  {
    id: 'end_call',
    type: 'custom',
    position: { x: 620, y: 1040 },
    data: {
      label: 'end_call',
      description: 'End conversation and trigger post-call webhook',
      prompt: 'Thank you for calling ShopEasy! Aapka din shubh ho. Goodbye!',
      isStart: false,
      hasError: false,
      isDisconnected: false,
    },
  },
];

const defaultEdges: RFEdge[] = [
  // From greet_caller
  { id: 'e-greet-order', source: 'greet_caller', target: 'order_lookup', type: 'condition', data: { condition: 'caller asks about order status', parameters: { lang: 'auto-detect' } } },
  { id: 'e-greet-return', source: 'greet_caller', target: 'return_request', type: 'condition', data: { condition: 'caller wants return or exchange', parameters: { lang: 'auto-detect' } } },
  { id: 'e-greet-cod', source: 'greet_caller', target: 'cod_confirmation', type: 'condition', data: { condition: 'outbound campaign: COD verification', parameters: { campaign_id: 'cod_q1' } } },
  // From order_lookup
  { id: 'e-order-escalate', source: 'order_lookup', target: 'escalate_to_human', type: 'condition', data: { condition: 'order issue needs manual intervention', parameters: {} } },
  { id: 'e-order-csat', source: 'order_lookup', target: 'collect_csat', type: 'condition', data: { condition: 'status shared successfully', parameters: {} } },
  // From return_request
  { id: 'e-return-inventory', source: 'return_request', target: 'check_inventory', type: 'condition', data: { condition: 'customer wants exchange', parameters: {} } },
  { id: 'e-return-csat', source: 'return_request', target: 'collect_csat', type: 'condition', data: { condition: 'refund initiated', parameters: {} } },
  // From cod_confirmation
  { id: 'e-cod-end', source: 'cod_confirmation', target: 'end_call', type: 'condition', data: { condition: 'order confirmed by customer', parameters: {} } },
  { id: 'e-cod-callback', source: 'cod_confirmation', target: 'schedule_callback', type: 'condition', data: { condition: 'customer busy or not reachable', parameters: { retry_count: '1' } } },
  // From check_inventory
  { id: 'e-inv-csat', source: 'check_inventory', target: 'collect_csat', type: 'condition', data: { condition: 'replacement available and scheduled', parameters: {} } },
  { id: 'e-inv-escalate', source: 'check_inventory', target: 'escalate_to_human', type: 'condition', data: { condition: 'item out of stock', parameters: {} } },
  // From escalate & schedule
  { id: 'e-escalate-end', source: 'escalate_to_human', target: 'end_call', type: 'condition', data: { condition: 'transferred to agent', parameters: {} } },
  { id: 'e-callback-end', source: 'schedule_callback', target: 'end_call', type: 'condition', data: { condition: 'callback scheduled', parameters: {} } },
  // From collect_csat
  { id: 'e-csat-end', source: 'collect_csat', target: 'end_call', type: 'condition', data: { condition: 'feedback recorded', parameters: {} } },
];
// ─────────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'flow-builder-save';

function loadInitialState(): { nodes: RFNode[]; edges: RFEdge[]; startNodeId: string | null } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.nodes && Array.isArray(parsed.nodes) && parsed.nodes.length > 0) {
        return {
          nodes: parsed.nodes,
          edges: parsed.edges ?? [],
          startNodeId: parsed.startNodeId ?? null,
        };
      }
    }
  } catch {
    // Corrupted data — fall through to defaults
  }
  return { nodes: defaultNodes, edges: defaultEdges, startNodeId: 'greet_caller' };
}

const initial = loadInitialState();

export const useFlowStore = create<FlowStore>()(
  temporal(
    (set, get) => ({
      nodes: initial.nodes,
      edges: initial.edges,
      selectedNodeId: null,
      startNodeId: initial.startNodeId,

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

      saveToLocalStorage: () => {
        const { nodes, edges, startNodeId } = get();
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ nodes, edges, startNodeId }));
      },

      loadFromLocalStorage: () => {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (!raw) return false;
          const parsed = JSON.parse(raw);
          if (parsed.nodes && Array.isArray(parsed.nodes)) {
            set({
              nodes: parsed.nodes,
              edges: parsed.edges ?? [],
              startNodeId: parsed.startNodeId ?? null,
              selectedNodeId: null,
            });
            return true;
          }
        } catch {
          // ignore
        }
        return false;
      },
    }),
    {
      limit: 50,
      partialize: (state) => ({
        nodes: state.nodes,
        edges: state.edges,
        startNodeId: state.startNodeId,
      }),
    }
  )
);
