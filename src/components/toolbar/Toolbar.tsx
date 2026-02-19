import { useState, useCallback, useSyncExternalStore } from 'react';
import { useFlowStore } from '../../store/flow-store';
import { useValidationStore } from '../../store/validation-store';
import { Plus, Upload, Trash2, AlertCircle, CheckCircle, Undo2, Redo2, Save } from 'lucide-react';
import { ImportDialog } from './ImportDialog';

export function Toolbar() {
  const addNode = useFlowStore((s) => s.addNode);
  const clearCanvas = useFlowStore((s) => s.clearCanvas);
  const nodeCount = useFlowStore((s) => s.nodes.length);
  const saveToLocalStorage = useFlowStore((s) => s.saveToLocalStorage);
  const errors = useValidationStore((s) => s.errors);
  const isValid = useValidationStore((s) => s.isValid);

  // Subscribe to temporal store for undo/redo availability
  const canUndo = useSyncExternalStore(
    useFlowStore.temporal.subscribe,
    () => useFlowStore.temporal.getState().pastStates.length > 0
  );
  const canRedo = useSyncExternalStore(
    useFlowStore.temporal.subscribe,
    () => useFlowStore.temporal.getState().futureStates.length > 0
  );

  const [showImport, setShowImport] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [saveFlash, setSaveFlash] = useState(false);

  const errorCount = errors.filter((e) => e.type === 'error').length;
  const warningCount = errors.filter((e) => e.type === 'warning').length;

  const handleAddNode = useCallback(() => {
    addNode();
  }, [addNode]);

  const handleUndo = useCallback(() => {
    useFlowStore.temporal.getState().undo();
  }, []);

  const handleRedo = useCallback(() => {
    useFlowStore.temporal.getState().redo();
  }, []);

  const handleSave = useCallback(() => {
    saveToLocalStorage();
    setSaveFlash(true);
    setTimeout(() => setSaveFlash(false), 1500);
  }, [saveToLocalStorage]);

  const handleClear = useCallback(() => {
    if (nodeCount === 0) return;
    if (showClearConfirm) {
      clearCanvas();
      setShowClearConfirm(false);
    } else {
      setShowClearConfirm(true);
      setTimeout(() => setShowClearConfirm(false), 3000);
    }
  }, [nodeCount, clearCanvas, showClearConfirm]);

  return (
    <>
      <div className="h-12 border-b border-border bg-card flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-2 mr-4">
            <div className="w-6 h-6 bg-node-selected rounded-md flex items-center justify-center">
              <span className="text-white text-xs font-bold">F</span>
            </div>
            <span className="text-sm font-semibold text-foreground">Flow Builder</span>
          </div>

          <button
            onClick={handleAddNode}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
          >
            <Plus size={14} />
            Add Node
          </button>

          {/* Separator */}
          <div className="w-px h-5 bg-border mx-1" />

          {/* Undo / Redo */}
          <button
            onClick={handleUndo}
            disabled={!canUndo}
            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="Undo (Ctrl+Z)"
          >
            <Undo2 size={15} />
          </button>
          <button
            onClick={handleRedo}
            disabled={!canRedo}
            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="Redo (Ctrl+Shift+Z)"
          >
            <Redo2 size={15} />
          </button>

          {/* Separator */}
          <div className="w-px h-5 bg-border mx-1" />

          {/* Save */}
          <button
            onClick={handleSave}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              saveFlash
                ? 'bg-success-light text-success'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
            }`}
            title="Save to browser (Ctrl+S)"
          >
            <Save size={14} />
            {saveFlash ? 'Saved!' : 'Save'}
          </button>

          <button
            onClick={() => setShowImport(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <Upload size={14} />
            Import
          </button>
        </div>

        <div className="flex items-center gap-3">
          {/* Validation status */}
          {nodeCount > 0 && (
            <div className="flex items-center gap-1.5 text-xs">
              {isValid && warningCount === 0 ? (
                <span className="flex items-center gap-1 text-success">
                  <CheckCircle size={14} />
                  Valid
                </span>
              ) : (
                <span className="flex items-center gap-1 text-destructive">
                  <AlertCircle size={14} />
                  {errorCount > 0 && `${errorCount} error${errorCount !== 1 ? 's' : ''}`}
                  {errorCount > 0 && warningCount > 0 && ', '}
                  {warningCount > 0 && `${warningCount} warning${warningCount !== 1 ? 's' : ''}`}
                </span>
              )}
            </div>
          )}

          <button
            onClick={handleClear}
            disabled={nodeCount === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md text-muted-foreground hover:text-destructive hover:bg-error-light disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <Trash2 size={14} />
            {showClearConfirm ? 'Click again to confirm' : 'Clear'}
          </button>
        </div>
      </div>

      {showImport && <ImportDialog onClose={() => setShowImport(false)} />}
    </>
  );
}
