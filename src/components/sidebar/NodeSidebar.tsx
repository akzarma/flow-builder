import { useFlowStore } from '../../store/flow-store';
import { NodeDetailsForm } from './NodeDetailsForm';
import { EdgeListManager } from './EdgeListManager';
import { X } from 'lucide-react';

export function NodeSidebar() {
  const selectedNodeId = useFlowStore((s) => s.selectedNodeId);
  const setSelectedNodeId = useFlowStore((s) => s.setSelectedNodeId);
  const deleteNode = useFlowStore((s) => s.deleteNode);

  if (!selectedNodeId) return null;

  return (
    <div className="w-[320px] border-l border-border bg-card flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h2 className="text-sm font-semibold text-foreground">Node Properties</h2>
        <div className="flex items-center gap-1">
          <button
            onClick={() => {
              deleteNode(selectedNodeId);
            }}
            className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-error-light transition-colors text-xs"
            title="Delete node"
          >
            Delete
          </button>
          <button
            onClick={() => setSelectedNodeId(null)}
            className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto custom-scroll">
        <NodeDetailsForm nodeId={selectedNodeId} />
        <div className="border-t border-border" />
        <EdgeListManager nodeId={selectedNodeId} />
      </div>
    </div>
  );
}
