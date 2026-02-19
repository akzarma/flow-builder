import CodeMirror from '@uiw/react-codemirror';
import { json } from '@codemirror/lang-json';
import { useFlowExport } from '../../hooks/use-flow-export';
import { Copy, Download } from 'lucide-react';

interface JsonPreviewProps {
  onDownload: () => void;
  onCopy: () => void;
}

export function JsonPreview({ onDownload, onCopy }: JsonPreviewProps) {
  const exportJson = useFlowExport();

  return (
    <div className="w-[360px] border-l border-border bg-card flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border shrink-0">
        <h2 className="text-sm font-semibold text-foreground">JSON Preview</h2>
        <div className="flex items-center gap-0.5">
          <button
            onClick={onCopy}
            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            title="Copy to clipboard"
          >
            <Copy size={14} />
          </button>
          <button
            onClick={onDownload}
            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            title="Download JSON"
          >
            <Download size={14} />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-auto">
        <CodeMirror
          value={exportJson}
          extensions={[json()]}
          editable={false}
          basicSetup={{
            lineNumbers: true,
            foldGutter: true,
            highlightActiveLine: false,
          }}
          className="text-xs h-full [&_.cm-editor]:h-full [&_.cm-gutters]:bg-muted/50 [&_.cm-gutters]:border-r [&_.cm-gutters]:border-border"
        />
      </div>
    </div>
  );
}
