'use client';

import { useEffect, useRef } from 'react';
import { getShortcutAction } from '@/lib/keyboardShortcuts';

/**
 * Listens for dashboard keyboard shortcuts on the window.
 *
 * @param {object}   options
 * @param {Record<string, (event: KeyboardEvent) => void>} options.handlers
 *   Map of action name (see SHORTCUT_ACTIONS) to handler.
 * @param {boolean}  [options.enabled=true]
 *   Pass false while a modal is open so shortcuts don't act behind it.
 */
export default function useKeyboardShortcuts({ handlers, enabled = true }) {
  // Keep the latest handlers without re-binding the listener on every render.
  const handlersRef = useRef(handlers);
  useEffect(() => {
    handlersRef.current = handlers;
  }, [handlers]);

  useEffect(() => {
    if (!enabled) return undefined;

    const onKeyDown = (event) => {
      const action = getShortcutAction(event);
      if (!action) return;
      const handler = handlersRef.current?.[action];
      if (!handler) return;
      // Stop `/` being typed into the search box, arrows scrolling the page, etc.
      event.preventDefault();
      handler(event);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled]);
}
