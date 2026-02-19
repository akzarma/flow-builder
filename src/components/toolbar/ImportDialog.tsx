import { useState } from 'react';
import { useFlowStore } from '../../store/flow-store';
import { parseAndValidateJson, importFromSchema } from '../../lib/import-utils';
import { X } from 'lucide-react';

interface ImportDialogProps {
  onClose: () => void;
}

export function ImportDialog({ onClose }: ImportDialogProps) {
  const importFlow = useFlowStore((s) => s.importFlow);
  const [jsonText, setJsonText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleImport = () => {
    try {
      const schema = parseAndValidateJson(jsonText);
      const { nodes, edges, startNodeId } = importFromSchema(schema);
      importFlow(nodes, edges, startNodeId);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import JSON');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setJsonText(text);
      setError(null);
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-card rounded-lg shadow-xl border border-border w-[520px] max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">Import JSON</h2>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-4 flex-1 overflow-y-auto">
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">
              Paste JSON or upload a file
            </label>
            <textarea
              value={jsonText}
              onChange={(e) => {
                setJsonText(e.target.value);
                setError(null);
              }}
              placeholder='{"start_node_id": "...", "nodes": [...]}'
              rows={14}
              className="w-full px-3 py-2 text-xs font-mono rounded-md border bg-background text-foreground resize-none focus:outline-none focus:ring-2 focus:ring-node-selected placeholder:text-muted-foreground/40"
            />
          </div>

          <div>
            <input
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              className="text-xs text-muted-foreground file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border file:border-border file:text-xs file:font-medium file:bg-muted file:text-foreground hover:file:bg-accent file:cursor-pointer file:transition-colors"
            />
          </div>

          {error && (
            <div className="p-3 rounded-md bg-error-light border border-destructive/20 text-xs text-destructive">
              {error}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 px-5 py-4 border-t border-border">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleImport}
            disabled={!jsonText.trim()}
            className="px-4 py-2 text-xs font-medium rounded-md bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
          >
            Import
          </button>
        </div>
      </div>
    </div>
  );
}
