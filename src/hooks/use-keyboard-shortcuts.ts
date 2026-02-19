import { useEffect } from 'react';
import { useFlowStore } from '../store/flow-store';

export function useKeyboardShortcuts(onDownload: () => void) {
  const saveToLocalStorage = useFlowStore((s) => s.saveToLocalStorage);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable;

      // Ctrl/Cmd + Z → undo (works even in inputs)
      if ((e.metaKey || e.ctrlKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        useFlowStore.temporal.getState().undo();
        return;
      }

      // Ctrl/Cmd + Shift + Z or Ctrl+Y → redo (works even in inputs)
      if (
        ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === 'z') ||
        ((e.metaKey || e.ctrlKey) && e.key === 'y')
      ) {
        e.preventDefault();
        useFlowStore.temporal.getState().redo();
        return;
      }

      // Don't handle other shortcuts when inside inputs
      if (isInput) return;

      // Ctrl/Cmd + S → save to localStorage
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        saveToLocalStorage();
      }

      // Ctrl/Cmd + Shift + S → download JSON file
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === 's') {
        e.preventDefault();
        onDownload();
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onDownload, saveToLocalStorage]);
}
