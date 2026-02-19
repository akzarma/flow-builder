import { useState } from 'react';
import { useValidationStore } from '../../store/validation-store';
import { useFlowStore } from '../../store/flow-store';
import { AlertCircle, AlertTriangle, X, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../../lib/cn';

export function ValidationBanner() {
  const errors = useValidationStore((s) => s.errors);
  const setSelectedNodeId = useFlowStore((s) => s.setSelectedNodeId);
  const [dismissed, setDismissed] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const errorList = errors.filter((e) => e.type === 'error');
  const warningList = errors.filter((e) => e.type === 'warning');
  const total = errors.length;

  if (total === 0 || dismissed) return null;

  return (
    <div
      className={cn(
        'border-t border-border bg-card shrink-0 transition-all',
        errorList.length > 0 ? 'border-t-destructive' : 'border-t-warning'
      )}
    >
      <div className="flex items-center justify-between px-4 py-2">
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-2 text-xs font-medium"
        >
          {errorList.length > 0 ? (
            <AlertCircle size={14} className="text-destructive" />
          ) : (
            <AlertTriangle size={14} className="text-warning" />
          )}
          <span className="text-foreground">
            {errorList.length > 0 && `${errorList.length} error${errorList.length !== 1 ? 's' : ''}`}
            {errorList.length > 0 && warningList.length > 0 && ', '}
            {warningList.length > 0 && `${warningList.length} warning${warningList.length !== 1 ? 's' : ''}`}
          </span>
          {expanded ? <ChevronDown size={12} /> : <ChevronUp size={12} />}
        </button>
        <button
          onClick={() => setDismissed(true)}
          className="p-1 rounded text-muted-foreground hover:text-foreground transition-colors"
        >
          <X size={14} />
        </button>
      </div>

      {expanded && (
        <div className="px-4 pb-3 max-h-[140px] overflow-y-auto custom-scroll space-y-1">
          {errorList.map((err, i) => (
            <div
              key={`err-${i}`}
              className="flex items-start gap-2 text-xs py-1 cursor-pointer hover:bg-muted rounded px-2 transition-colors"
              onClick={() => err.nodeId && setSelectedNodeId(err.nodeId)}
            >
              <AlertCircle size={12} className="text-destructive shrink-0 mt-0.5" />
              <span className="text-foreground">{err.message}</span>
            </div>
          ))}
          {warningList.map((warn, i) => (
            <div
              key={`warn-${i}`}
              className="flex items-start gap-2 text-xs py-1 cursor-pointer hover:bg-muted rounded px-2 transition-colors"
              onClick={() => warn.nodeId && setSelectedNodeId(warn.nodeId)}
            >
              <AlertTriangle size={12} className="text-warning shrink-0 mt-0.5" />
              <span className="text-foreground">{warn.message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
