import { useEffect, useCallback } from 'react';

type KeyCombination = {
  key: string;
  altKey?: boolean;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  metaKey?: boolean;
};

type ShortcutCallback = (e: KeyboardEvent) => void;

export default function useKeyboardShortcut(
  keyCombination: KeyCombination,
  callback: ShortcutCallback,
  options: { enabled?: boolean } = {}
) {
  const { enabled = true } = options;

  const handler = useCallback(
    (event: KeyboardEvent) => {
      const matchAlt = keyCombination.altKey ? event.altKey : !event.altKey;
      const matchCtrl = keyCombination.ctrlKey ? event.ctrlKey : !event.ctrlKey;
      const matchShift = keyCombination.shiftKey ? event.shiftKey : !event.shiftKey;
      const matchMeta = keyCombination.metaKey ? event.metaKey : !event.metaKey;
      const matchKey = event.key.toLowerCase() === keyCombination.key.toLowerCase();

      if (matchAlt && matchCtrl && matchShift && matchMeta && matchKey) {
        event.preventDefault();
        callback(event);
      }
    },
    [keyCombination, callback]
  );

  useEffect(() => {
    if (!enabled) return;

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [enabled, handler]);
}