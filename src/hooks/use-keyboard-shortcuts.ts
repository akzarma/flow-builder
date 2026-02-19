import { useEffect } from 'react';

export function useKeyboardShortcuts(onDownload: () => void) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      // Ctrl/Cmd + S → download JSON
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        onDownload();
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onDownload]);
}
