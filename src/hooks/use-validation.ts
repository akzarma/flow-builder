import { useEffect } from 'react';
import { useFlowStore } from '../store/flow-store';
import { useValidationStore } from '../store/validation-store';
import { runValidation } from '../lib/validation-rules';

export function useValidation() {
  const nodes = useFlowStore((s) => s.nodes);
  const edges = useFlowStore((s) => s.edges);
  const startNodeId = useFlowStore((s) => s.startNodeId);
  const setErrors = useValidationStore((s) => s.setErrors);

  useEffect(() => {
    const timer = setTimeout(() => {
      const errors = runValidation({ nodes, edges, startNodeId });
      setErrors(errors);
    }, 300);

    return () => clearTimeout(timer);
  }, [nodes, edges, startNodeId, setErrors]);
}
