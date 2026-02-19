import { useCallback } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { FlowCanvas } from './components/canvas/FlowCanvas';
import { NodeSidebar } from './components/sidebar/NodeSidebar';
import { Toolbar } from './components/toolbar/Toolbar';
import { JsonPreview } from './components/preview/JsonPreview';
import { ValidationBanner } from './components/validation/ValidationBanner';
import { useValidation } from './hooks/use-validation';
import { useKeyboardShortcuts } from './hooks/use-keyboard-shortcuts';
import { useFlowExport } from './hooks/use-flow-export';

function AppContent() {
  const exportJson = useFlowExport();

  // Run validation
  useValidation();

  const handleDownload = useCallback(() => {
    const blob = new Blob([exportJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'flow.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [exportJson]);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(exportJson);
  }, [exportJson]);

  // Keyboard shortcuts
  useKeyboardShortcuts(handleDownload);

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <Toolbar onDownload={handleDownload} onCopy={handleCopy} />
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 relative">
          <FlowCanvas />
        </div>
        <NodeSidebar />
        <JsonPreview onDownload={handleDownload} onCopy={handleCopy} />
      </div>
      <ValidationBanner />
    </div>
  );
}

export default function App() {
  return (
    <ReactFlowProvider>
      <AppContent />
    </ReactFlowProvider>
  );
}
